package com.javy.backend.user_service.dto.response;

import com.javy.backend.user_service.model.Card;
import com.javy.backend.user_service.model.enums.CardType;

/**
 * Represents the card information returned to clients.
 */
public record CardResponse(
        String cardNo,
        String nameOnCard,
        CardType cardType,
        String expiryDate
) {

    public static CardResponse from(Card card) {
        return new CardResponse(
                card.getCardNo(),
                card.getNameOnCard(),
                card.getCardType(),
                card.getExpiryDate()
        );
    }
}