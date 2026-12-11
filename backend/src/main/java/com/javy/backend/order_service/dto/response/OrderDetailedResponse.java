package com.javy.backend.order_service.dto.response;

import com.javy.backend.order_service.model.Order;
import com.javy.backend.user_service.dto.response.BillingAddressResponse;
import com.javy.backend.user_service.dto.response.CardResponse;
import com.javy.backend.user_service.dto.response.ShippingAddressResponse;
import com.javy.backend.user_service.model.BillingAddress;
import com.javy.backend.user_service.model.Card;
import com.javy.backend.user_service.model.ShippingAddress;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.format.DecimalStyle;
import java.util.List;
import java.util.UUID;

@Schema (
        description = "Detailed information on one specific order"
)
public record OrderDetailedResponse(
        @Schema (description = "The users identifier")
        UUID userId,

        @Schema (description = "The orders identifier")
        UUID orderId,

        @Schema (description = "List of catalog items in this order")
        List<OrderItemResponse> orderItems,

        @Schema (description = "Subtotal for this order")
        BigDecimal subtotal,

        @Schema (description = "Decimal tax value applied on the subtotal")
        BigDecimal tax,

        @Schema (description = "Total price due for this order")
        BigDecimal total,

        @Schema (description = "The payment method used")
        CardResponse card,

        @Schema (description = "Address this order is being delivered to")
        ShippingAddressResponse shippingAddress,

        @Schema (description = "Billing address this order is being billed to")
        BillingAddressResponse billingAddress

) {
    public static OrderDetailedResponse from(Order order) {
        return new OrderDetailedResponse(
                order.getUser().getId(),
                order.getOrderId(),
                order.getOrderItems().stream()
                        .map(OrderItemResponse::from)
                        .toList(),
                order.getSubtotal(),
                order.getTax(),
                order.getTotal(),
                CardResponse.from(order.getCard()),
                ShippingAddressResponse.from(order.getShippingAddress()),
                BillingAddressResponse.from(order.getBillingAddress())
        );
    }
}
