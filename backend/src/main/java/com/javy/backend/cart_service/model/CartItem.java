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
@Table(name = "cart_items")
@Schema(description = "Represents an listing of a game in the users cart")
public class CartItem {

    @EmbeddedId
    private CartItemId id = new CartItemId();

    @Column(nullable = false, name = "quantity")
    @Schema(description = "Number of copies of a game added to the cart")
    private Integer quantity;

    @ManyToOne(cascade = CascadeType.REMOVE)
    @MapsId("cartId")
    @JoinColumn(name = "cart_id")
    private Cart cart;

    @ManyToOne(cascade = CascadeType.REMOVE)
    @MapsId("catalogId")
    @JoinColumn(name = "catalog_id")
    private Catalog catalog;
}
