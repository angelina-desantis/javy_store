package com.javy.backend.review_service.model;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

/**
 * Represents a review submitted by a user for a catalog item.
 * <p>
 * A user can only submit one review per catalog item.
 */
@Entity
@Getter
@Setter
@Table(
        name = "review",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "review_user_catalog_key",
                        columnNames = {"user_id", "catalog_id"}
                )
        }
)
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "review_id")
    private UUID reviewId;

    @Column(name = "title")
    private String title;

    @Column(name = "rating", nullable = false)
    private Integer rating;

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "catalog_id", nullable = false)
    private UUID catalogId;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
}