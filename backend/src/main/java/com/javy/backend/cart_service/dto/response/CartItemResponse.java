package com.javy.backend.cart_service.dto.response;

import java.math.BigDecimal;
import java.util.UUID;

public record CartItemResponse(
    UUID listingId,
    String gameName,
    String imageUrl,
    BigDecimal unitPrice,
    int quantity,
    BigDecimal lineTotal
) {
}
