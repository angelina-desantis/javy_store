package com.javy.backend.order_service.dto.response;

import com.javy.backend.order_service.model.Order;
import com.javy.backend.user_service.model.enums.CardType;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema (
        description = "The payment card as it was when the order was placed"
)
public record OrderPaymentResponse(
        @Schema (description = "Type of card used", example = "VISA")
        CardType cardType,

        @Schema (description = "Last four digits of the card used", example = "1111")
        String lastFour,

        @Schema (description = "Name on the card used", example = "Jane Doe")
        String nameOnCard,

        @Schema (description = "Expiry date of the card used", example = "05/2028")
        String expiryDate
) {
    public static OrderPaymentResponse from(Order order) {
        return new OrderPaymentResponse(
                order.getCardType(),
                order.getCardLastFour(),
                order.getNameOnCard(),
                order.getCardExpiryDate()
        );
    }
}
