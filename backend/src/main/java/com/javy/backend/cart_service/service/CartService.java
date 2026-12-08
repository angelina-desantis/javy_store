package com.javy.backend.cart_service.service;

import com.javy.backend.auth_service.dto.SignUpRequest;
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
import com.javy.backend.shared.exceptions.ConflictException;
import com.javy.backend.user_service.model.User;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static com.javy.backend.cart_service.dto.request.CartOperation.ADD;

@Service
@Transactional
public class CartService {
    private final CartRepository cartRepo;
    private final CatalogRepository catalogRepo;
    private final CartItemRepository cartItemRepo;

    public enum CustomerType {
        GUEST,
        USER
    }

    public CartService(CartRepository cartRepo, CatalogRepository catalogRepo,
                       CartItemRepository cartItemRepo) {
        this.cartRepo = cartRepo;
        this.catalogRepo = catalogRepo;
        this.cartItemRepo = cartItemRepo;
    }

    public Integer getTotalNumOfItems (UUID cartId) {
        Cart cart = cartRepo.findById(cartId).orElseThrow(() -> new IllegalArgumentException("Cart cannot be found"));
        return cart.getCartItems().size();
    }

    @Transactional
    public void createCartForUser (User user, SignUpRequest request) {
        if (cartRepo.existsByUserId(user.getId())) {
            throw new ConflictException("User already has a cart");
        }

        //there is an existing cart for newly signed up user
        if (request.cartId() != null) {
            Cart cart = cartRepo.findById(request.cartId()).orElseThrow(() -> new IllegalArgumentException("Cart cannot be found"));
            cart.setUser(user);
            user.setCart(cart);
            return;
        }

        Cart cart = new Cart();
        cart.setUser(user);
        user.setCart(cart);
        cart.setSubtotal(BigDecimal.ZERO);
        cart.setTotal(BigDecimal.ZERO);
        cart.setTax((BigDecimal.valueOf(0.13)));
        cart.setCreatedAt(Instant.now());
        cart.setUpdatedAt(Instant.now());
        cartRepo.save(cart);
    }

    /**
     * @return a new cart object
     */
    @Transactional
    public Cart createCartForGuest () {
        Cart cart = new Cart();
        cart.setUser(null);
        cart.setSubtotal(BigDecimal.valueOf(0));
        cart.setTotal(BigDecimal.valueOf(0));
        cart.setTax((BigDecimal.valueOf(0.13)));
        cart.setCreatedAt(Instant.now());
        cart.setUpdatedAt(Instant.now());
        cartRepo.save(cart);
        return cart;
    }

    /**
     *
     * @param cart the cart object that we want to update prices for
     * @param catalog the catalog item that we want to add or remove
     * @param quantity the quantity amount of an item we want to add or remove
     */
    @Transactional
    public void updateCartPrice(Cart cart, Catalog catalog, Integer quantity, CartOperation operation) {
        BigDecimal tax = cart.getTax();
        BigDecimal oldSubtotal = cart.getSubtotal();            //before tax
        BigDecimal itemUnitPrice = catalog.getPrice();

        if (operation == ADD) {
            BigDecimal itemSubtotal = itemUnitPrice.multiply(BigDecimal.valueOf(quantity));
            BigDecimal newSubtotal;
            newSubtotal = oldSubtotal.add(itemSubtotal);
            BigDecimal newTotal = newSubtotal
                    .multiply(tax.add(BigDecimal.valueOf(1)))
                    .setScale(2, RoundingMode.HALF_UP);
            cart.setSubtotal(newSubtotal);
            cart.setTotal(newTotal);
            return;
        }

        if (operation == CartOperation.SUBTRACT) {
            BigDecimal itemSubtotal = itemUnitPrice.multiply(BigDecimal.valueOf(quantity));
            BigDecimal newSubtotal;
            newSubtotal = oldSubtotal.subtract(itemSubtotal);
            BigDecimal newTotal = newSubtotal
                    .multiply(tax.add(BigDecimal.valueOf(1)))
                    .setScale(2, RoundingMode.HALF_UP);
            cart.setSubtotal(newSubtotal);
            cart.setTotal(newTotal);
        }

    }

    @Transactional
    public void removeFromCart(UUID cartId, UUID catalogId) {
        CartItem item = cartItemRepo.findByCart_CartIdAndCatalog_CatalogId(cartId, catalogId).orElseThrow(
                () -> new IllegalArgumentException("Item cannot be found in cart"));

        //update prices
        Integer qty = item.getQuantity();
        Cart cart = item.getCart();
        Catalog catalog = item.getCatalog();
        CartOperation operation = CartOperation.SUBTRACT;
        updateCartPrice(cart, catalog, qty, operation);
        cart.getCartItems().remove(item);
    }

    @Transactional
    public CartResponse removeFromCartDTO(UUID cartId, UUID catalogId) {
        CartItem item = cartItemRepo.findByCart_CartIdAndCatalog_CatalogId(cartId, catalogId).orElseThrow(
                () -> new IllegalArgumentException("Item cannot be found in cart"));

        //update prices
        Integer qty = item.getQuantity();
        Cart cart = item.getCart();
        Catalog catalog = item.getCatalog();
        CartOperation operation = CartOperation.SUBTRACT;
        updateCartPrice(cart, catalog, qty, operation);
        cart.getCartItems().remove(item);
        return CartResponse.from(cart);
    }

    public Cart getCartElseCreate(UUID userId, UUID cartId) {
        if (userId != null) {
            return cartRepo.findByUserId(userId).orElseThrow(() -> new IllegalArgumentException("Users cart cannot be found"));
        }

        if (cartId == null) {
            return createCartForGuest();
        }

        return cartRepo.findById(cartId).orElseThrow(() -> new IllegalArgumentException("Guest cart cannot be found"));
    }

    public CartResponse getCartDTO(UUID userId, UUID cartId) {
        Cart cart = getCartElseCreate(userId, cartId);
        return CartResponse.from(cart);
    }

    public CartResponse updateItemInCart(UUID userId, UUID cartId, UpdateCartRequest request) {
        if (cartId == null) {
            throw new IllegalArgumentException("Cart does not exist");
        }

        CatalogRequest req = new CatalogRequest(request.catalogId(), request.quantity());
        return switch (request.operation()) {
            case ADD -> addCatalogToCart(userId, cartId, req, CartOperation.ADD);
            case SUBTRACT -> subtractCatalogFromCart(userId, cartId, req, CartOperation.SUBTRACT);
        };
    }

    /**
     * @param userId the user trying to add a catalog to their cart
     * @param cartId the cart the catalog is added to
     * @param request the request DTO of the catalog the user is trying to add to their cart
     * @return an CartResponse DTO representing a user's full cart after addition
     */
    @Transactional
    public CartResponse addCatalogToCart(UUID userId, UUID cartId, CatalogRequest request, CartOperation operation) {
        //find cart by id, else create a new cart for this guest or user
        Cart cart = cartRepo.findById(cartId).orElse(getCartElseCreate(userId, cartId));

        //get the catalog information
        UUID catalogId = request.catalogId();
        Integer qty = request.quantity();

        //validate the catalog exists within our database, is active, and there is enough stock
        Catalog catalog = catalogRepo.findByCatalogIdAndIsActiveTrueAndQuantityGreaterThan(catalogId, qty)
                .orElseThrow(() -> new IllegalArgumentException("This game is currently unavailable"));

        /*
         * Check if catalog item exists in the cart
         * True: update quantity by request qty, and update prices
         * False: create new CartItem, set qty, and update prices
         */
        CartItemId itemId = new CartItemId (cartId, catalogId);
        Optional<CartItem> optItem = cartItemRepo.findByCart_CartIdAndCatalog_CatalogId(cartId, catalogId);
        if (optItem.isPresent()) {
            CartItem item = optItem.get();
            item.setQuantity(item.getQuantity() + qty);

        } else {
            CartItemId newId = new CartItemId(cartId, catalogId);
            CartItem newItem = new CartItem();
            newItem.setId(newId);
            newItem.setCart(cart);
            newItem.setCatalog(catalog);
            newItem.setQuantity(qty);
            cart.getCartItems().add(newItem);
            //cartItemRepo.save(newItem);
        }

        updateCartPrice(cart, catalog, qty, operation);
        return CartResponse.from(cart);
    }


    @Transactional
    public CartResponse subtractCatalogFromCart(UUID userId, UUID cartId, CatalogRequest request, CartOperation operation) {
        //get the catalog information
        UUID catalogId = request.catalogId();
        Integer qty = request.quantity();

        //retrieve cart, cart item, and catalog
        Cart cart = cartRepo.findById(cartId).orElseThrow(() -> new IllegalArgumentException("Cart cannot be found"));

        CartItem item = cartItemRepo.findByCart_CartIdAndCatalog_CatalogId(cartId, catalogId).orElseThrow(
                () -> new IllegalArgumentException("Catalog item cannot be found"));

        Catalog catalog = catalogRepo.findById(catalogId).orElseThrow(
                () -> new IllegalArgumentException("This game is currently unavailable"));

        int minQty = Math.min(qty, item.getQuantity());
        updateCartPrice(cart, catalog, minQty, operation);

        if (item.getQuantity() - qty <= 0) {
            cart.getCartItems().remove(item);
        } else {
            item.setQuantity(item.getQuantity() - qty);
        }
        return CartResponse.from(cart);
    }

    @Transactional
    public CartResponse clearCart(UUID userId, UUID cartId) {
        Cart cart = cartRepo.findById(cartId).orElseThrow(() -> new IllegalArgumentException("Cart cannot be found"));
        cart.getCartItems().clear();
        cart.setSubtotal(BigDecimal.ZERO);
        cart.setTotal(BigDecimal.ZERO);
        return CartResponse.from(cartRepo.save(cart));
    }

}
