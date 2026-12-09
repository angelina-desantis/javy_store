package com.javy.backend.order_service.model;

import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.user_service.model.BillingAddress;
import com.javy.backend.user_service.model.Card;
import com.javy.backend.user_service.model.ShippingAddress;
import com.javy.backend.user_service.model.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Getter
@Setter
@Table(name = "Order")
@Schema(description = "Represents an order confirmation.")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Schema(description = "Unique identifier for an order.", accessMode = Schema.AccessMode.READ_ONLY)
    private UUID orderId;

    @Column(nullable = false, name = "date")
    @Schema(description = "Time and date the order was placed on")
    private Instant date;

    @Column(nullable = false, name = "total")
    @Schema(description = "Grand total of the whole order", example = "21.99")
    private BigDecimal total;

    @Column(nullable = false, name = "subtotal")
    @Schema(description = "Total amount due before tax cost", example = "17.99")
    private BigDecimal subtotal;

    @Column(nullable = false, name = "tax")
    @Schema(description = "Tax percentage applied to the subtotal represented in decimal format", example = "0.13")
    private BigDecimal tax;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, name = "shipping_status")
    @Schema(description = "delivery status of this order")
    private ShippingStatus shippingStatus;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @OneToMany(mappedBy = "order")
    private Set<OrderItem> orderItems = new HashSet<>();

    @ManyToOne(optional = false)
    @JoinColumn(name = "card_id", nullable = false)
    private Card card;

    @ManyToOne(optional = false)
    @JoinColumn(name = "shipping_id", nullable = false)
    private ShippingAddress shippingAddress;

    @ManyToOne(optional = false)
    @JoinColumn(name = "billing_id", nullable = false)
    private BillingAddress billingAddress;

    @PrePersist
    protected void onCreate() {
        date = Instant.now();
    }



    public Set<OrderItem> getOrderItems() {
        return Collections.unmodifiableSet(orderItems);
    }



}
