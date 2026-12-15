package com.javy.backend.order_service.dto.response;
import com.javy.backend.order_service.model.Order;
import com.javy.backend.order_service.model.ShippingStatus;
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

        @Schema (description = "the customers first name")
        String customerFirstName,

        @Schema (description = "the customers last name")
        String customerLastName,

        @Schema (description = "the customers email")
        String customerEmail,

        @Schema (description = "the orders identifier")
        UUID orderId,

        @Schema (description = "the date the order was placed on")
        Instant date,

        @Schema (description = "the total amount paid for this order")
        BigDecimal total,

        @Schema (description = "the address the order is being shipped too")
        OrderAddressResponse shippingAddress,

        @Schema (description = "the shipment status of this order" )
        ShippingStatus shippingStatus

) {
    public static OrderResponse from(Order order) {
        return new OrderResponse (
                order.getUser().getId(),
                order.getUser().getFirstName(),
                order.getUser().getLastName(),
                order.getUser().getEmail(),
                order.getOrderId(),
                order.getDate(),
                order.getTotal(),
                OrderAddressResponse.from(order.getShippingDetails()),
                order.getShippingStatus()
        );
    }
}
