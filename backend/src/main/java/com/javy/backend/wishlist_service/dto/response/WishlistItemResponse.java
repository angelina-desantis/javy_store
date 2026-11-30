package com.javy.backend.wishlist_service.dto.response;

import java.util.UUID;

import com.javy.backend.catalog_service.dto.response.CatalogSearchResponse;
import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.wishlist_service.model.WishlistItem;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Response containing information about an individual wishlist item.
 */
@Schema(description = "Information about an item saved to a wishlist.")
public record WishlistItemResponse(

        UUID wishlistItemId,

        UUID wishlistId,

        CatalogSearchResponse catalogItem

) {

    /**
     * Creates a wishlist item response from an entity.
     *
     * @param item the wishlist item entity
     * @return the corresponding response DTO
     */
    public static WishlistItemResponse from(WishlistItem item, Catalog catalogItem) {
        return new WishlistItemResponse(
                item.getWishlistItemId(),
                item.getWishlistId(),
                CatalogSearchResponse.from(catalogItem)
        );
    }
}