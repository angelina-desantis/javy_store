package com.javy.backend.wishlist_service.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.javy.backend.wishlist_service.model.WishlistItem;

/**
 * Provides database operations for wishlist items.
 */
public interface WishlistItemRepository extends JpaRepository<WishlistItem, UUID> {

    List<WishlistItem> findAllByWishlistId(UUID wishlistId);

    List<WishlistItem> findAllByCatalogId(UUID catalogId);

    Optional<WishlistItem> findByWishlistIdAndCatalogId(
            UUID wishlistId,
            UUID catalogId
    );

    boolean existsByWishlistIdAndCatalogId(
            UUID wishlistId,
            UUID catalogId
    );

    void deleteByWishlistIdAndCatalogId(
            UUID wishlistId,
            UUID catalogId
    );

    void deleteAllByWishlistId(UUID wishlistId);
}