package com.javy.backend.cart_service.service;

import com.javy.backend.cart_service.dto.request.AddToCartRequest;
import com.javy.backend.cart_service.dto.response.CartItemResponse;
import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.cart_service.repository.CartItemRepository;
import com.javy.backend.cart_service.repository.CartRepository;
import com.javy.backend.catalog_service.repository.CatalogRepository;
import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.user_service.model.User;
import com.javy.backend.user_service.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class CartService {
    private final CartRepository cartRepo;
    private final CatalogRepository catalogRepo;
    private final CartItemRepository cartItemRepo;
    private final UserRepository userRepo;

    public enum CartOperation {
        ADD,
        REMOVE,
        UPDATE
    }

    public enum CustomerType {
        GUEST,
        USER
    }

    public CartService(CartRepository cartRepo, CatalogRepository catalogRepo,
                       CartItemRepository cartItemRepo, UserRepository userRepo) {
        this.cartRepo = cartRepo;
        this.catalogRepo = catalogRepo;
        this.cartItemRepo = cartItemRepo;
        this.userRepo = userRepo;
    }

    /**
     * @param userId the users id
     * @return a cart with an associated user id
     */
    public Cart createCartForUser (UUID userId) {
        Cart cart = new Cart();
        User user = userRepo.findById(userId).orElseThrow(() -> new IllegalArgumentException("User does not exist"));
        cart.setUser(user);
        cart.setSubtotal(BigDecimal.valueOf(0));
        cart.setTotal(BigDecimal.valueOf(0));
        cart.setTax((BigDecimal.valueOf(0.13)));
        return cartRepo.save(cart);
    }

    /**
     * @return a new cart object
     */
    public Cart createCartForGuest () {
        Cart cart = new Cart();
        cart.setUser(null);
        //add line to connect this cart with guest
        cart.setSubtotal(BigDecimal.valueOf(0));
        cart.setTotal(BigDecimal.valueOf(0));
        cart.setTax((BigDecimal.valueOf(0.13)));
        return cartRepo.save(cart);
    }

    /**
     *
     * @param cart the cart object that we want to update prices for
     * @param catalog the catalog item that we want to add or remove
     * @param quantity the quantity amount of an item we want to add or remove
     */
    public void calculateCartTotals (Cart cart, Catalog catalog, Integer quantity, CartOperation operation) {

        BigDecimal currentSubtotal = cart.getSubtotal();
        BigDecimal currentTotal = cart.getTotal();
        BigDecimal tax = cart.getTax();

    }

    /**
     *
     * @param userId the user trying to add a catalog to their cart
     * @param cartId the cart the catalog is added to
     * @param request the request DTO of the catalog the user is trying to add to their cart
     * @return an CartResponse DTO representing a user's full cart after addition
     */
    public CartResponse addCatalogToCart(UUID userId, UUID cartId, AddToCartRequest request) {
        //check if the user has an existing cart, if not then create a new cart for this use
        //userId == null, cartId == null --> guest with no cart
        //userId == null, cartId != null --> guest has existing cart
        //userId != null, cartId == null --> user with no cart
        //userId != null, cartId != null --> user has existing cart

        /*if (userId == null && cartId == null) {

        }

        if (userId == null && cartId != null) {

        }

        if (userId != null && cartId == null) {

        }

        if (userId != null && cartId != null) {

        }*/

        Cart cart;
        CustomerType type;

        if (userId == null) {
            cart = createCartForGuest();
            type = CustomerType.GUEST;
        } else {
            cart = cartRepo.findByUserId(userId).orElseGet(()-> createCartForUser(userId));
            type = CustomerType.USER;
        }

        //get the catalog information we are trying to add
        UUID catalogId = request.catalogId();
        Integer qty = request.quantity();

        //validate the catalog exists within our database, is active, and there is enough stock
        Optional<Catalog> catalogResult = catalogRepo.findByCatalogIdAndIsActiveTrueAndQuantityGreaterThan(catalogId, qty);
        Catalog catalog = catalogResult.orElseThrow(() -> new IllegalArgumentException("This game is currently unavailable"));

        //check if user or guest already has this catalog item in their cart.
        //if so then update their qty and price
        //if not, then create new cart item, save to cart item table, update cart price
        Optional<CartItem> item = cartItemRepo.findByCart_IdAndCatalog_Id(cart.getId(), catalogId);
        if (item.isPresent()) {


        } else {
            CartItem newItemInCart = new CartItem();
            newItemInCart.setCart(cart);
            newItemInCart.setCatalog(catalog);
            newItemInCart.setQuantity(qty);

        }

        //create new cart item, add catalog, cart, and qty into item
        /*
        CartItem item = new CartItem();
        item.setCart(cart);
        item.setCatalog(catalog);
        item.setQuantity(qty);
         */

        //insert into database
        try {
            cartItemRepo.save(item);
        } catch (Exception e) {
            throw new IllegalStateException("Unable to add cartItem into cartItem table in database");
        }

        //update cart subtotal, total, update time



        return CartResponse.from(item);
    }
}
