package com.javy.backend.report_service.service;

import com.javy.backend.report_service.dto.response.GenreSalesResponse;
import com.javy.backend.report_service.dto.response.ProductSalesResponse;
import com.javy.backend.report_service.dto.request.ProductSortBy;
import com.javy.backend.report_service.dto.request.ReportInterval;
import com.javy.backend.report_service.dto.response.SalesOverTimeResponse;
import com.javy.backend.report_service.dto.response.SalesPeriodResponse;
import com.javy.backend.report_service.dto.response.SalesSummaryResponse;
import com.javy.backend.order_service.model.ShippingStatus;
import com.javy.backend.report_service.repository.ReportRepository;
import com.javy.backend.shared.config.StoreTimeZone;
import com.javy.backend.shared.exceptions.BadRequestException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Builds the admin sales reports.
 * Dates are in the store's time zone and both from and to are included.
 * Sales are before tax and use the prices paid at checkout.
 */
@Service
@Transactional(readOnly = true)
public class ReportService {

    /** Number of days shown when no dates are given. */
    static final int DEFAULT_RANGE_DAYS = 30;

    /** Longest date range allowed (about 2 years). */
    static final int MAX_RANGE_DAYS = 731;

    /** Longest date range allowed when grouping by day. */
    static final int MAX_DAILY_RANGE_DAYS = 366;

    static final int DEFAULT_TOP_PRODUCTS = 10;
    static final int MAX_TOP_PRODUCTS = 50;

    private final ReportRepository reportRepo;
    private final StoreTimeZone storeTimeZone;

    public ReportService(ReportRepository reportRepo, StoreTimeZone storeTimeZone) {
        this.reportRepo = reportRepo;
        this.storeTimeZone = storeTimeZone;
    }

    /**
     * Gets the sales totals for a date range.
     *
     * @param from the start date, or null for the last 30 days
     * @param to the end date, or null for today
     * @return the sales summary
     */
    public SalesSummaryResponse getSummary(LocalDate from, LocalDate to) {
        DateRange range = resolveRange(from, to);

        Object[] totals = reportRepo.summarizeOrders(range.startUtc(), range.endUtc()).getFirst();
        long orderCount = toLong(totals[0]);
        BigDecimal grossSales = toMoney(totals[1]);
        BigDecimal taxCollected = toMoney(totals[2]);
        BigDecimal totalCollected = toMoney(totals[3]);
        long uniqueCustomers = toLong(totals[4]);

        long unitsSold = reportRepo.countUnitsSold(range.startUtc(), range.endUtc());

        Map<ShippingStatus, Long> ordersByStatus = new EnumMap<>(ShippingStatus.class);
        for (ShippingStatus status : ShippingStatus.values()) {
            ordersByStatus.put(status, 0L);
        }
        for (Object[] row : reportRepo.countOrdersByStatus(range.startUtc(), range.endUtc())) {
            ordersByStatus.put(ShippingStatus.valueOf(row[0].toString()), toLong(row[1]));
        }

        BigDecimal averageOrderValue = orderCount == 0
                ? money(BigDecimal.ZERO)
                : grossSales.divide(BigDecimal.valueOf(orderCount), 2, RoundingMode.HALF_UP);

        return new SalesSummaryResponse(
                range.from(),
                range.to(),
                orderCount,
                unitsSold,
                grossSales,
                taxCollected,
                totalCollected,
                averageOrderValue,
                uniqueCustomers,
                ordersByStatus
        );
    }

    /**
     * Gets sales grouped by day, week or month. Periods with no sales are included as 0.
     *
     * @param from the start date, or null for the last 30 days
     * @param to the end date, or null for today
     * @param interval how to group the sales, or null for DAY
     * @return the sales for each period, oldest first
     */
    public SalesOverTimeResponse getSalesOverTime(LocalDate from, LocalDate to, ReportInterval interval) {
        ReportInterval resolvedInterval = interval == null ? ReportInterval.DAY : interval;
        DateRange range = resolveRange(from, to);

        if (resolvedInterval == ReportInterval.DAY && range.days() > MAX_DAILY_RANGE_DAYS) {
            throw new BadRequestException("A daily report can cover at most " + MAX_DAILY_RANGE_DAYS
                    + " days; use interval=WEEK or interval=MONTH for longer ranges");
        }

        Map<LocalDate, SalesPeriodResponse> salesByPeriod = new HashMap<>();
        for (Object[] row : reportRepo.salesByPeriod(
                resolvedInterval.name().toLowerCase(), storeTimeZone.zone().getId(), range.startUtc(), range.endUtc())) {
            LocalDate periodStart = LocalDate.parse(row[0].toString());
            salesByPeriod.put(periodStart, new SalesPeriodResponse(
                    periodStart, toLong(row[1]), toLong(row[2]), toMoney(row[3])));
        }

        List<SalesPeriodResponse> points = new ArrayList<>();
        for (LocalDate periodStart = periodStartOf(range.from(), resolvedInterval);
             !periodStart.isAfter(range.to());
             periodStart = nextPeriod(periodStart, resolvedInterval)) {
            points.add(salesByPeriod.getOrDefault(periodStart, SalesPeriodResponse.empty(periodStart)));
        }

        return new SalesOverTimeResponse(range.from(), range.to(), resolvedInterval, points);
    }

    /**
     * Gets the best-selling catalog listings.
     *
     * @param from the start date, or null for the last 30 days
     * @param to the end date, or null for today
     * @param sortBy REVENUE or UNITS, or null for REVENUE
     * @param limit how many listings to return (1 to 50), or null for 10
     * @return the best-selling listings
     */
    public List<ProductSalesResponse> getTopProducts(LocalDate from, LocalDate to, ProductSortBy sortBy, Integer limit) {
        DateRange range = resolveRange(from, to);
        ProductSortBy resolvedSort = sortBy == null ? ProductSortBy.REVENUE : sortBy;
        int resolvedLimit = limit == null ? DEFAULT_TOP_PRODUCTS : limit;

        if (resolvedLimit < 1 || resolvedLimit > MAX_TOP_PRODUCTS) {
            throw new BadRequestException("limit must be between 1 and " + MAX_TOP_PRODUCTS);
        }

        return reportRepo.topProducts(range.startUtc(), range.endUtc(), resolvedSort.name(), resolvedLimit)
                .stream()
                .map(row -> new ProductSalesResponse(
                        UUID.fromString(row[0].toString()),
                        (String) row[1],
                        (String) row[2],
                        toLong(row[3]),
                        toMoney(row[4]),
                        toLong(row[5])
                ))
                .toList();
    }

    /**
     * Gets sales for each genre. A game with several genres is counted in each of them.
     *
     * @param from the start date, or null for the last 30 days
     * @param to the end date, or null for today
     * @return the sales for each genre, highest first
     */
    public List<GenreSalesResponse> getSalesByGenre(LocalDate from, LocalDate to) {
        DateRange range = resolveRange(from, to);

        return reportRepo.salesByGenre(range.startUtc(), range.endUtc())
                .stream()
                .map(row -> new GenreSalesResponse((String) row[0], toLong(row[1]), toMoney(row[2])))
                .toList();
    }

    /**
     * Fills in missing dates and checks that the range is valid.
     * If to is missing it is today. If from is missing it is 30 days before to.
     */
    DateRange resolveRange(LocalDate from, LocalDate to) {
        LocalDate resolvedTo = to != null ? to : storeTimeZone.today();
        LocalDate resolvedFrom = from != null ? from : resolvedTo.minusDays(DEFAULT_RANGE_DAYS - 1);

        if (resolvedFrom.isAfter(resolvedTo)) {
            throw new BadRequestException("from must be on or before to");
        }

        long days = ChronoUnit.DAYS.between(resolvedFrom, resolvedTo) + 1;
        if (days > MAX_RANGE_DAYS) {
            throw new BadRequestException("A report can cover at most " + MAX_RANGE_DAYS + " days");
        }

        return new DateRange(
                resolvedFrom,
                resolvedTo,
                days,
                toUtc(storeTimeZone.startOf(resolvedFrom)),
                toUtc(storeTimeZone.endOf(resolvedTo))
        );
    }

    private static LocalDate periodStartOf(LocalDate day, ReportInterval interval) {
        return switch (interval) {
            case DAY -> day;
            case WEEK -> day.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            case MONTH -> day.withDayOfMonth(1);
        };
    }

    private static LocalDate nextPeriod(LocalDate periodStart, ReportInterval interval) {
        return switch (interval) {
            case DAY -> periodStart.plusDays(1);
            case WEEK -> periodStart.plusWeeks(1);
            case MONTH -> periodStart.plusMonths(1);
        };
    }

    /** Order dates are stored in UTC, so the query dates need to be too. */
    private static LocalDateTime toUtc(Instant instant) {
        return LocalDateTime.ofInstant(instant, ZoneOffset.UTC);
    }

    private static long toLong(Object value) {
        return value == null ? 0 : ((Number) value).longValue();
    }

    private static BigDecimal toMoney(Object value) {
        return money(value == null ? BigDecimal.ZERO : new BigDecimal(value.toString()));
    }

    private static BigDecimal money(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * A report's date range, with the matching UTC times used in the queries.
     */
    record DateRange(LocalDate from, LocalDate to, long days, LocalDateTime startUtc, LocalDateTime endUtc) {
    }
}
