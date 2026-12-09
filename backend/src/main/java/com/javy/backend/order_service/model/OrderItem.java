package com.javy.backend.order_service.model;

import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItemId;
import com.javy.backend.catalog_service.model.Catalog;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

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

    @ManyToOne
    @MapsId("orderId")
    @JoinColumn(name = "order_id")
    private Order order;

    @ManyToOne
    @MapsId("catalogId")
    @JoinColumn(name = "catalog_id")
    private Catalog catalog;


}
