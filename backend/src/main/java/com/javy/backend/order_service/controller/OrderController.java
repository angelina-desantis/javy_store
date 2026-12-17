package com.javy.backend.order_service.controller;

import com.javy.backend.order_service.dto.request.CheckoutRequest;
import com.javy.backend.order_service.dto.request.UpdateOrderStatusRequest;
import com.javy.backend.order_service.dto.response.CheckoutResponse;
import com.javy.backend.order_service.dto.response.OrderDetailedResponse;
import com.javy.backend.order_service.dto.response.OrderResponse;
import com.javy.backend.order_service.service.OrderService;
import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.shared.dto.PaginatedResponse;
import com.javy.backend.user_service.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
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
            summary = "Converts the users cart into an order",
            description = "The signed-in users cart is converted into an order. For each of card, shipping, and billing, "
                    + "send either the id of a saved record or new details; if neither is sent, the default saved in the users account is used"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Order successfully placed"),
            @ApiResponse(responseCode = "400", description = "Cart is empty, an item is unavailable or out of stock, "
                    + "the card or an address is invalid, or no default is saved"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "402", description = "Credit Card Authorization Failed. Card numbers ending in 0000 are declined"),
            @ApiResponse(responseCode = "404", description = "A selected card or address cannot be found")
    })

    @PostMapping("/checkout")
    public ResponseEntity<ApiResult<CheckoutResponse>> getCheckout(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody (required = false) CheckoutRequest checkoutRequest
            ) {
        UUID userId = userService.getUserId(userDetails.getUsername());
        return ResponseEntity.ok(ApiResult.success("Order successfully placed",
                orderService.getCheckout(userId, checkoutRequest)));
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

    /**
     * Gets all orders, newest first. Admin only.
     *
     * @param from the start date
     * @param to the end date
     * @param pageable the page number and size
     * @return a page of orders
     */
    @Operation(
            summary = "List all orders (admin)",
            description = "Gets all orders, newest first. Can be filtered by date with from and to."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Orders successfully retrieved"),
            @ApiResponse(responseCode = "400", description = "Invalid date range"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required")
    })
    @GetMapping("/admin")
    public ResponseEntity<ApiResult<PaginatedResponse<OrderResponse>>> getAllOrders(
            @Parameter(description = "Start date", example = "2026-12-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "End date", example = "2026-12-15")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @ParameterObject @PageableDefault(size = 20) Pageable pageable
    ) {
        Page<OrderResponse> response = orderService.getAllOrders(from, to, pageable);
        return ResponseEntity.ok(ApiResult.success(
                "Orders successfully retrieved", PaginatedResponse.from(response)));
    }

    /**
     * Gets any order by its id, no matter which user placed it. Admin only.
     *
     * @param orderId the order's id
     * @return the order's details
     */
    @Operation(
            summary = "Retrieve any order by orderId (admin)",
            description = "Gets an order's details, including its items, payment and addresses."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Order successfully retrieved"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required"),
            @ApiResponse(responseCode = "404", description = "Order cannot be found")
    })
    @GetMapping("/admin/{orderId}")
    public ResponseEntity<ApiResult<OrderDetailedResponse>> getOrderByIdForAdmin(
            @PathVariable UUID orderId
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Order successfully retrieved by order Id", orderService.getOrderByIdForAdmin(orderId)));
    }

    /**
     * Changes an order's shipping status. Admin only.
     *
     * @param orderId the order's id
     * @param request the new shipping status
     * @return the order's details with the new status
     */
    @Operation(
            summary = "Update an order's shipping status (admin)",
            description = "Sets an order's shipping status to ORDER_PLACED, IN_TRANSIT or DELIVERED."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Order status successfully updated"),
            @ApiResponse(responseCode = "400", description = "Missing or invalid shipping status"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required"),
            @ApiResponse(responseCode = "404", description = "Order cannot be found")
    })
    @PatchMapping("/admin/{orderId}/status")
    public ResponseEntity<ApiResult<OrderDetailedResponse>> updateOrderStatus(
            @PathVariable UUID orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Order status successfully updated", orderService.updateShippingStatus(orderId, request.shippingStatus())));
    }

    /**
     * Gets a user's orders, newest first. Admin only.
     *
     * @param userId the user's id
     * @param from the start date
     * @param to the end date
     * @param pageable the page number and size
     * @return a page of the user's orders
     */
    @Operation(
            summary = "List a user's orders (admin)",
            description = "Gets a user's orders, newest first. Can be filtered by date with from and to."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Orders successfully retrieved"),
            @ApiResponse(responseCode = "400", description = "Invalid date range"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required"),
            @ApiResponse(responseCode = "404", description = "User cannot be found")
    })
    @GetMapping("/admin/user/{userId}")
    public ResponseEntity<ApiResult<PaginatedResponse<OrderResponse>>> getOrdersByUserId(
            @PathVariable UUID userId,
            @Parameter(description = "Start date", example = "2026-12-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "End date", example = "2026-12-15")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @ParameterObject @PageableDefault(size = 20) Pageable pageable
    ) {
        Page<OrderResponse> response = orderService.getOrdersByUserId(userId, from, to, pageable);
        return ResponseEntity.ok(ApiResult.success(
                "Orders successfully retrieved for user", PaginatedResponse.from(response)));
    }

    /**
     * Gets the orders that include a catalog listing, newest first. Admin only.
     *
     * @param catalogId the catalog listing's id
     * @param from the start date
     * @param to the end date
     * @param pageable the page number and size
     * @return a page of orders
     */
    @Operation(
            summary = "List orders containing a catalog listing (admin)",
            description = "Gets the orders that include a catalog listing, newest first. Can be filtered by date with from and to."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Orders successfully retrieved"),
            @ApiResponse(responseCode = "400", description = "Invalid date range"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required"),
            @ApiResponse(responseCode = "404", description = "Catalog listing cannot be found")
    })
    @GetMapping("/admin/catalog/{catalogId}")
    public ResponseEntity<ApiResult<PaginatedResponse<OrderResponse>>> getOrdersByCatalogId(
            @PathVariable UUID catalogId,
            @Parameter(description = "Start date", example = "2026-12-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "End date", example = "2026-12-15")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @ParameterObject @PageableDefault(size = 20) Pageable pageable
    ) {
        Page<OrderResponse> response = orderService.getOrdersByCatalogId(catalogId, from, to, pageable);
        return ResponseEntity.ok(ApiResult.success(
                "Orders successfully retrieved for catalog listing", PaginatedResponse.from(response)));
    }

}