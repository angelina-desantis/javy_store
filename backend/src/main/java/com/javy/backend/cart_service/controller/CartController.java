package com.javy.backend.cart_service.controller;

import com.javy.backend.cart_service.dto.request.AddToCartRequest;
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
            summary = "Adds a catalog listing to the users cart",
            description = "Searches the "
    )
    @PostMapping("/add")
    public ResponseEntity<ApiResult<CartResponse>> addCatalogToCart (
            @RequestParam(required = true) UUID userId,
            @RequestParam(required = true) AddToCartRequest addToCartRequest
    ) {
        return ResponseEntity.ok(ApiResult.success("Game successfully added to cart", service.addCatalogToCart(userId, addToCartRequest)));
    }
}
