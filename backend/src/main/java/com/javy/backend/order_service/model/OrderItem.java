package com.javy.backend.order_service.model;

import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItemId;
import com.javy.backend.catalog_service.model.Catalog;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Getter
@Setter
@Table(name = "order_items")
@Schema(description = "Represents a catalog item in a users order")
public class OrderItem {

    @EmbeddedId
    private OrderItemId id = new OrderItemId();

    @Column(nullable = false, name = "quantity")
    @Schema(description = "Number of copies of a game added to the order")
    private Integer quantity;

    /*
     * Snapshot of the catalog listing at the time of purchase.
     * Purchase history reads these instead of the live catalog, so later price
     * changes or catalog edits never change what a past order shows.
     */
    @Column(name = "unit_price")
    @Schema(description = "Price of one copy at the time of purchase", example = "59.99")
    private BigDecimal unitPrice;

    @Column(name = "game_name")
    @Schema(description = "Name of the game at the time of purchase", example = "Minecraft")
    private String gameName;

    @Column(name = "image_url")
    @Schema(description = "Cover image of the game at the time of purchase")
    private String imageUrl;

    @ManyToOne
    @MapsId("orderId")
    @JoinColumn(name = "order_id")
    private Order order;

    @ManyToOne
    @MapsId("catalogId")
    @JoinColumn(name = "catalog_id")
    private Catalog catalog;


}
