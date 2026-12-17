package com.javy.backend.order_service.dto.request;

import com.javy.backend.order_service.model.ShippingStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/**
 * Request DTO used when an admin changes an order's shipping status.
 */
@Schema(
        name = "UpdateOrderStatusRequest",
        description = "Payload for changing an order's shipping status."
)
public record UpdateOrderStatusRequest(

        @Schema(
                description = "The new shipping status.",
                example = "IN_TRANSIT",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        @NotNull(message = "Shipping status is required.")
        ShippingStatus shippingStatus
) {
}
