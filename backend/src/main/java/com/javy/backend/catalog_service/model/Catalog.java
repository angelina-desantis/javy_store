package com.javy.backend.catalog_service.model;

import com.javy.backend.cart_service.model.CartItems;
import com.javy.backend.order_service.model.OrderItems;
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
@Table(name = "Catalog")
@Schema(description = "Represents listing of a game available to purchase")
public class Catalog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Schema(description = "Unique identifier for a catalog listing")
    private UUID id;

    @Column(nullable = false, name = "price")
    @Schema(description = "designated price for this listing", example = "29.99")
    private BigDecimal price;

    @Column(nullable = false, name = "isActive")
    @Schema(description = "States if the catalog listing is active on the store page")
    private boolean isActive;

    @Column(nullable = false, name = "created_at")
    @Schema(description = "The date and time the catalog was made public to the store")
    private Instant createdAt;

    @Column(nullable = false, name = "updated_at")
    @Schema(description = "The date and time the catalog saved with new edits")
    private Instant updatedAt;

    @Column(nullable = false, unique = true, name = "game_id")
    @Schema(description = "The UUID of a specific game this catalog represents")
    private UUID gameId;

    @Column(nullable = false, name = "quantity")
    @Schema(description = "The number of copies the store has in stock for this game")
    private int quantity;

    @OneToMany (mappedBy = "catalog", cascade = CascadeType.ALL)
    private Set<CartItems> cartItems = new HashSet<>();

    @OneToMany (mappedBy = "catalog")
    private Set<OrderItems> orderItems = new HashSet<>();

    //OPTIONAL JOINS: inventory, wishlist


}
