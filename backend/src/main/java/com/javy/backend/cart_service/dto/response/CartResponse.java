package com.javy.backend.cart_service.dto.response;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record CartResponse(
        UUID cartId,
        List<CartItemResponse> items,
        int totalItems,
        BigDecimal subtotal
) {
}
