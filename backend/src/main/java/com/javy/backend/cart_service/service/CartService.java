package com.javy.backend.cart_service.service;

import com.javy.backend.cart_service.dto.request.AddToCartRequest;
import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.repository.CartRepository;
import jakarta.transaction.Transactional;

import java.util.Optional;
import java.util.UUID;

public class CartService {
    private final CartRepository repository;

    public CartService(CartRepository repository) {
        this.repository = repository;
    }

    private Cart createCartForUser (UUID userId, UUID cartToken) {
        Optional<Cart> result = repository.findByUserId(userId);

        //if cart does not exist, then create a new one for this user
        Cart cart = result.orElseGet(() -> repository.save(new Cart()));

        return cart;
    }


    public CartResponse addItem(UUID userId, AddToCartRequest request) {
        return null;
    }
}
