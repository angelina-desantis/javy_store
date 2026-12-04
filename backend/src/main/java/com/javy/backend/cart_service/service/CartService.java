package com.javy.backend.cart_service.service;

import com.javy.backend.cart_service.dto.request.AddToCartRequest;
import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.cart_service.repository.CartItemRepository;
import com.javy.backend.cart_service.repository.CartRepository;
import com.javy.backend.catalog_service.repository.CatalogRepository;
import com.javy.backend.catalog_service.model.Catalog;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class CartService {
    private final CartRepository cartRepo;
    private final CatalogRepository catalogRepo;
    private final CartItemRepository cartItemRepo;

    public CartService(CartRepository cartRepo, CatalogRepository catalogRepo, CartItemRepository cartItemRepo) {
        this.cartRepo = cartRepo;
        this.catalogRepo = catalogRepo;
        this.cartItemRepo = cartItemRepo;
    }

    /**
     * @param userId the users id
     * @return an Optional object that either holds a cart or holds nothing
     */
    public Optional<Cart> createCartForUser (UUID userId) {
        return Optional.of(cartRepo.save(new Cart()));
    }

    /**
     *
     * @param userId the user trying to add a catalog to their cart
     * @param request the request DTO of the catalog the user is trying to add to their cart
     * @return an CartResponse DTO representing a user's full cart after addition
     */
    public CartResponse addCatalogToCart(UUID userId, AddToCartRequest request) {
        //check if the user has an existing cart

        Cart cart;

        Optional<Cart> cartResult = cartRepo.findByUserId(userId);
        if (cartResult.isEmpty()) {
            cartResult = createCartForUser(userId);
            cart = cartResult.orElseThrow(() -> new IllegalStateException("Cannot create new cart for user"));
        } else {
            cart = cartResult.get();
        }

        //get the catalog information we are trying to add
        UUID catalogId = request.catalogId();
        Integer qty = request.quantity();

        //validate the catalog exists within our database, is active, and there is enough stock
        Optional<Catalog> catalogResult = catalogRepo.findByCatalogIdAndIsActiveTrueAndQuantityGreaterThan(catalogId, qty);
        Catalog catalog = catalogResult.orElseThrow(() -> new IllegalArgumentException("This game is currently unavailable"));

        //create new cartitem, add catalog, cart, and qty into item
        CartItem item = new CartItem();
        item.setCart(cart);
        item.setCatalog(catalog);
        item.setQuantity(qty);

        //insert into database
        try {
            cartItemRepo.save(item);
        } catch (Exception e) {
            throw new IllegalStateException("Unable to add cartItem into cartItem table in database");
        }

        //update cart subtotal, total, update time
        //update cartItem hashset in cart model ???



        return null;
    }
}
