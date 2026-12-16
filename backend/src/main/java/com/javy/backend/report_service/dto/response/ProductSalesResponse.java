package com.javy.backend.report_service.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Sales for a single catalog listing.
 */
@Schema(description = "Sales for a single catalog listing")
public record ProductSalesResponse(

        @Schema(description = "The catalog listing's id")
        UUID catalogId,

        @Schema(description = "The game's name", example = "Minecraft")
        String gameName,

        @Schema(description = "The game's cover image")
        String imageUrl,

        @Schema(description = "Number of copies sold", example = "34")
        long unitsSold,

        @Schema(description = "Sales before tax", example = "1019.66")
        BigDecimal revenue,

        @Schema(description = "Number of orders that included this listing", example = "30")
        long orderCount
) {
}
