package com.javy.backend.cart_service.model;

import com.javy.backend.catalog_service.model.Catalog;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Getter
@Setter
@Table(name = "cart_catalog")
@Schema(description = "Represents an listing of a game in the users cart")
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Schema(description = "Unique identifier for cart_catalog", accessMode = Schema.AccessMode.READ_ONLY)
    private UUID id;

    @Column(nullable = false, name = "quantity")
    @Schema(description = "Number of copies of a game added to the cart")
    private Integer quantity;

    @ManyToOne(cascade = CascadeType.REMOVE)
    @JoinColumn(name = "cart_id")
    private Cart cart;

    @ManyToOne(cascade = CascadeType.REMOVE)
    @JoinColumn(name = "catalog_id")
    private Catalog catalog;
}
