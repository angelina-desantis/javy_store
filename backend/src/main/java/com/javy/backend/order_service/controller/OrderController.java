package com.javy.backend.order_service.controller;

import com.javy.backend.order_service.dto.request.CheckoutRequest;
import com.javy.backend.order_service.dto.response.CheckoutResponse;
import com.javy.backend.order_service.dto.response.OrderDetailedResponse;
import com.javy.backend.order_service.dto.response.OrderResponse;
import com.javy.backend.order_service.service.OrderService;
import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.user_service.dto.request.BillingAddressRequest;
import com.javy.backend.user_service.dto.request.CardRequest;
import com.javy.backend.user_service.dto.request.ShippingAddressRequest;
import com.javy.backend.user_service.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@SecurityRequirement(name = "bearerAuth")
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
            description = "Users cart information is converted into an order. If a request DTO is null, then use default info stored in the users account"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "500", description = "Cart is empty")
    })

    @PostMapping("/checkout")
    public ResponseEntity<ApiResult<CheckoutResponse>> getCheckout(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam (required = true) UUID cartId,
            @Valid @RequestBody (required = false) CheckoutRequest checkoutRequest
            ) {
        UUID userId = userService.getUserId(userDetails.getUsername());
        return ResponseEntity.ok(ApiResult.success("Order successfully placed",
                orderService.getCheckout(userId, cartId, checkoutRequest)));
    }


    @Operation (
            summary = "Retrieve an order by orderId"
    )
    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResult<OrderDetailedResponse>> getOrderById (
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID orderId
    ) {
        UUID userId = userService.getUserId(userDetails.getUsername());
        return ResponseEntity.ok(ApiResult.success(
                "Order successfully retrieved by order Id", orderService.getOrderById(userId, orderId)));
    }







}
