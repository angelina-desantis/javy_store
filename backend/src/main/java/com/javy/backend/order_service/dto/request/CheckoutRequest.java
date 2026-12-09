package com.javy.backend.order_service.dto.request;


import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

@Schema(
        name = "CheckoutRequest",
        description = "Data that is required from the user to create an order"
)
public record CheckoutRequest(
        @Schema (
                description = "The card identifier used as payment for this order"
        )
        @NotNull UUID cardId,

        @Schema (
                description = "The shipping address this order is being sent to"
        )
        @NotNull UUID shippingId,

        @Schema (
                description = "The billing address for this order"
        )
        @NotNull UUID billingId
) {

}
