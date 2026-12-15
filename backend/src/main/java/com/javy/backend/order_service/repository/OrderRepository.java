package com.javy.backend.order_service.repository;

import com.javy.backend.order_service.model.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {

    Optional<Order> findByUserIdAndOrderId(UUID userId, UUID orderId);
    List<Order> findByUserIdOrderByDateDesc(UUID userId);

    /**
     * Finds a page of orders placed by the given user.
     *
     * @param userId the user's identifier
     * @param pageable pagination and sorting information
     * @return a page of the user's orders
     */
    Page<Order> findByUserId(UUID userId, Pageable pageable);

    /**
     * Finds a page of orders that contain the given catalog listing.
     *
     * @param catalogId the catalog listing's identifier
     * @param pageable pagination and sorting information
     * @return a page of orders containing the catalog listing
     */
    @Query("""
            SELECT o FROM Order o
            WHERE EXISTS (
                SELECT 1 FROM OrderItem oi
                WHERE oi.order = o AND oi.id.catalogId = :catalogId
            )
            """)
    Page<Order> findByCatalogId(@Param("catalogId") UUID catalogId, Pageable pageable);



}
