package com.javy.backend.order_service.controller;

import com.javy.backend.order_service.dto.request.CheckoutRequest;
import com.javy.backend.order_service.dto.response.CheckoutResponse;
import com.javy.backend.order_service.dto.response.OrderDetailedResponse;
import com.javy.backend.order_service.dto.response.OrderResponse;
import com.javy.backend.order_service.service.OrderService;
import com.javy.backend.shared.dto.ApiResult;
import com.javy.backend.shared.dto.PaginatedResponse;
import com.javy.backend.user_service.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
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
            summary = "Converts the users cart into an order",
            description = "The signed-in users cart is converted into an order. For each of card, shipping, and billing, "
                    + "send either the id of a saved record or new details; if neither is sent, the default saved in the users account is used"
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Order successfully placed"),
            @ApiResponse(responseCode = "400", description = "Cart is empty, an item is unavailable or out of stock, "
                    + "the card or an address is invalid, or no default is saved"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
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
     * Retrieves a paginated list of all orders, newest first. Restricted to administrators.
     *
     * @param pageable the requested page number and size
     * @return a standardized response containing a page of orders
     */
    @Operation(
            summary = "List all orders (admin)",
            description = "Retrieves a paginated list of every order, sorted by order date, newest first. "
                    + "Only page and size are used; any sort parameter is ignored."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Orders successfully retrieved"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required")
    })
    @GetMapping("/admin")
    public ResponseEntity<ApiResult<PaginatedResponse<OrderResponse>>> getAllOrders(
            @ParameterObject @PageableDefault(size = 20) Pageable pageable
    ) {
        Page<OrderResponse> response = orderService.getAllOrders(pageable);
        return ResponseEntity.ok(ApiResult.success(
                "Orders successfully retrieved", PaginatedResponse.from(response)));
    }

    /**
     * Retrieves any order's full details by its id, regardless of who placed it.
     * Restricted to administrators.
     *
     * @param orderId the order identifier
     * @return a standardized response containing the order's details
     */
    @Operation(
            summary = "Retrieve any order by orderId (admin)",
            description = "Retrieves the full details of an order, including its items, payment, and addresses, "
                    + "regardless of which user placed it."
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
     * Retrieves a paginated list of a user's orders, newest first. Restricted to administrators.
     *
     * @param userId the user whose orders to retrieve
     * @param pageable the requested page number and size
     * @return a standardized response containing a page of the user's orders
     */
    @Operation(
            summary = "List a user's orders (admin)",
            description = "Retrieves a paginated list of the given user's orders, sorted by order date, newest first. "
                    + "Only page and size are used; any sort parameter is ignored."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Orders successfully retrieved"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required"),
            @ApiResponse(responseCode = "404", description = "User cannot be found")
    })
    @GetMapping("/admin/user/{userId}")
    public ResponseEntity<ApiResult<PaginatedResponse<OrderResponse>>> getOrdersByUserId(
            @PathVariable UUID userId,
            @ParameterObject @PageableDefault(size = 20) Pageable pageable
    ) {
        Page<OrderResponse> response = orderService.getOrdersByUserId(userId, pageable);
        return ResponseEntity.ok(ApiResult.success(
                "Orders successfully retrieved for user", PaginatedResponse.from(response)));
    }

    /**
     * Retrieves a paginated list of orders containing a catalog listing, newest first.
     * Restricted to administrators.
     *
     * @param catalogId the catalog listing to look for
     * @param pageable the requested page number and size
     * @return a standardized response containing a page of orders
     */
    @Operation(
            summary = "List orders containing a catalog listing (admin)",
            description = "Retrieves a paginated list of orders that include the given catalog listing, sorted by order date, "
                    + "newest first. Only page and size are used; any sort parameter is ignored."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Orders successfully retrieved"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required"),
            @ApiResponse(responseCode = "404", description = "Catalog listing cannot be found")
    })
    @GetMapping("/admin/catalog/{catalogId}")
    public ResponseEntity<ApiResult<PaginatedResponse<OrderResponse>>> getOrdersByCatalogId(
            @PathVariable UUID catalogId,
            @ParameterObject @PageableDefault(size = 20) Pageable pageable
    ) {
        Page<OrderResponse> response = orderService.getOrdersByCatalogId(catalogId, pageable);
        return ResponseEntity.ok(ApiResult.success(
                "Orders successfully retrieved for catalog listing", PaginatedResponse.from(response)));
    }

}