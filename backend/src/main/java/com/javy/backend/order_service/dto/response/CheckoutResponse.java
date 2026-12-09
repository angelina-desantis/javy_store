package com.javy.backend.order_service.dto.response;

import com.javy.backend.cart_service.dto.response.CartItemResponse;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record CheckoutResponse(
    UUID cartId,
    UUID userId,
    List<CartItemResponse> items,
    BigDecimal subtotal,
    BigDecimal total
) {



}

