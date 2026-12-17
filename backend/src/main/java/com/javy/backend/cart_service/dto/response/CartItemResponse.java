package com.javy.backend.cart_service.dto.response;

import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.model.CartItem;
import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.game_service.model.Game;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.UUID;

@Schema(description = "Information about the item added to the cart")
public record CartItemResponse(
    UUID catalogId,
    String gameName,
    String imageUrl,
    BigDecimal unitPrice,
    int quantity,
    BigDecimal lineTotal,
    int availableQuantity
) {

    //implement after merging with main
    public static CartItemResponse from (CartItem cartItem) {
        Catalog catalog = cartItem.getCatalog();
        BigDecimal unitPrice = catalog.getPrice();

        return new CartItemResponse (
                catalog.getCatalogId(),
                catalog.getGame().getName(),
                catalog.getGame().getImageUrl(),
                unitPrice,
                cartItem.getQuantity(),
                unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity())),
                catalog.getQuantity() == null ? 0 : catalog.getQuantity()
        );
    }

}
