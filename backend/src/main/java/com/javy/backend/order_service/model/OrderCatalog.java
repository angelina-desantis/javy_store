package com.javy.backend.order_service.model;

import com.javy.backend.cart_service.model.Cart;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import javax.xml.catalog.Catalog;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Getter
@Setter
@Table(name = "order_catalog")
@Schema(description = "Represents an listing of a game in the users order")
public class OrderCatalog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Schema(description = "Unique identifier for order_catalog", accessMode = Schema.AccessMode.READ_ONLY)
    private UUID id;

    @Column(nullable = false, name = "unit_price")
    @Schema(description = "Price for 1 unit of a game", example = "19.99")
    private BigDecimal unitPrice;

    @Column(nullable = false, name = "quantity")
    @Schema(description = "Number of copies of a game added to the cart")
    private int quantity;

    @ManyToOne
    @JoinColumn(name = "order_id")
    private Cart cart;

    @ManyToOne
    @JoinColumn(name = "catalog_id")
    private Catalog catalog;


}
