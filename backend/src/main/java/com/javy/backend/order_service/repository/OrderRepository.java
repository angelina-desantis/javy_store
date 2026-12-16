package com.javy.backend.order_service.repository;

import com.javy.backend.order_service.model.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {

    Optional<Order> findByUserIdAndOrderId(UUID userId, UUID orderId);
    List<Order> findByUserIdOrderByDateDesc(UUID userId);

    /**
     * Finds orders placed between start and end.
     *
     * @param start the start time (included)
     * @param end the end time (not included)
     * @param pageable the page number, size and sort
     * @return a page of orders
     */
    @EntityGraph(attributePaths = "user")
    Page<Order> findByDateGreaterThanEqualAndDateLessThan(Instant start, Instant end, Pageable pageable);

    /**
     * Finds a user's orders placed between start and end.
     *
     * @param userId the user's id
     * @param start the start time (included)
     * @param end the end time (not included)
     * @param pageable the page number, size and sort
     * @return a page of the user's orders
     */
    @EntityGraph(attributePaths = "user")
    Page<Order> findByUserIdAndDateGreaterThanEqualAndDateLessThan(
            UUID userId, Instant start, Instant end, Pageable pageable);

    /**
     * Finds orders that include a catalog listing, placed between start and end.
     *
     * @param catalogId the catalog listing's id
     * @param start the start time (included)
     * @param end the end time (not included)
     * @param pageable the page number, size and sort
     * @return a page of orders
     */
    @EntityGraph(attributePaths = "user")
    @Query("""
            SELECT o FROM Order o
            WHERE o.date >= :start AND o.date < :end
            AND EXISTS (
                SELECT 1 FROM OrderItem oi
                WHERE oi.order = o AND oi.id.catalogId = :catalogId
            )
            """)
    Page<Order> findByCatalogId(
            @Param("catalogId") UUID catalogId,
            @Param("start") Instant start,
            @Param("end") Instant end,
            Pageable pageable
    );



}
