package com.javy.backend.wishlist_service.dto.response;

import java.time.Instant;
import java.util.UUID;

import com.javy.backend.wishlist_service.model.WishlistItem;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Response containing information about an individual wishlist item.
 */
@Schema(description = "Information about an item saved to a wishlist.")
public record WishlistItemResponse(

        UUID wishlistItemId,

        UUID wishlistId,

        UUID catalogId,

        Instant addedAt

) {

    /**
     * Creates a wishlist item response from an entity.
     *
     * @param item the wishlist item entity
     * @return the corresponding response DTO
     */
    public static WishlistItemResponse from(WishlistItem item) {
        return new WishlistItemResponse(
                item.getWishlistItemId(),
                item.getWishlistId(),
                item.getCatalogId(),
                item.getAddedAt()
        );
    }
}