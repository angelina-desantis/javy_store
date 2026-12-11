package com.javy.backend.order_service.dto.request;


import com.javy.backend.user_service.dto.request.BillingAddressRequest;
import com.javy.backend.user_service.dto.request.CardRequest;
import com.javy.backend.user_service.dto.request.ShippingAddressRequest;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

@Schema(
        name = "CheckoutRequest",
        description = "Data that is required from the user to create an order. If shipping and/or billing is null, then use users saved default information"
)
public record CheckoutRequest(
        @Schema (
                description = "The card information DTO the user has inputted or selected"
        )
        CardRequest cardRequest,

        @Schema (
                description = "The shipping address this order is being sent to"
        )
        ShippingAddressRequest shippingAddressRequest,

        @Schema (
                description = "The billing address for this order"
        )
        BillingAddressRequest billingAddressRequest
        ) {

}
