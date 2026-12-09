package com.javy.backend.order_service.controller;


import com.javy.backend.cart_service.dto.response.CartResponse;
import com.javy.backend.order_service.dto.request.CheckoutRequest;
import com.javy.backend.order_service.dto.response.CheckoutResponse;
import com.javy.backend.order_service.dto.response.OrderResponse;
import com.javy.backend.order_service.service.OrderService;
import com.javy.backend.shared.dto.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@Tag(
        name = "Order",
        description = "Private endpoints for a user to checkout a cart and place an order"
)
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService service;

    public OrderController(OrderService service) { this.service = service; }

    @Operation (
            summary = "Retrieves the users order history"
    )
    @GetMapping("/history")
    public ResponseEntity<ApiResult<OrderResponse>> getOrders (
            @RequestParam(required = true) UUID userId
    ) {
        return ResponseEntity.ok(ApiResult.success("Order history successfully retrieved", service.getOrderHistory(userId)));
    }


    @Operation(
            summary = "Retrieves a cart and displays its summary information",
            description = "Displays the users entire cart information. Prompts the user to log in or create an account before checkout"
    )
    @PostMapping("/checkout")
    public ResponseEntity<ApiResult<CheckoutResponse>> getCheckout(
            @RequestParam (required = true) UUID userId,
            @RequestParam (required = true) UUID cartId,
            @Valid @RequestBody (required = true) CheckoutRequest request
    ) {
        return ResponseEntity.ok(ApiResult.success("Checkout page successfully created", service.getCheckout(cartId, userId, request)));
    }


    @Operation (
            summary = "Retrieve an order by orderId"
    )
    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResult<OrderResponse>> getOrderById (
            @RequestParam (required = true) UUID userId,
            @PathVariable UUID orderId
    ) {
        return ResponseEntity.ok(ApiResult.success("Order successfully retrieved by order Id", service.getOrderById(userId, orderId)));
    }




















}
