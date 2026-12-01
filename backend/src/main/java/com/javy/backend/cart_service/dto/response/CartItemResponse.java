package com.javy.backend.cart_service.dto.response;

import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.game_service.model.Game;

import java.math.BigDecimal;
import java.util.UUID;

public record CartItemResponse(
    UUID catalogId,
    String gameName,
    String imageUrl,
    BigDecimal unitPrice,
    int quantity,
    BigDecimal lineTotal
) {

    //implement after merging with main
    public static CartItemResponse from (CartItem cartItem) {
        Catalog catalog = cartItem.getCatalog();
        return null;
    }

}
