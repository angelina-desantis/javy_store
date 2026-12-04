package com.javy.backend.review_service.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Request containing the updated information for an existing review.")
public record ReviewUpdateRequest(

        @Size(max = 255, message = "Review title cannot exceed 255 characters.")
        @Schema(description = "Updated title of the review.", example = "Even better than expected!")
        String title,

        @NotNull(message = "Rating is required.")
        @Min(value = 1, message = "Rating must be at least 1.")
        @Max(value = 5, message = "Rating cannot exceed 5.")
        @Schema(
                description = "Updated review rating, from 1 to 5.",
                example = "4",
                minimum = "1",
                maximum = "5",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        Integer rating,

        @Schema(
                description = "Updated detailed description of the review.",
                example = "The gameplay is excellent, and the story is engaging."
        )
        String description
) {
}