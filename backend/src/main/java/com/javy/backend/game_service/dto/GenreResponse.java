package com.javy.backend.game_service.dto;

import com.javy.backend.game_service.model.Genre;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

/**
 * Response DTO representing a game genre.
 *
 * @param id     unique identifier of the genre
 * @param name   name of the genre
 * @param igdbId ID assigned to the genre by IGDB
 * @param slug   URL-friendly identifier of the genre
 */
@Schema(description = "Represents a game genre.")
public record GenreResponse(

        @Schema(description = "Unique identifier for the genre.")
        UUID id,

        @Schema(description = "Name of the genre.", example = "MOBA")
        String name,

        @Schema(description = "ID assigned by IGDB.", example = "1")
        Integer igdbId,

        @Schema(description = "URL-friendly identifier.", example = "point_and_click")
        String slug

) {

    /**
     * Creates a GenreResponse from a Genre entity.
     *
     * @param genre genre entity to convert
     * @return corresponding genre response
     */
    public static GenreResponse from(Genre genre) {
        return new GenreResponse(
                genre.getId(),
                genre.getName(),
                genre.getIgdbId(),
                genre.getSlug()
        );
    }
}