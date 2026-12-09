package com.javy.backend.user_service.model;

import com.javy.backend.order_service.model.Order;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * Represents a user's shipping address.
 */
@Entity
@Getter
@Setter
@Table(name = "shipping_address")
@Schema(description = "A user's shipping address.")
public class ShippingAddress {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "shipping_id")
    @Schema(description = "The shipping address's unique identifier.")
    private UUID id;

    @Column(nullable = false, name = "user_id")
    @Schema(description = "The ID of the user who owns this shipping address.")
    private UUID userId;

    @Column(nullable = false, length = 50)
    @Schema(description = "The street address.")
    private String street;

    @Column(nullable = false, length = 50)
    @Schema(description = "The city.")
    private String city;

    @Column(nullable = false, length = 50)
    @Schema(description = "The province or state.")
    private String province;

    @Column(nullable = false, length = 50)
    @Schema(description = "The country.")
    private String country;

    @Schema(description = "The postal or ZIP code.")
    @Column(nullable = false, length = 10, name = "postal_code")
    private String postalCode;

    @Column(nullable = false, name = "is_default")
    @Schema(description = "Whether this is the user's default shipping address.")
    private boolean isDefault;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    @Schema(description = "The timestamp when the shipping address was created.")
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    @Schema(description = "The timestamp when the shipping address was last updated.")
    private Instant updatedAt;

    @OneToMany(mappedBy = "shippingAddress")
    private Set<Order> orders = new HashSet<>();

}