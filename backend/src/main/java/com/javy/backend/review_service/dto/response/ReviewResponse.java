package com.javy.backend.review_service.dto.response;

import java.util.UUID;

import com.javy.backend.catalog_service.dto.response.CatalogResponse;
import com.javy.backend.review_service.model.Review;
import com.javy.backend.user_service.dto.response.PublicUserResponse;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Response containing the details of a review, including
 * the user who submitted it and the associated catalog item.
 */
@Schema(description = "Response containing review details, its author, and associated catalog item.")
public record ReviewResponse(

        @Schema(description = "Unique identifier of the review.")
        UUID reviewId,

        @Schema(description = "Title of the review.", example = "Amazing game!")
        String title,

        @Schema(description = "Detailed description of the review.", example = "I really enjoyed the gameplay and story.")
        String description,

        @Schema(description = "Rating given to the catalog item, from 1 to 5.", example = "5")
        Integer rating,

        @Schema(description = "Public information about the user who submitted the review.")
        PublicUserResponse user,

        @Schema(description = "Catalog item associated with the review.")
        CatalogResponse catalogItem

) {

    /**
     * Creates a ReviewResponse from a Review entity and its associated
     * public user and catalog item information.
     *
     * @param review the review entity
     * @param user the public information of the review author
     * @param catalogItem the catalog item associated with the review
     * @return the mapped review response
     */
    public static ReviewResponse from(
            Review review,
            PublicUserResponse user,
            CatalogResponse catalogItem
    ) {
        return new ReviewResponse(
                review.getReviewId(),
                review.getTitle(),
                review.getDescription(),
                review.getRating(),
                user,
                catalogItem
        );
    }

}