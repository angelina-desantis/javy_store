package com.javy.backend.catalog_service.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.List;

/**
 * The values customers can filter the catalog by, taken from the active catalog products.
 *
 * @param genres genre names, alphabetical
 * @param platforms platform names, alphabetical
 * @param themes theme names, alphabetical
 * @param minPrice lowest price of an active product, or null if there are none
 * @param maxPrice highest price of an active product, or null if there are none
 */
@Schema(description = "Values the active catalog can be filtered by")
public record CatalogFilterOptionsResponse(
        @Schema(description = "Genre names, alphabetical", example = "[\"Adventure\", \"Shooter\"]")
        List<String> genres,

        @Schema(description = "Platform names, alphabetical", example = "[\"Nintendo Switch\", \"PC (Microsoft Windows)\"]")
        List<String> platforms,

        @Schema(description = "Theme names, alphabetical", example = "[\"Action\", \"Fantasy\"]")
        List<String> themes,

        @Schema(description = "Lowest price of an active product", example = "9.99")
        BigDecimal minPrice,

        @Schema(description = "Highest price of an active product", example = "89.99")
        BigDecimal maxPrice
) {
}
