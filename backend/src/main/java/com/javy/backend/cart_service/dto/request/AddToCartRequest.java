package com.javy.backend.cart_service.dto.request;

import com.javy.backend.cart_service.model.CartCatalog;
import io.swagger.v3.oas.annotations.media.Schema;

import javax.xml.catalog.Catalog;
import java.util.UUID;

@Schema(
        name = "AddToCartRequest",
        description = "Data that is added to the users cart"
)

public record AddToCartRequest (
        @Schema(
                description = "The game id the user wants to add to cart",
                example = "3f2b8c1e-5d4a-4c7e-9a1b-2e6f0d8a7c34"
        ) UUID gameId,

        @Schema (
                description = "The quantity amount of the game to add to cart",
                example = "2"
        ) int quantity
){
}
