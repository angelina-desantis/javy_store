package com.javy.backend.report_service.repository;

import com.javy.backend.order_service.model.Order;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Queries for the admin sales reports.
 * Order dates are stored in UTC, so start and end are UTC times (start included, end excluded).
 */
public interface ReportRepository extends Repository<Order, UUID> {

    /**
     * Returns one row: order count, subtotal, tax, total, and number of customers.
     */
    @Query(value = """
            SELECT COUNT(*),
                   COALESCE(SUM(o.subtotal), 0),
                   COALESCE(SUM(o.total - o.subtotal), 0),
                   COALESCE(SUM(o.total), 0),
                   COUNT(DISTINCT o.user_id)
            FROM "order" o
            WHERE o.date >= :start AND o.date < :end
            """, nativeQuery = true)
    List<Object[]> summarizeOrders(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    /**
     * Returns the number of copies sold.
     */
    @Query(value = """
            SELECT COALESCE(SUM(oi.quantity), 0)
            FROM order_items oi
            JOIN "order" o ON o.order_id = oi.order_id
            WHERE o.date >= :start AND o.date < :end
            """, nativeQuery = true)
    long countUnitsSold(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    /**
     * Returns rows of: shipping status, order count.
     */
    @Query(value = """
            SELECT o.shipping_status, COUNT(*)
            FROM "order" o
            WHERE o.date >= :start AND o.date < :end
            GROUP BY o.shipping_status
            """, nativeQuery = true)
    List<Object[]> countOrdersByStatus(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    /**
     * Returns rows of: period start (yyyy-MM-dd), order count, copies sold, sales.
     * Periods with no orders are not returned.
     *
     * @param unit day, week or month
     * @param zone the time zone used to decide which day an order falls on
     */
    @Query(value = """
            SELECT TO_CHAR(DATE_TRUNC(:unit, (o.date AT TIME ZONE 'UTC') AT TIME ZONE :zone), 'YYYY-MM-DD') AS period,
                   COUNT(DISTINCT o.order_id),
                   COALESCE(SUM(oi.quantity), 0),
                   COALESCE(SUM(oi.unit_price * oi.quantity), 0)
            FROM "order" o
            LEFT JOIN order_items oi ON oi.order_id = o.order_id
            WHERE o.date >= :start AND o.date < :end
            GROUP BY period
            ORDER BY period
            """, nativeQuery = true)
    List<Object[]> salesByPeriod(
            @Param("unit") String unit,
            @Param("zone") String zone,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    /**
     * Returns rows of: catalog id, game name, image url, copies sold, sales, order count.
     *
     * @param sortBy REVENUE or UNITS
     * @param limit the maximum number of rows
     */
    @Query(value = """
            SELECT oi.catalog_id,
                   g.name,
                   g.image_url,
                   SUM(oi.quantity) AS units,
                   SUM(oi.unit_price * oi.quantity) AS revenue,
                   COUNT(DISTINCT oi.order_id)
            FROM order_items oi
            JOIN "order" o ON o.order_id = oi.order_id
            JOIN catalog c ON c.catalog_id = oi.catalog_id
            JOIN game g ON g.id = c.game_id
            WHERE o.date >= :start AND o.date < :end
            GROUP BY oi.catalog_id, g.name, g.image_url
            ORDER BY CASE WHEN :sortBy = 'UNITS' THEN SUM(oi.quantity) ELSE 0 END DESC,
                     revenue DESC,
                     units DESC,
                     oi.catalog_id
            LIMIT :limit
            """, nativeQuery = true)
    List<Object[]> topProducts(
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            @Param("sortBy") String sortBy,
            @Param("limit") int limit
    );

    /**
     * Returns rows of: genre name, copies sold, sales.
     * Games with no genre are not counted.
     */
    @Query(value = """
            SELECT ge.name,
                   SUM(oi.quantity),
                   SUM(oi.unit_price * oi.quantity) AS revenue
            FROM order_items oi
            JOIN "order" o ON o.order_id = oi.order_id
            JOIN catalog c ON c.catalog_id = oi.catalog_id
            JOIN genre_game gg ON gg.game_id = c.game_id
            JOIN genre ge ON ge.id = gg.genre_id
            WHERE o.date >= :start AND o.date < :end
            GROUP BY ge.name
            ORDER BY revenue DESC, ge.name
            """, nativeQuery = true)
    List<Object[]> salesByGenre(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
