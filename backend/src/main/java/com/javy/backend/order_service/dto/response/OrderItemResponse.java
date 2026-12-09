package com.javy.backend.order_service.dto.response;

import com.javy.backend.cart_service.dto.response.CartItemResponse;
import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.catalog_service.model.Catalog;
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

    public static OrderItemResponse from(OrderItem orderItem) {
        Catalog catalog = orderItem.getCatalog();
        BigDecimal unitPrice = catalog.getPrice();

        return new OrderItemResponse (
                catalog.getCatalogId(),
                catalog.getGame().getName(),
                catalog.getGame().getImageUrl(),
                unitPrice,
                orderItem.getQuantity(),
                unitPrice.multiply(BigDecimal.valueOf(orderItem.getQuantity()))
        );
    }
}
