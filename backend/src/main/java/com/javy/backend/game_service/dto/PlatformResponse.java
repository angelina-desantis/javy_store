package com.javy.backend.game_service.dto;

import com.javy.backend.game_service.model.Platform;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

/**
 * Response DTO representing a gaming platform.
 *
 * @param id       unique identifier of the platform
 * @param name     name of the platform
 * @param igdbId   ID assigned to the platform by IGDB
 * @param imageUrl URL of the platform's image
 */
@Schema(description = "Represents a gaming platform.")
public record PlatformResponse(

        @Schema(description = "Unique identifier for the platform.")
        UUID id,

        @Schema(description = "Name of the gaming platform.", example = "Xbox Series X")
        String name,

        @Schema(description = "ID assigned by IGDB.", example = "508")
        Integer igdbId,

        @Schema(
                description = "URL of the platform's image.",
                example = "https://images.igdb.com/igdb/image/upload/t_logo_med/platform_logo.png"
        )
        String imageUrl

) {

    /**
     * Creates a PlatformResponse from a Platform entity.
     *
     * @param platform platform entity to convert
     * @return corresponding platform response
     */
    public static PlatformResponse from(Platform platform) {
        return new PlatformResponse(
                platform.getId(),
                platform.getName(),
                platform.getIgdbId(),
                platform.getImageUrl()
        );
    }
}