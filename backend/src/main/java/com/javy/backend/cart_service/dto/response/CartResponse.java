package com.javy.backend.cart_service.dto.response;

import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItem;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record CartResponse(
        UUID cartId,
        List<CartItemResponse> items,
        int totalItems,
        BigDecimal subtotal
) {

    public static CartResponse from (CartItem cartItem) {
        return null;
    }
}
