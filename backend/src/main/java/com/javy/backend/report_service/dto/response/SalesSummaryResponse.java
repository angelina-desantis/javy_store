package com.javy.backend.report_service.dto.response;

import com.javy.backend.order_service.model.ShippingStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

/**
 * Sales totals for a date range.
 */
@Schema(description = "Sales totals for a date range")
public record SalesSummaryResponse(

        @Schema(description = "Start date", example = "2026-12-01")
        LocalDate from,

        @Schema(description = "End date", example = "2026-12-15")
        LocalDate to,

        @Schema(description = "Number of orders", example = "128")
        long orderCount,

        @Schema(description = "Number of copies sold", example = "211")
        long unitsSold,

        @Schema(description = "Sales before tax", example = "8432.50")
        BigDecimal grossSales,

        @Schema(description = "Tax collected", example = "1096.23")
        BigDecimal taxCollected,

        @Schema(description = "Sales after tax", example = "9528.73")
        BigDecimal totalCollected,

        @Schema(description = "Average order value before tax", example = "65.88")
        BigDecimal averageOrderValue,

        @Schema(description = "Number of customers who ordered", example = "97")
        long uniqueCustomers,

        @Schema(description = "Number of orders per shipping status")
        Map<ShippingStatus, Long> ordersByStatus
) {
}
