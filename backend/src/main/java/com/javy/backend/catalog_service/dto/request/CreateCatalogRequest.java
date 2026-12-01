package com.javy.backend.catalog_service.dto.request;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Request payload used to add an existing game to the catalog.
 */
@Schema(
        name = "CreateCatalogRequest",
        description = "Payload for creating a catalog entry for an existing game."
)
public record CreateCatalogRequest(

        @NotNull(message = "Game ID is required.")
        @Schema(
                description = "UUID of the existing game to add to the catalog.",
                example = "550e8400-e29b-41d4-a716-446655440000",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        UUID gameId,

        @NotNull(message = "Product price is required.")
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
                description = "Selling price of the product.",
                example = "79.99",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        BigDecimal price,

        @NotNull(message = "Product quantity is required.")
        @Min(
                value = 0,
                message = "Product quantity cannot be negative."
        )
        @Schema(
                description = "Initial inventory quantity.",
                example = "25",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        Integer quantity,

        @Schema(
                description = "Whether the product should immediately be available for purchase.",
                example = "true",
                defaultValue = "false"
        )
        Boolean isActive

) {}