package com.javy.backend.wishlist_service.dto.request;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Request payload used to add a catalog item to a wishlist.
 */
@Schema(
        name = "AddWishlistItemRequest",
        description = "Payload for adding an item to a user's wishlist."
)
public record AddWishlistItemRequest(

        @NotNull(message = "Catalog ID is required.")
        @Schema(
                description = "The ID of the catalog item to add.",
                example = "550e8400-e29b-41d4-a716-446655440000",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        UUID catalogId

) {}