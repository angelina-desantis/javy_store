package com.javy.backend.order_service.dto.response;

import com.javy.backend.order_service.model.OrderItem;

import java.math.BigDecimal;
import java.util.UUID;

public record OrderItemResponse(
        UUID catalogId,
        String gameName,
        String imageUrl,
        BigDecimal unitPrice,
        int quantity,
        BigDecimal lineTotal
) {

    //Uses the snapshot saved at checkout, not the live catalog listing
    public static OrderItemResponse from(OrderItem orderItem) {
        BigDecimal unitPrice = orderItem.getUnitPrice();

        return new OrderItemResponse (
                orderItem.getId().getCatalogId(),
                orderItem.getGameName(),
                orderItem.getImageUrl(),
                unitPrice,
                orderItem.getQuantity(),
                unitPrice.multiply(BigDecimal.valueOf(orderItem.getQuantity()))
        );
    }
}
