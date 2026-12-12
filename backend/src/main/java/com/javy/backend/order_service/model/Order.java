package com.javy.backend.order_service.model;

import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.user_service.model.BillingAddress;
import com.javy.backend.user_service.model.Card;
import com.javy.backend.user_service.model.ShippingAddress;
import com.javy.backend.user_service.model.User;
import com.javy.backend.user_service.model.enums.CardType;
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
@Table(name = "\"order\"")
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

    /*
     * Links to the user's saved card and addresses, if they were saved.
     * These become null when the user deletes the saved record (ON DELETE SET NULL),
     * so purchase history must read the snapshot fields below instead.
     */
    @ManyToOne
    @JoinColumn(name = "card_id")
    private Card card;

    @ManyToOne
    @JoinColumn(name = "shipping_id")
    private ShippingAddress shippingAddress;

    @ManyToOne
    @JoinColumn(name = "billing_id")
    private BillingAddress billingAddress;

    //Snapshot of the payment card at the time of purchase (never the full number or security code)
    @Enumerated(EnumType.STRING)
    @Column(name = "card_type")
    @Schema(description = "Type of card used to pay", example = "VISA")
    private CardType cardType;

    @Column(name = "card_last_four")
    @Schema(description = "Last four digits of the card used to pay", example = "1111")
    private String cardLastFour;

    @Column(name = "name_on_card")
    @Schema(description = "Name on the card used to pay", example = "Jane Doe")
    private String nameOnCard;

    @Column(name = "card_expiry_date")
    @Schema(description = "Expiry date of the card used to pay", example = "05/2028")
    private String cardExpiryDate;

    //Snapshot of the shipping address at the time of purchase
    @Embedded
    @AttributeOverrides({
            @AttributeOverride(name = "street", column = @Column(name = "shipping_street")),
            @AttributeOverride(name = "city", column = @Column(name = "shipping_city")),
            @AttributeOverride(name = "province", column = @Column(name = "shipping_province")),
            @AttributeOverride(name = "country", column = @Column(name = "shipping_country")),
            @AttributeOverride(name = "postalCode", column = @Column(name = "shipping_postal_code"))
    })
    private OrderAddress shippingDetails;

    //Snapshot of the billing address at the time of purchase
    @Embedded
    @AttributeOverrides({
            @AttributeOverride(name = "street", column = @Column(name = "billing_street")),
            @AttributeOverride(name = "city", column = @Column(name = "billing_city")),
            @AttributeOverride(name = "province", column = @Column(name = "billing_province")),
            @AttributeOverride(name = "country", column = @Column(name = "billing_country")),
            @AttributeOverride(name = "postalCode", column = @Column(name = "billing_postal_code"))
    })
    private OrderAddress billingDetails;

    @PrePersist
    protected void onCreate() {
        date = Instant.now();
    }




}
