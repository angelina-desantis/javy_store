package com.javy.backend.catalog_service.model;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.game_service.model.Game;

import com.javy.backend.order_service.model.OrderItem;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

/**
 * Represents a game available in the store's catalog.
 *
 * <p>A catalog entry associates an existing game with its
 * commercial information, including price, inventory quantity,
 * and availability.</p>
 *
 * <p>Each game can only have one catalog entry.</p>
 */
@Entity
@Getter
@Setter
@Table(name = "catalog")
public class Catalog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "catalog_id")
    private UUID catalogId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "game_id",
            nullable = false,
            unique = true
    )
    private Game game;

    @OneToMany(mappedBy = "catalog", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<CartItem> cartItems = new HashSet<>();

    @OneToMany(mappedBy = "catalog")
    private Set<OrderItem> orderItems = new HashSet<>();

    @Column(precision = 6, scale = 2)
    private BigDecimal price;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = false;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    /**
     * Automatically sets the creation timestamp before
     * the entity is first persisted.
     */
    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
    }

    /**
     * Automatically updates the modification timestamp
     * before an existing entity is updated.
     */
    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
}