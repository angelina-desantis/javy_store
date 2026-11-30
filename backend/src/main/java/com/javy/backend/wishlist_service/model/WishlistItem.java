package com.javy.backend.wishlist_service.model;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

/**
 * Represents an individual catalog item saved to a wishlist.
 *<p>
 * A catalog item can only appear once in a particular wishlist.
 */
@Entity
@Getter
@Setter
@Table(
        name = "wishlist_item",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "unique_wishlist_catalog",
                        columnNames = {"wishlist_id", "catalog_id"}
                )
        }
)
public class WishlistItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "wishlist_item_id")
    private UUID wishlistItemId;

    @Column(name = "wishlist_id", nullable = false)
    private UUID wishlistId;

    @Column(name = "catalog_id", nullable = false)
    private UUID catalogId;

    @Column(name = "added_at", nullable = false)
    private Instant addedAt;

    @PrePersist
    protected void onCreate() {
        addedAt = Instant.now();
    }
}