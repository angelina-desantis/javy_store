package com.javy.backend.cart_service.controller;

import com.javy.backend.cart_service.dto.request.AddToCartRequest;
import com.javy.backend.cart_service.dto.request.CartItemOperation;
import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.cart_service.model.Cart;
import com.javy.backend.cart_service.service.CartService;
import com.javy.backend.shared.dto.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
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
            @RequestParam(required = true) AddToCartRequest addToCartRequest
    ) {
        return ResponseEntity.ok(ApiResult.success("Game successfully added to cart", service.addCatalogToCart(userId, cartId, addToCartRequest)));
    }

    @Operation(
            summary = "Remove item from cart"
    )
    @GetMapping("/remove")
    public ResponseEntity<ApiResult<CartResponse>> removeCatalogItemFromCart (
            @RequestParam(required = true) UUID cartId,
            @RequestParam(required = true) UUID catalogId
    ) {
        return null;
    }

    @Operation(
            summary = "Update item from cart",
            description = "User adds or removes a catalog item in their cart"
    )
    @PutMapping("/update")
    public ResponseEntity<ApiResult<CartResponse>> updateCatalogItemInCart (
            @RequestParam(required = true) UUID cartId,
            @RequestParam(required = true) UUID catalogId,
            @RequestParam(required = true) int quantity,
            @RequestParam(required = true) CartItemOperation operation
    ) {
        return null;
    }




}
