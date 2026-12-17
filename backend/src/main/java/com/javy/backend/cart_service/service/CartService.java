package com.javy.backend.cart_service.service;

import com.javy.backend.cart_service.dto.request.CatalogRequest;
import com.javy.backend.cart_service.dto.request.CartOperation;
import com.javy.backend.cart_service.dto.request.UpdateCartRequest;
import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.cart_service.model.CartItemId;
import com.javy.backend.cart_service.repository.CartItemRepository;
import com.javy.backend.cart_service.repository.CartRepository;
import com.javy.backend.catalog_service.repository.CatalogRepository;
import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.shared.exceptions.BadRequestException;
import com.javy.backend.shared.exceptions.NotFoundException;
import com.javy.backend.user_service.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static com.javy.backend.cart_service.dto.request.CartOperation.ADD;

/**
 * Manages shopping carts for both guests and signed-in users.
 *<p>
 * Which cart a request works on is decided by {@link #resolveCart}:
 * a signed-in user always works on their own cart (identified from the JWT),
 * while a guest works on the cart whose id the frontend stored. Carts are
 * created lazily, the first time an item is added, never at signup.
 * After signing up or logging in, the frontend calls {@link #claimCart}
 * to move the guest cart over to the user.
 */
@Service
@Transactional
public class CartService {

    private static final BigDecimal TAX_RATE = BigDecimal.valueOf(0.13);

    private final CartRepository cartRepo;
    private final CatalogRepository catalogRepo;
    private final CartItemRepository cartItemRepo;
    private final UserRepository userRepo;

    public CartService(CartRepository cartRepo, CatalogRepository catalogRepo,
                       CartItemRepository cartItemRepo, UserRepository userRepo) {
        this.cartRepo = cartRepo;
        this.catalogRepo = catalogRepo;
        this.cartItemRepo = cartItemRepo;
        this.userRepo = userRepo;
    }

    /**
     * Finds the cart a request should operate on.
     *<p>
     * If a user is signed in, their own cart is used and any guest cart id is
     * ignored. Otherwise the guest cart with the given id is used. A cart that
     * belongs to a user is never returned to a guest.
     *
     * @param userId the signed-in user's id, or null for a guest
     * @param cartId the guest cart id stored by the frontend, or null
     * @return the cart, or empty if there is none yet
     */
    private Optional<Cart> resolveCart(UUID userId, UUID cartId) {
        if (userId != null) {
            return cartRepo.findByUserId(userId);
        }

        if (cartId == null) {
            return Optional.empty();
        }

        return cartRepo.findById(cartId).filter(cart -> cart.getUser() == null);
    }

    /**
     * Finds the cart a request should operate on, creating one if there is none.
     *<p>
     * A guest whose stored cart id no longer exists (for example after it was
     * claimed) simply gets a new cart.
     *
     * @param userId the signed-in user's id, or null for a guest
     * @param cartId the guest cart id stored by the frontend, or null
     * @return the existing or newly created cart
     */
    private Cart resolveOrCreateCart(UUID userId, UUID cartId) {
        return resolveCart(userId, cartId).orElseGet(() -> createCart(userId));
    }

    /**
     * Finds the cart a request should operate on, failing if there is none.
     *
     * @param userId the signed-in user's id, or null for a guest
     * @param cartId the guest cart id stored by the frontend, or null
     * @return the existing cart
     * @throws NotFoundException if no matching cart exists
     */
    private Cart requireCart(UUID userId, UUID cartId) {
        return resolveCart(userId, cartId)
                .orElseThrow(() -> new NotFoundException("Cart cannot be found."));
    }

    /**
     * Creates and saves an empty cart.
     *
     * @param userId the owner's id, or null for a guest cart
     * @return the new cart
     */
    private Cart createCart(UUID userId) {
        Cart cart = new Cart();
        cart.setUser(userId == null ? null : userRepo.getReferenceById(userId));
        cart.setSubtotal(BigDecimal.ZERO);
        cart.setTotal(BigDecimal.ZERO);
        cart.setTax(TAX_RATE);
        cart.setCreatedAt(Instant.now());
        cart.setUpdatedAt(Instant.now());
        return cartRepo.save(cart);
    }

    /**
     * Retrieves the current cart without creating one.
     *<p>
     * If there is no cart yet, an empty cart view with a null cartId is
     * returned, so browsing never creates rows in the database.
     *
     * @param userId the signed-in user's id, or null for a guest
     * @param cartId the guest cart id stored by the frontend, or null
     * @return the cart, or an empty cart view
     */
    public CartResponse getCartDTO(UUID userId, UUID cartId) {
        return resolveCart(userId, cartId)
                .map(CartResponse::from)
                .orElseGet(() -> new CartResponse(
                        null, userId, List.of(), 0, BigDecimal.ZERO, TAX_RATE, BigDecimal.ZERO));
    }

    /**
     * Moves a guest cart over to a user who has just signed up or logged in.
     *<p>
     * <ul>
     *   <li>If the guest cart does not exist or already belongs to someone,
     *       it is ignored and the user's own cart is returned.</li>
     *   <li>If the user has no cart, the guest cart becomes theirs.</li>
     *   <li>If the user already has a cart, the guest cart's items are merged
     *       into it and the guest cart is deleted. Quantities are capped at the stock.</li>
     * </ul>
     *
     * @param userId the signed-in user's id
     * @param guestCartId the guest cart id stored by the frontend
     * @return the user's cart after claiming
     */
    public CartResponse claimCart(UUID userId, UUID guestCartId) {
        Optional<Cart> guestCart = resolveCart(null, guestCartId);
        Optional<Cart> userCart = cartRepo.findByUserId(userId);

        if (guestCart.isEmpty()) {
            return getCartDTO(userId, null);
        }

        Cart guest = guestCart.get();

        // No cart yet: the guest cart simply becomes the user's cart.
        if (userCart.isEmpty()) {
            guest.setUser(userRepo.getReferenceById(userId));
            return CartResponse.from(cartRepo.save(guest));
        }

        // Both exist: merge guest items into the user's cart.
        Cart target = userCart.get();

        for (CartItem guestItem : guest.getCartItems()) {
            UUID catalogId = guestItem.getCatalog().getCatalogId();

            Optional<CartItem> existing = target.getCartItems().stream()
                    .filter(item -> item.getCatalog().getCatalogId().equals(catalogId))
                    .findFirst();

            if (existing.isPresent()) {
                // Add the quantities without going over the stock
                int combined = existing.get().getQuantity() + guestItem.getQuantity();
                int stock = guestItem.getCatalog().getQuantity() == null ? combined : guestItem.getCatalog().getQuantity();
                existing.get().setQuantity(Math.max(existing.get().getQuantity(), Math.min(combined, stock)));
            } else {
                CartItem moved = new CartItem();
                moved.setId(new CartItemId(target.getCartId(), catalogId));
                moved.setCart(target);
                moved.setCatalog(guestItem.getCatalog());
                moved.setQuantity(guestItem.getQuantity());
                target.getCartItems().add(moved);
            }
        }

        recalculateTotals(target);
        cartRepo.delete(guest);

        return CartResponse.from(cartRepo.save(target));
    }

    /**
     * Updates the user/guest cart subtotal and total after performing a cart operation
     *
     * @param cart the cart object that we want to update prices for
     * @param catalog the catalog item that we want to add or remove
     * @param quantity the quantity amount of an item we want to add or remove
     * @param operation whether the quantity is being added or subtracted
     */
    private void updateCartPrice(Cart cart, Catalog catalog, Integer quantity, CartOperation operation) {
        BigDecimal itemSubtotal = catalog.getPrice().multiply(BigDecimal.valueOf(quantity));

        BigDecimal newSubtotal = operation == ADD
                ? cart.getSubtotal().add(itemSubtotal)
                : cart.getSubtotal().subtract(itemSubtotal);

        setTotals(cart, newSubtotal);
    }

    /**
     * Recalculates a cart's subtotal and total from its items.
     *
     * @param cart the cart to recalculate
     */
    private void recalculateTotals(Cart cart) {
        BigDecimal subtotal = cart.getCartItems().stream()
                .map(item -> item.getCatalog().getPrice()
                        .multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        setTotals(cart, subtotal);
    }

    /**
     * Sets a cart's subtotal and the total including tax.
     */
    private void setTotals(Cart cart, BigDecimal subtotal) {
        BigDecimal total = subtotal
                .multiply(cart.getTax().add(BigDecimal.ONE))
                .setScale(2, RoundingMode.HALF_UP);

        cart.setSubtotal(subtotal);
        cart.setTotal(total);
    }

    /**
     * Removes the catalog item from the current cart. Removes all instances of that catalog item.
     *
     * @param userId the signed-in user's id, or null for a guest
     * @param cartId the guest cart id stored by the frontend, or null
     * @param catalogId the catalog item identifier for the catalog item being removed
     * @return the updated CartResponse reflecting the removed catalog item
     */
    public CartResponse removeFromCart(UUID userId, UUID cartId, UUID catalogId) {
        Cart cart = requireCart(userId, cartId);

        CartItem item = cartItemRepo.findByCart_CartIdAndCatalog_CatalogId(cart.getCartId(), catalogId)
                .orElseThrow(() -> new NotFoundException("Item cannot be found in cart."));

        updateCartPrice(cart, item.getCatalog(), item.getQuantity(), CartOperation.SUBTRACT);
        cart.getCartItems().remove(item);

        return CartResponse.from(cart);
    }

    /**
     * Updates the quantity of an item in the current cart.
     *
     * @param userId the signed-in user's id, or null for a guest
     * @param cartId the guest cart id stored by the frontend, or null
     * @param request the requested update we need to perform on this cart
     * @return the updated cart response after performing the request
     */
    public CartResponse updateItemInCart(UUID userId, UUID cartId, UpdateCartRequest request) {
        CatalogRequest req = new CatalogRequest(request.catalogId(), request.quantity());

        return switch (request.operation()) {
            case ADD -> addCatalogToCart(userId, cartId, req);
            case SUBTRACT -> subtractCatalogFromCart(userId, cartId, req);
        };
    }

    /**
     * Adds a catalog item to the current cart, creating the cart if there is none.
     * If the catalog item already exists in the cart, update the quantity of that item
     *
     * @param userId the signed-in user's id, or null for a guest
     * @param cartId the guest cart id stored by the frontend, or null
     * @param request the request DTO containing the catalog information and quantity being added to the cart
     * @return an updated cart response reflecting the newly added catalog item
     */
    public CartResponse addCatalogToCart(UUID userId, UUID cartId, CatalogRequest request) {
        UUID catalogId = request.catalogId();
        Integer qty = request.quantity();

        //validate the catalog exists within our database, is active, and is in stock
        Catalog catalog = catalogRepo.findByCatalogIdAndIsActiveTrueAndQuantityGreaterThan(catalogId, 0)
                .orElseThrow(() -> new BadRequestException("This game is currently unavailable."));

        Cart cart = resolveOrCreateCart(userId, cartId);

        /*
         * Check if catalog item exists in the cart
         * True: update quantity by request qty, and update prices
         * False: create new CartItem, set qty, and update prices
         */
        Optional<CartItem> optItem =
                cartItemRepo.findByCart_CartIdAndCatalog_CatalogId(cart.getCartId(), catalogId);

        //the cart can't hold more copies than are in stock
        int inCart = optItem.map(CartItem::getQuantity).orElse(0);
        if (inCart + qty > catalog.getQuantity()) {
            throw new BadRequestException("Only " + catalog.getQuantity() + " copies of this game are in stock.");
        }

        if (optItem.isPresent()) {
            CartItem item = optItem.get();
            item.setQuantity(item.getQuantity() + qty);
        } else {
            CartItem newItem = new CartItem();
            newItem.setId(new CartItemId(cart.getCartId(), catalogId));
            newItem.setCart(cart);
            newItem.setCatalog(catalog);
            newItem.setQuantity(qty);
            cart.getCartItems().add(newItem);
        }

        updateCartPrice(cart, catalog, qty, ADD);
        return CartResponse.from(cart);
    }

    /**
     * Removes some quantity of a catalog item from the current cart.
     * If the quantity being removed is greater than the amount in the cart, remove catalog item entirely from the cart
     *
     * @param userId the signed-in user's id, or null for a guest
     * @param cartId the guest cart id stored by the frontend, or null
     * @param request the request DTO containing the catalog information and quantity being removed form the cart
     * @return an updated cart response reflecting the newly removed catalog item
     */
    public CartResponse subtractCatalogFromCart(UUID userId, UUID cartId, CatalogRequest request) {
        UUID catalogId = request.catalogId();
        Integer qty = request.quantity();

        Cart cart = requireCart(userId, cartId);

        CartItem item = cartItemRepo.findByCart_CartIdAndCatalog_CatalogId(cart.getCartId(), catalogId)
                .orElseThrow(() -> new NotFoundException("Item cannot be found in cart."));

        int removedQty = Math.min(qty, item.getQuantity());
        updateCartPrice(cart, item.getCatalog(), removedQty, CartOperation.SUBTRACT);

        if (item.getQuantity() - qty <= 0) {
            cart.getCartItems().remove(item);
        } else {
            item.setQuantity(item.getQuantity() - qty);
        }

        return CartResponse.from(cart);
    }

    /**
     * Removes all existing catalog items in the current cart
     *
     * @param userId the signed-in user's id, or null for a guest
     * @param cartId the guest cart id stored by the frontend, or null
     * @return updated cart response after clearing the cart
     */
    public CartResponse clearCart(UUID userId, UUID cartId) {
        Cart cart = requireCart(userId, cartId);

        cart.getCartItems().clear();
        cart.setSubtotal(BigDecimal.ZERO);
        cart.setTotal(BigDecimal.ZERO);

        return CartResponse.from(cartRepo.save(cart));
    }

}
