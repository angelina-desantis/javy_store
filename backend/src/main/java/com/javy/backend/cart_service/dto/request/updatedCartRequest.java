package com.javy.backend.cart_service.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

@Schema (
        name = "updatedCartRequest",
        description = "Data that is needed to update the quantity of an item in a users cart"
)

public record updatedCartRequest (
        @Schema (
                description = "The catalog item's unique identifier we are trying to modify"
        ) @NotNull UUID catalogId,

        @Schema (
                description = "The quantity amount we want to modify the catalog item by"
        ) @NotNull @Min(1) int quantity,

        @Schema (
                description = "Operation to decide if we increase or decrease the quantity",
                example = "CartItemOperation.INCREMENT_QTY"
        ) @NotNull CartItemOperation operation
) {
}
