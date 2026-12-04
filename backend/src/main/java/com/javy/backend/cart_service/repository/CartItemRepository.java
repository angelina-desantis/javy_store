package com.javy.backend.cart_service.repository;

import com.javy.backend.cart_service.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface CartItemRepository extends JpaRepository<CartItem, UUID> {


}
