package com.javy.backend.game_service.dto;

import com.javy.backend.game_service.model.Theme;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

/**
 * Response DTO representing a game theme.
 *
 * @param id     unique identifier of the theme
 * @param name   name of the theme
 * @param igdbId ID assigned to the theme by IGDB
 * @param slug   URL-friendly identifier of the theme
 */
@Schema(description = "Represents a game theme.")
public record ThemeResponse(

        @Schema(description = "Unique identifier for the theme.")
        UUID id,

        @Schema(description = "Name of the theme.", example = "Horror")
        String name,

        @Schema(description = "ID assigned by IGDB.", example = "1")
        Integer igdbId,

        @Schema(description = "URL-friendly identifier.", example = "horror")
        String slug

) {

    /**
     * Creates a ThemeResponse from a Theme entity.
     *
     * @param theme theme entity to convert
     * @return corresponding theme response
     */
    public static ThemeResponse from(Theme theme) {
        return new ThemeResponse(
                theme.getId(),
                theme.getName(),
                theme.getIgdbId(),
                theme.getSlug()
        );
    }
}