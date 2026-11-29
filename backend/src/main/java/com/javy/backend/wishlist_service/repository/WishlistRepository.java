package com.javy.backend.wishlist_service.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.javy.backend.wishlist_service.model.Wishlist;

/**
 * Provides database operations for user wishlists.
 */
public interface WishlistRepository extends JpaRepository<Wishlist, UUID> {

    Optional<Wishlist> findByUserId(UUID userId);

    boolean existsByUserId(UUID userId);
}