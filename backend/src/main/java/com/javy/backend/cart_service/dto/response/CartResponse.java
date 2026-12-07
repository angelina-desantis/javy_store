package com.javy.backend.cart_service.dto.response;

import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItem;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record CartResponse(
        UUID cartId,
        UUID userId,
        List<CartItemResponse> items,
        BigDecimal subtotal,
        BigDecimal total
) {

    public static CartResponse from(Cart cart) {
        return new CartResponse (
                cart.getCartId(),
                cart.getUser() != null ? cart.getUser().getId() : null,
                cart.getCartItems().stream()
                        .map(CartItemResponse::from)
                        .toList(),
                cart.getSubtotal(),
                cart.getTotal()
        );
    }
}
