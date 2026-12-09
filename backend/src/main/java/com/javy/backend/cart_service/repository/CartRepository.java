package com.javy.backend.cart_service.repository;

import com.javy.backend.cart_service.model.Cart;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CartRepository extends JpaRepository<Cart, UUID> {

    Optional<Cart> findByUserId(UUID userId);
    boolean existsByUserId(UUID userId);
    Optional<Cart> findByCartIdAndUserId(UUID cartId, UUID userId);

}
