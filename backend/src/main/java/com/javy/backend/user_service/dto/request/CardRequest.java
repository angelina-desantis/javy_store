package com.javy.backend.user_service.dto.request;

import com.javy.backend.user_service.model.enums.CardType;

/**
 * Represents a request to add a payment card.
 */
public record CardRequest(
        String cardNo,
        String nameOnCard,
        CardType cardType,
        String expiryDate,
        String securityCode
) {
}