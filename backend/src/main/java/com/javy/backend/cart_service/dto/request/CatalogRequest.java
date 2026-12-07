package com.javy.backend.cart_service.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

@Schema(
        name = "AddToCartRequest",
        description = "Data that is added to the users cart"
)

public record CatalogRequest(
        @Schema(
                description = "The catalog id of the catalog listing the user wants to add to cart",
                example = "02021cbc-2db7-4152-88a7-9ae1aa0ef65d"
        ) @NotNull UUID catalogId,

        @Schema (
                description = "The quantity amount of the game to add to cart",
                example = "2"
        ) @Min(1) Integer quantity
){
}
