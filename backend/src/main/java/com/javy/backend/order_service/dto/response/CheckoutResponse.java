package com.javy.backend.order_service.dto.response;
import com.javy.backend.order_service.model.Order;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record CheckoutResponse(
    UUID orderId,
    UUID userId,
    List<OrderItemResponse> items,
    BigDecimal subtotal,
    BigDecimal taxRate,
    BigDecimal total
) {

    public static CheckoutResponse from(Order order) {
        return new CheckoutResponse (
                order.getOrderId(),
                order.getUser().getId(),
                order.getOrderItems().stream()
                        .map(OrderItemResponse::from)
                        .toList(),
                order.getSubtotal(),
                order.getTax(),
                order.getTotal()
        );
    }


}

