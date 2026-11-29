package com.javy.backend.cart_service.controller;

import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.cart_service.service.CartService;
import com.javy.backend.game_service.model.Game;
import com.javy.backend.shared.dto.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {
    private final CartService service;

    public CartController(CartService cartService) {
        this.service = cartService;
    }

    @Operation(
            summary = "",
            description = ""
    )
    @GetMapping("/add")
    public ResponseEntity<ApiResult<CartResponse>> addGameToCart (
            @RequestParam(required = true) Game game
    ) {
        return ResponseEntity.ok(ApiResult.success("Game successfully added to cart", service.addItem()));
    }
}
