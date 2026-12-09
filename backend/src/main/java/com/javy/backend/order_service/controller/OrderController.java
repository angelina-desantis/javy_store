package com.javy.backend.order_service.controller;

import com.javy.backend.order_service.dto.request.CheckoutRequest;
import com.javy.backend.order_service.dto.response.CheckoutResponse;
import com.javy.backend.order_service.dto.response.OrderResponse;
import com.javy.backend.order_service.service.OrderService;
import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.user_service.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@Tag(
        name = "Order",
        description = "Private endpoints for a user to checkout a cart and place an order"
)
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;
    private final UserService userService;

    public OrderController(OrderService orderService, UserService userService) {
        this.orderService = orderService;
        this.userService = userService;
    }

    @Operation (
            summary = "Retrieves the users order history"
    )
    @GetMapping("/history")
    public ResponseEntity<ApiResult<List<OrderResponse>>> getOrders (
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        UUID userId = userService.getUserId(userDetails.getUsername());
        return ResponseEntity.ok(ApiResult.success("Order history successfully retrieved", orderService.getOrderHistory(userId)));
    }


    @Operation(
            summary = "Converts a cart into an order",
            description = "Displays the users entire cart information. Users cart information is converted into an order"
    )
    @PostMapping("/checkout")
    public ResponseEntity<ApiResult<CheckoutResponse>> getCheckout(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam (required = true) UUID cartId,
            @Valid @RequestBody (required = true) CheckoutRequest request
    ) {
        UUID userId = userService.getUserId(userDetails.getUsername());
        return ResponseEntity.ok(ApiResult.success("Checkout page successfully created", orderService.getCheckout(userId, cartId, request)));
    }


    @Operation (
            summary = "Retrieve an order by orderId"
    )
    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResult<OrderResponse>> getOrderById (
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID orderId
    ) {
        UUID userId = userService.getUserId(userDetails.getUsername());
        return ResponseEntity.ok(ApiResult.success("Order successfully retrieved by order Id", orderService.getOrderById(userId, orderId)));
    }







}
