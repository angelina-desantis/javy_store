package com.javy.backend.cart_service.repository;

import com.javy.backend.cart_service.model.Cart;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CartRepository extends JpaRepository<Cart, UUID> {

    Optional<Cart> findByUserId(UUID userId);
    



    //dont think this is needed
    //Optional<Cart> findByGuestToken(UUID guestToken);

}
