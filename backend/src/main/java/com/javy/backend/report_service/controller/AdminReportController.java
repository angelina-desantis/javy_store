package com.javy.backend.report_service.controller;

import com.javy.backend.report_service.dto.request.ProductSortBy;
import com.javy.backend.report_service.dto.request.ReportInterval;
import com.javy.backend.report_service.dto.response.GenreSalesResponse;
import com.javy.backend.report_service.dto.response.ProductSalesResponse;
import com.javy.backend.report_service.dto.response.SalesOverTimeResponse;
import com.javy.backend.report_service.dto.response.SalesSummaryResponse;
import com.javy.backend.report_service.service.ReportService;
import com.javy.backend.shared.dto.ApiResult;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

/**
 * Sales reports for admins.
 * If no dates are given, a report covers the last 30 days.
 */
@RestController
@RequestMapping("/api/admin/reports")
@Tag(
        name = "Admin Reports",
        description = "Sales reports for admins. Dates use the format yyyy-MM-dd. "
                + "If no dates are given, a report covers the last 30 days."
)
@SecurityRequirement(name = "bearerAuth")
public class AdminReportController {

    private final ReportService reportService;

    public AdminReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    /**
     * Gets the sales totals for a date range.
     *
     * @param from the start date
     * @param to the end date
     * @return the sales summary
     */
    @GetMapping("/summary")
    @Operation(
            summary = "Sales summary",
            description = "Gets the number of orders, copies sold, sales, tax and orders per shipping status."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Sales summary successfully retrieved"),
            @ApiResponse(responseCode = "400", description = "Invalid date range"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required")
    })
    public ResponseEntity<ApiResult<SalesSummaryResponse>> getSummary(
            @Parameter(description = "Start date", example = "2026-12-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "End date", example = "2026-12-15")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Sales summary successfully retrieved", reportService.getSummary(from, to)));
    }

    /**
     * Gets sales grouped by day, week or month.
     *
     * @param from the start date
     * @param to the end date
     * @param interval how to group the sales
     * @return the sales for each period
     */
    @GetMapping("/sales-over-time")
    @Operation(
            summary = "Sales over time",
            description = "Gets sales grouped by day, week or month. Grouping by day allows up to 366 days."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Sales over time successfully retrieved"),
            @ApiResponse(responseCode = "400", description = "Invalid date range or interval"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required")
    })
    public ResponseEntity<ApiResult<SalesOverTimeResponse>> getSalesOverTime(
            @Parameter(description = "Start date", example = "2026-12-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "End date", example = "2026-12-15")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @Parameter(description = "How to group the sales (DAY by default)")
            @RequestParam(required = false) ReportInterval interval
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Sales over time successfully retrieved", reportService.getSalesOverTime(from, to, interval)));
    }

    /**
     * Gets the best-selling catalog listings.
     *
     * @param from the start date
     * @param to the end date
     * @param sortBy REVENUE or UNITS
     * @param limit how many listings to return
     * @return the best-selling listings
     */
    @GetMapping("/top-products")
    @Operation(
            summary = "Top products",
            description = "Gets the best-selling catalog listings by revenue or by copies sold."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Top products successfully retrieved"),
            @ApiResponse(responseCode = "400", description = "Invalid date range, sortBy or limit"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required")
    })
    public ResponseEntity<ApiResult<List<ProductSalesResponse>>> getTopProducts(
            @Parameter(description = "Start date", example = "2026-12-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "End date", example = "2026-12-15")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @Parameter(description = "REVENUE or UNITS (REVENUE by default)")
            @RequestParam(required = false) ProductSortBy sortBy,
            @Parameter(description = "How many listings to return, 1 to 50 (10 by default)", example = "10")
            @RequestParam(required = false) Integer limit
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Top products successfully retrieved", reportService.getTopProducts(from, to, sortBy, limit)));
    }

    /**
     * Gets sales for each genre.
     *
     * @param from the start date
     * @param to the end date
     * @return the sales for each genre
     */
    @GetMapping("/sales-by-genre")
    @Operation(
            summary = "Sales by genre",
            description = "Gets sales for each genre. A game with several genres is counted in each of them, "
                    + "so the genre totals should not be added together."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Sales by genre successfully retrieved"),
            @ApiResponse(responseCode = "400", description = "Invalid date range"),
            @ApiResponse(responseCode = "401", description = "Authentication required"),
            @ApiResponse(responseCode = "403", description = "Administrative access required")
    })
    public ResponseEntity<ApiResult<List<GenreSalesResponse>>> getSalesByGenre(
            @Parameter(description = "Start date", example = "2026-12-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "End date", example = "2026-12-15")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResult.success(
                "Sales by genre successfully retrieved", reportService.getSalesByGenre(from, to)));
    }
}
