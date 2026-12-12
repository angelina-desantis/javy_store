package com.javy.backend.user_service.model;

import com.javy.backend.order_service.model.Order;
import com.javy.backend.user_service.model.enums.CardType;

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
 * Represents a user's saved payment card.
 */
@Entity
@Getter
@Setter
@Table(
        name = "card",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "unique_user_card",
                        columnNames = {"user_id", "card_no"}
                )
        }
)
@Schema(description = "A user's saved payment card.")
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "card_id")
    @Schema(description = "The card's unique identifier.")
    private UUID cardId;

    @Column(nullable = false, name = "card_no")
    @Schema(description = "The card number.")
    private String cardNo;

    @Column(nullable = false, name = "name_on_card")
    @Schema(description = "The name printed on the card.")
    private String nameOnCard;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, name = "card_type")
    @Schema(description = "The card's type.")
    private CardType cardType;

    @Column(nullable = false, name = "expiry_date")
    @Schema(description = "The card's expiry date.")
    private String expiryDate;

    @Column(nullable = false, name = "security_code")
    @Schema(description = "The card's security code (mock payment functionality only).")
    private String securityCode;

    @Column(nullable = false, name = "is_default")
    @Schema(description = "Whether the card is the customer's default.")
    private Boolean isDefault;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    @Schema(description = "The timestamp when the card was added.")
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    @Schema(description = "The timestamp when the card was last updated.")
    private Instant updatedAt;

    @Column(nullable = false, name = "user_id")
    @Schema(description = "The ID of the user who owns this card.")
    private UUID userId;

    @Column(nullable = false, name = "is_default")
    @Schema(description = "Whether this is the user's default billing address.")
    private boolean isDefault;

    @OneToMany(mappedBy = "card")
    private Set<Order> orders = new HashSet<>();

}