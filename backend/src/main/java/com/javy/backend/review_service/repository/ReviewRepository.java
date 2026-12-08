package com.javy.backend.review_service.repository;

import com.javy.backend.review_service.model.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface ReviewRepository extends JpaRepository<Review, UUID> {

    Page<Review> findByUserId(UUID userId, Pageable pageable);

    Page<Review> findByCatalogId(UUID catalogId, Pageable pageable);

    Optional<Review> findByReviewIdAndUserId(UUID reviewId, UUID userId);

    boolean existsByUserIdAndCatalogId(UUID userId, UUID catalogId);

    @Query("""
            SELECT COALESCE(AVG(r.rating), 0.0)
            FROM Review r
            WHERE r.catalogId = :catalogId
            """)
    Double findAverageRatingByCatalogId(@Param("catalogId") UUID catalogId);
}
