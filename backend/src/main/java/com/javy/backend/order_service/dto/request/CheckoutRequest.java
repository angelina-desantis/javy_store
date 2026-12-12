package com.javy.backend.order_service.dto.request;


import com.javy.backend.user_service.dto.request.BillingAddressRequest;
import com.javy.backend.user_service.dto.request.CardRequest;
import com.javy.backend.user_service.dto.request.ShippingAddressRequest;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;

import java.util.UUID;

/*
For each of card, shipping, and billing, the first one provided is used:
1. the id of one of the user's saved records
2. new details (saved to the user's account if there is room, otherwise used for this order only)
3. nothing: the user's saved default is used
 */
@Schema(
        name = "CheckoutRequest",
        description = "Data that is required from the user to create an order. For each of card, shipping, and billing, "
                + "send either the id of a saved record or new details. If neither is sent, the user's saved default is used."
)
public record CheckoutRequest(
        @Schema (
                description = "The id of one of the user's saved cards to pay with"
        )
        UUID cardId,

        @Schema (
                description = "The card information DTO the user has inputted. Ignored if cardId is sent"
        )
        @Valid CardRequest cardRequest,

        @Schema (
                description = "The id of one of the user's saved shipping addresses"
        )
        UUID shippingAddressId,

        @Schema (
                description = "The shipping address this order is being sent to. Ignored if shippingAddressId is sent"
        )
        @Valid ShippingAddressRequest shippingAddressRequest,

        @Schema (
                description = "The id of one of the user's saved billing addresses"
        )
        UUID billingAddressId,

        @Schema (
                description = "The billing address for this order. Ignored if billingAddressId is sent"
        )
        @Valid BillingAddressRequest billingAddressRequest
        ) {

}
