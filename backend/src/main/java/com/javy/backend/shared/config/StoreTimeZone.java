package com.javy.backend.shared.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

/**
 * The store's time zone, used to decide when a day starts for date filters and reports.
 * It is set with app.reports.timezone and defaults to America/Toronto.
 */
@Component
public class StoreTimeZone {

    private final ZoneId zone;

    public StoreTimeZone(@Value("${app.reports.timezone:America/Toronto}") String timezone) {
        // Throws on startup if the time zone is not valid
        this.zone = ZoneId.of(timezone);
    }

    public ZoneId zone() {
        return zone;
    }

    /** Returns today's date in the store's time zone. */
    public LocalDate today() {
        return LocalDate.now(zone);
    }

    /** Returns the time the given day starts. */
    public Instant startOf(LocalDate day) {
        return day.atStartOfDay(zone).toInstant();
    }

    /** Returns the time the given day ends, which is when the next day starts. */
    public Instant endOf(LocalDate day) {
        return day.plusDays(1).atStartOfDay(zone).toInstant();
    }
}
