package com.javy.backend.report_service.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Sales for a single day, week or month.
 */
@Schema(description = "Sales for a single day, week or month")
public record SalesPeriodResponse(

        @Schema(description = "First day of the period (weeks start on Monday)", example = "2026-12-01")
        LocalDate periodStart,

        @Schema(description = "Number of orders", example = "9")
        long orderCount,

        @Schema(description = "Number of copies sold", example = "14")
        long unitsSold,

        @Schema(description = "Sales before tax", example = "612.40")
        BigDecimal grossSales
) {
    /**
     * Creates a period with no sales.
     *
     * @param periodStart the first day of the period
     * @return a period with all values set to 0
     */
    public static SalesPeriodResponse empty(LocalDate periodStart) {
        return new SalesPeriodResponse(periodStart, 0, 0, BigDecimal.ZERO.setScale(2));
    }
}
