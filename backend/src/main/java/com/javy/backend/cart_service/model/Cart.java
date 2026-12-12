package com.javy.backend.cart_service.model;

import com.javy.backend.user_service.model.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Getter
@Setter
@Table(name = "cart")
@Schema(description = "Represents a users shopping cart")
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Schema(description = "Unique identifier for the users cart", accessMode = Schema.AccessMode.READ_ONLY)
    private UUID cartId;

    @Column(nullable = false, name = "subtotal")
    @Schema(description = "Total amount due before tax", example = "19.99")
    private BigDecimal subtotal;

    @Column(nullable = false, name = "tax")
    @Schema(description = "Tax percentage applied to the subtotal represented in decimal format", example = "0.13")
    private BigDecimal tax;

    @Column(nullable = false, name = "total")
    @Schema(description = "Grand total calculated from subtotal * tax", example = "22.58")
    private BigDecimal total;

    @Column(nullable = false, name = "created_at", updatable = false)
    @Schema(description = "The date and time the cart was first created")
    private Instant createdAt;

    @Column(nullable = false, name = "updated_at")
    @Schema(description = "The date and time the cart saved with new edits")
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }

    @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<CartItem> cartItems = new HashSet<>();

    //cart can exist without a user
    @OneToOne()
    @JoinColumn(name = "user_id", unique = true)
    private User user;

}
