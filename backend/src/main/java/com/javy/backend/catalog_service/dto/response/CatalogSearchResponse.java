package com.javy.backend.catalog_service.dto.response;

import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.game_service.dto.GenreResponse;
import com.javy.backend.game_service.dto.PlatformResponse;
import com.javy.backend.game_service.dto.ThemeResponse;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Response DTO representing a catalog product available to customers.
 *
 * @param catalogId unique identifier of the catalog entry
 * @param gameId    unique identifier of the associated game
 * @param gameName  name of the game
 * @param slug      URL-friendly identifier of the game
 * @param summary   description of the game
 * @param imageUrl  URL of the game's cover image
 * @param price     current selling price
 * @param genres    genres associated with the game
 * @param platforms platforms supported by the game
 * @param themes    themes associated with the game
 */
@Schema(description = "Represents an available catalog product with its game information.")
public record CatalogSearchResponse(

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

        @Schema(description = "Current selling price.")
        BigDecimal price,

        @Schema(description = "Genres associated with the game.")
        Set<GenreResponse> genres,

        @Schema(description = "Platforms supported by the game.")
        Set<PlatformResponse> platforms,

        @Schema(description = "Themes associated with the game.")
        Set<ThemeResponse> themes

) {

    /**
     * Creates a CatalogSearchResponse from a Catalog entity.
     *
     * @param catalog catalog entity to convert
     * @return corresponding catalog search response
     */
    public static CatalogSearchResponse from(Catalog catalog) {
        var game = catalog.getGame();

        return new CatalogSearchResponse(
                catalog.getCatalogId(),
                game.getId(),
                game.getName(),
                game.getSlug(),
                game.getSummary(),
                game.getImageUrl(),
                catalog.getPrice(),
                game.getGenres().stream()
                        .map(GenreResponse::from)
                        .collect(Collectors.toSet()),
                game.getPlatforms().stream()
                        .map(PlatformResponse::from)
                        .collect(Collectors.toSet()),
                game.getThemes().stream()
                        .map(ThemeResponse::from)
                        .collect(Collectors.toSet())
        );
    }
}