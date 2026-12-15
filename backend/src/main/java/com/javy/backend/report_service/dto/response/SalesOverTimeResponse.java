package com.javy.backend.report_service.dto.response;

import com.javy.backend.report_service.dto.request.ReportInterval;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;

/**
 * Sales grouped by day, week or month.
 */
@Schema(description = "Sales grouped by day, week or month")
public record SalesOverTimeResponse(

        @Schema(description = "Start date", example = "2026-12-01")
        LocalDate from,

        @Schema(description = "End date", example = "2026-12-15")
        LocalDate to,

        @Schema(description = "How the sales are grouped", example = "DAY")
        ReportInterval interval,

        @Schema(description = "Sales for each period, oldest first")
        List<SalesPeriodResponse> points
) {
}
