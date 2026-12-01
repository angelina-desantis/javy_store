package com.javy.backend.catalog_service.dto.request;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Request payload used to partially update an existing catalog entry.
 *
 * <p>Only supplied fields are modified. Fields omitted from
 * the request retain their existing values.</p>
 */
@Schema(
        name = "UpdateCatalogRequest",
        description = "Payload for partially updating a catalog entry."
)
public record UpdateCatalogRequest(

        @DecimalMin(
                value = "0.01",
                message = "Product price must be greater than zero."
        )
        @Digits(
                integer = 4,
                fraction = 2,
                message = "Price must have at most 4 integer digits and 2 decimal places."
        )
        @Schema(
                description = "Updated selling price.",
                example = "69.99"
        )
        BigDecimal price,

        @Min(
                value = 0,
                message = "Product quantity cannot be negative."
        )
        @Schema(
                description = "Updated inventory quantity.",
                example = "15"
        )
        Integer quantity,

        @Schema(
                description = "Updated product availability status.",
                example = "true"
        )
        Boolean isActive

) {}