package com.javy.backend.user_service.dto.response;

import com.javy.backend.user_service.model.Card;
import com.javy.backend.user_service.model.enums.CardType;

import java.util.UUID;

/**
 * Represents the card information returned to clients.
 */
public record CardResponse(
        UUID id,
        String cardNo,
        String nameOnCard,
        CardType cardType,
        String expiryDate,
        Boolean isDefault
) {

    public static CardResponse from(Card card) {
        return new CardResponse(
                card.getCardId(),
                card.getCardNo(),
                card.getNameOnCard(),
                card.getCardType(),
                card.getExpiryDate(),
                card.getIsDefault()
        );
    }
}