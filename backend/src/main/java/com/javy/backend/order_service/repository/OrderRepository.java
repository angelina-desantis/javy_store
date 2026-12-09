package com.javy.backend.order_service.repository;

import com.javy.backend.order_service.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {

    Optional<Order> findByUserIdAndOrderId(UUID userId, UUID orderId);
    List<Order> findByUserIdOrderByDateDesc(UUID userId);



}
