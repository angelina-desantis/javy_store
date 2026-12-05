package com.javy.backend.cart_service.controller;

import com.javy.backend.cart_service.dto.request.CatalogRequest;
import com.javy.backend.cart_service.dto.request.CartOperation;
import com.javy.backend.cart_service.dto.request.UpdateCartRequest;
import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.cart_service.service.CartService;
import com.javy.backend.shared.dto.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/cart")
public class CartController {
    private final CartService service;

    public CartController(CartService cartService) {
        this.service = cartService;
    }

    @Operation(
            summary = "Add a catalog item to the users cart"
    )
    @PostMapping("/add")
    public ResponseEntity<ApiResult<CartResponse>> addCatalogToCart (
            @RequestParam(required = true) UUID userId,
            @RequestParam(required = true) UUID cartId,
            @Valid @RequestBody(required = true) CatalogRequest request
    ) {
        CartOperation operation = CartOperation.ADD;
        return ResponseEntity.ok(ApiResult.success("Game successfully added to cart", service.addCatalogToCart(userId, cartId, request, operation)));
    }

    @Operation(
            summary = "Remove item from cart"
    )
    @DeleteMapping("/remove/{catalogId}")
    public ResponseEntity<ApiResult<CartResponse>> removeCatalogItemFromCart (
            @RequestParam(required = true) UUID cartId,
            @PathVariable UUID catalogId
    ) {
        return ResponseEntity.ok(ApiResult.success("Catalog successfully removed from cart", service.removeFromCartDTO(cartId, catalogId)));
    }

    @Operation(
            summary = "Update item from cart",
            description = "User adds or removes a catalog item in their cart"
    )
    @PostMapping("/update")
    public ResponseEntity<ApiResult<CartResponse>> updateCatalogItemInCart (
            @RequestParam(required = true) UUID userId,
            @RequestParam(required = true) UUID cartId,
            @Valid @RequestBody(required = true) UpdateCartRequest updateCartRequest
    ) {
        return ResponseEntity.ok(ApiResult.success("Catalog item successfully updated", service.updateItemCart(userId, cartId, updateCartRequest)));
    }




}
