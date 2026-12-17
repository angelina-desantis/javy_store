package com.javy.backend.catalog_service.dto.response;

import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.game_service.dto.GenreResponse;
import com.javy.backend.game_service.dto.PlatformResponse;
import com.javy.backend.game_service.dto.ThemeResponse;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Response DTO representing the detailed information of a customer-facing
 * catalog product, including supplementary IGDB metadata.
 */
@Schema(description = "Detailed catalog product information, including supplementary IGDB metadata.")
public record CatalogDetailResponse(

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

        @Schema(description = "Genres associated with the game.")
        Set<GenreResponse> genres,

        @Schema(description = "Platforms supported by the game.")
        Set<PlatformResponse> platforms,

        @Schema(description = "Themes associated with the game.")
        Set<ThemeResponse> themes,

        @Schema(description = "Screenshot URLs retrieved from IGDB.")
        List<String> screenshots,

        @Schema(description = "Similar games available in the catalog.")
        List<CatalogResponse> similarGames

) {

    /**
     * Creates a detailed catalog response without supplementary IGDB metadata.
     *
     * @param catalog catalog entity to convert
     * @param averageRating average rating of the catalog product
     * @return corresponding catalog detail response
     */
    public static CatalogDetailResponse from(Catalog catalog, Double averageRating) {
        return from(catalog, averageRating, List.of(), List.of());
    }

    /**
     * Creates a detailed catalog response with supplementary IGDB metadata.
     *
     * @param catalog catalog entity to convert
     * @param averageRating average rating of the catalog product
     * @param screenshots normalized screenshot URLs
     * @param similarGames similar catalog products
     * @return corresponding catalog detail response
     */
    public static CatalogDetailResponse from(
            Catalog catalog,
            Double averageRating,
            List<String> screenshots,
            List<CatalogResponse> similarGames
    ) {
        var game = catalog.getGame();

        return new CatalogDetailResponse(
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
                game.getGenres().stream()
                        .map(GenreResponse::from)
                        .collect(Collectors.toSet()),
                game.getPlatforms().stream()
                        .map(PlatformResponse::from)
                        .collect(Collectors.toSet()),
                game.getThemes().stream()
                        .map(ThemeResponse::from)
                        .collect(Collectors.toSet()),
                screenshots,
                similarGames
        );
    }
}