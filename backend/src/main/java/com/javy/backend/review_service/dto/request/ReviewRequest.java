package com.javy.backend.review_service.dto.request;

import java.util.UUID;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Request containing the information required to create a review.")
public record ReviewRequest(

        @Size(max = 255, message = "Review title cannot exceed 255 characters.")
        @Schema(description = "Title of the review.", example = "Amazing game!")
        String title,

        @NotNull(message = "Rating is required.")
        @Min(value = 1, message = "Rating must be at least 1.")
        @Max(value = 5, message = "Rating cannot exceed 5.")
        @Schema(
                description = "Review rating, from 1 to 5.",
                example = "5",
                minimum = "1",
                maximum = "5",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        Integer rating,

        @Schema(description = "Detailed description of the review.", example = "I really enjoyed the gameplay and story.")
        @Size(max = 500, message = "Description exceeds 500 character limit.")
        String description,

        @NotNull(message = "Catalog ID is required.")
        @Schema(
                description = "Identifier of the catalog item being reviewed.",
                example = "550e8400-e29b-41d4-a716-446655440000",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        UUID catalogId
) {
}