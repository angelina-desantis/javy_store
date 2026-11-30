package com.javy.backend.catalog_service.dto.response;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import com.javy.backend.catalog_service.model.Catalog;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Response containing the complete information about a catalog entry.
 */
@Schema(description = "Administrative representation of a catalog entry.")
public record CatalogResponse(

        UUID catalogId,

        UUID gameId,

        String gameName,

        String imageUrl,

        BigDecimal price,

        Integer quantity,

        boolean isActive,

        Instant createdAt,

        Instant updatedAt

) {

    /**
     * Creates a catalog response from a catalog entity.
     *
     * @param catalog the catalog entity
     * @return the corresponding catalog response
     */
    public static CatalogResponse from(Catalog catalog) {
        return new CatalogResponse(
                catalog.getCatalogId(),
                catalog.getGame().getId(),
                catalog.getGame().getName(),
                catalog.getGame().getImageUrl(),
                catalog.getPrice(),
                catalog.getQuantity(),
                catalog.isActive(),
                catalog.getCreatedAt(),
                catalog.getUpdatedAt()
        );
    }
}