package com.javy.backend.order_service.dto.response;

import com.javy.backend.order_service.model.Order;
import com.javy.backend.order_service.model.ShippingStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Schema (
        description = "Detailed information on one specific order"
)
public record OrderDetailedResponse(
        @Schema (description = "The users identifier")
        UUID userId,

        @Schema (description = "The customers first name")
        String customerFirstName,

        @Schema (description = "The customers last name")
        String customerLastName,

        @Schema (description = "The customers email")
        String customerEmail,

        @Schema (description = "The orders identifier")
        UUID orderId,

        @Schema (description = "The date the order was placed on")
        Instant date,

        @Schema (description = "The shipment status of this order")
        ShippingStatus shippingStatus,

        @Schema (description = "List of catalog items in this order")
        List<OrderItemResponse> orderItems,

        @Schema (description = "Subtotal for this order")
        BigDecimal subtotal,

        @Schema (description = "Decimal tax value applied on the subtotal")
        BigDecimal tax,

        @Schema (description = "Total price due for this order")
        BigDecimal total,

        @Schema (description = "The payment method used")
        OrderPaymentResponse card,

        @Schema (description = "Address this order is being delivered to")
        OrderAddressResponse shippingAddress,

        @Schema (description = "Billing address this order is being billed to")
        OrderAddressResponse billingAddress

) {
    //Card and addresses come from the snapshot saved at checkout, so they stay
    //correct even if the user later edits or deletes their saved card or addresses
    public static OrderDetailedResponse from(Order order) {
        return new OrderDetailedResponse(
                order.getUser().getId(),
                order.getUser().getFirstName(),
                order.getUser().getLastName(),
                order.getUser().getEmail(),
                order.getOrderId(),
                order.getDate(),
                order.getShippingStatus(),
                order.getOrderItems().stream()
                        .map(OrderItemResponse::from)
                        .toList(),
                order.getSubtotal(),
                order.getTax(),
                order.getTotal(),
                OrderPaymentResponse.from(order),
                OrderAddressResponse.from(order.getShippingDetails()),
                OrderAddressResponse.from(order.getBillingDetails())
        );
    }
}
