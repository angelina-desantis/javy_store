package com.javy.backend.user_service.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/**
 * Request DTO used when updating a saved payment card.
 */
@Schema(
        name = "UpdateCardRequest",
        description = "Payload for updating a saved payment card. Only the default status can be changed."
)
public record UpdateCardRequest(

        @Schema(
                description = "Whether this card should be the user's default card.",
                example = "true",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        @NotNull(message = "isDefault is required.")
        Boolean isDefault
) {
}
