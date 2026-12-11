package com.javy.backend.order_service.dto.response;
import com.javy.backend.order_service.model.Order;
import com.javy.backend.order_service.model.ShippingStatus;
import com.javy.backend.user_service.dto.response.ShippingAddressResponse;
import com.javy.backend.user_service.model.ShippingAddress;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Schema (
         description = "List of past orders this user has placed"
)
public record OrderResponse(

        @Schema (description = "the users identifier")
        UUID userId,

        @Schema (description = "the orders identifier")
        UUID orderId,

        @Schema (description = "the date the order was placed on")
        Instant date,

        @Schema (description = "the total amount paid for this order")
        BigDecimal total,

        @Schema (description = "the address the order is being shipped too")
        ShippingAddressResponse shippingAddress,

        @Schema (description = "the shipment status of this order" )
        ShippingStatus shippingStatus

) {
    public static OrderResponse from(Order order) {
        return new OrderResponse (
                order.getUser().getId(),
                order.getOrderId(),
                order.getDate(),
                order.getTotal(),
                ShippingAddressResponse.from(order.getShippingAddress()),
                order.getShippingStatus()
        );
    }
}
