package com.javy.backend.cart_service.service;

import com.javy.backend.cart_service.dto.request.AddToCartRequest;
import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.repository.CartRepository;

import java.util.Optional;
import java.util.UUID;

public class CartService {
    private final CartRepository repository;

    public CartService(CartRepository repository) {
        this.repository = repository;
    }

    /**
     * @param userId the users id
     * @return an Optional object that either holds a cart or holds nothing
     */
    public Optional<Cart> createCartForUser (UUID userId) {
        return Optional.of(repository.save(new Cart()));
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
        Optional<Cart> result = repository.findByUserId(userId);
        if (result.isEmpty()) {
            result = createCartForUser(userId);
        } else {
            cart = result.get();
        }

        //add the catalog

        return null;
    }
}
