package com.javy.backend.cart_service.controller;

import com.javy.backend.cart_service.dto.request.CatalogRequest;
import com.javy.backend.cart_service.dto.request.CartOperation;
import com.javy.backend.cart_service.dto.request.UpdateCartRequest;
import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.cart_service.service.CartService;
import com.javy.backend.shared.dto.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@Tag(
        name = "Cart",
        description = "Public endpoints for a user or guest to manage their shopping cart."
)
@RequestMapping("/api/cart")
public class CartController {
    private final CartService service;

    public CartController(CartService cartService) {
        this.service = cartService;
    }

    @Operation (
            summary = "Retrieves carts or create empty carts",
            description = "Retrieves an existing cart assigned to a user or guest. If no cart exists for the user or guest, an empty cart is created"
    )
    @GetMapping
    public ResponseEntity<ApiResult<CartResponse>> getCart (
            @RequestParam (required = false) UUID cartId,
            @RequestParam (required  = false) UUID userId
    ) {
        return ResponseEntity.ok(ApiResult.success("Cart successfully retrieved", service.getCartDTO(userId, cartId)));
    }

    @Operation(
            summary = "Add a catalog item to the users cart"
    )
    @PostMapping("/add")
    public ResponseEntity<ApiResult<CartResponse>> addCatalogToCart (
            @RequestParam(required = false) UUID userId,
            @RequestParam(required = true) UUID cartId,
            @Valid @RequestBody(required = true) CatalogRequest request
    ) {
        CartOperation operation = CartOperation.ADD;
        return ResponseEntity.ok(ApiResult.success("Game successfully added to cart", service.addCatalogToCart(userId, cartId, request, operation)));
    }

    @Operation(
            summary = "Remove item from cart",
            description = "Remove all instances an catalog item from a cart."
    )
    @DeleteMapping("/remove/{catalogId}")
    public ResponseEntity<ApiResult<CartResponse>> removeCatalogItemFromCart (
            @RequestParam(required = true) UUID cartId,
            @PathVariable UUID catalogId
    ) {
        return ResponseEntity.ok(ApiResult.success("Catalog successfully removed from cart", service.removeFromCart(cartId, catalogId)));
    }

    @Operation(
            summary = "Update item quantities from cart",
            description = "User updates the quantity of an item in their cart. Catalog item must exist in their cart already"
    )
    @PostMapping("/update")
    public ResponseEntity<ApiResult<CartResponse>> updateCatalogItemInCart (
            @RequestParam(required = false) UUID userId,
            @RequestParam(required = true) UUID cartId,
            @Valid @RequestBody(required = true) UpdateCartRequest updateCartRequest
    ) {
        return ResponseEntity.ok(ApiResult.success("Catalog item successfully updated", service.updateItemInCart(userId, cartId, updateCartRequest)));
    }

    @Operation(
            summary = "Clear the entire cart"
    )
    @DeleteMapping("/remove")
    public ResponseEntity<ApiResult<CartResponse>> clearCart(
            @RequestParam(required = true) UUID cartId
    ) {
        return ResponseEntity.ok(ApiResult.success("Cart cleared successfully", service.clearCart(cartId)));
    }

}
