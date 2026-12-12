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
                description = "The catalog id of the catalog listing the user wants to add or subtract from their cart",
                example = "f4cb5e62-2364-427f-8f7f-37daba00fcd7"
        ) @NotNull UUID catalogId,

        @Schema (
                description = "The quantity amount of the operation",
                example = "2"
        ) @Min(1) Integer quantity
){
}
