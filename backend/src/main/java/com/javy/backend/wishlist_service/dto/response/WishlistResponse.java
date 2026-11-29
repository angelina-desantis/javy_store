package com.javy.backend.wishlist_service.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.javy.backend.wishlist_service.model.Wishlist;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Response containing a user's wishlist and its associated items.
 */
@Schema(description = "A user's wishlist and its saved catalog items.")
public record WishlistResponse(

        UUID wishlistId,

        UUID userId,

        Instant createdAt,

        Instant updatedAt,

        List<WishlistItemResponse> items

) {

    /**
     * Creates a wishlist response from a wishlist entity and its items.
     *
     * @param wishlist the wishlist entity
     * @param items the wishlist's associated items
     * @return the corresponding response DTO
     */
    public static WishlistResponse from(
            Wishlist wishlist,
            List<WishlistItemResponse> items
    ) {
        return new WishlistResponse(
                wishlist.getWishlistId(),
                wishlist.getUserId(),
                wishlist.getCreatedAt(),
                wishlist.getUpdatedAt(),
                items
        );
    }
}