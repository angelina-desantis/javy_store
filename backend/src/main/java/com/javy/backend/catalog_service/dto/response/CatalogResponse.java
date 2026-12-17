package com.javy.backend.catalog_service.dto.response;

import com.javy.backend.catalog_service.model.Catalog;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Response DTO representing a catalog product for customer and admin views.
 *
 * @param catalogId unique identifier of the catalog entry
 * @param gameId unique identifier of the associated game
 * @param gameName name of the game
 * @param slug URL-friendly identifier of the game
 * @param summary description of the game
 * @param imageUrl URL of the game's cover image
 * @param firstReleaseDate when the game was first released, or null if unknown
 * @param price current selling price
 * @param quantity current stock amount
 * @param averageRating average customer rating
 * @param isActive product status
 */
@Schema(description = "Represents an available catalog product with its game information.")
public record CatalogResponse(

        @Schema(description = "Unique identifier of the catalog entry.")
        UUID catalogId,

        @Schema(description = "Unique identifier of the associated game.")
        UUID gameId,

        @Schema(description = "Name of the game.")
        String gameName,

        @Schema(description = "URL-friendly identifier of the game.")
        String slug,

        @Schema(description = "Description of the game.")
        String summary,

        @Schema(description = "URL of the game's cover image.")
        String imageUrl,

        @Schema(description = "When the game was first released, or null if unknown.", example = "2017-03-03T00:00:00Z")
        Instant firstReleaseDate,

        @Schema(description = "Current selling price.")
        BigDecimal price,

        @Schema(description = "Current stock amount.")
        Integer quantity,

        @Schema(description = "Average rating.")
        Double averageRating,

        @Schema(description = "Whether the product is active.")
        Boolean isActive

) {

    /**
     * Creates a CatalogResponse from a Catalog entity without an average rating.
     *
     * @param catalog catalog entity to convert
     * @return corresponding catalog response
     */
    public static CatalogResponse from(Catalog catalog) {
        return from(catalog, null);
    }

    /**
     * Creates a CatalogResponse from a Catalog entity.
     *
     * @param catalog catalog entity to convert
     * @param averageRating average rating of the catalog product
     * @return corresponding catalog response
     */
    public static CatalogResponse from(Catalog catalog, Double averageRating) {
        var game = catalog.getGame();

        return new CatalogResponse(
                catalog.getCatalogId(),
                game.getId(),
                game.getName(),
                game.getSlug(),
                game.getSummary(),
                game.getImageUrl(),
                game.getFirstReleaseDate(),
                catalog.getPrice(),
                catalog.getQuantity(),
                averageRating,
                catalog.isActive()
        );
    }
}