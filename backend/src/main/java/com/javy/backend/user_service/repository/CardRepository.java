package com.javy.backend.user_service.repository;

import com.javy.backend.user_service.model.Card;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CardRepository extends JpaRepository<Card, UUID> {

    Optional<List<Card>> findAllByUserId(UUID userId);

    Long countByUserId(UUID userId);

    boolean existsByUserIdAndCardNo(UUID userId, String cardNo);

    Optional<Card> findByUserIdAndCardNo(UUID userId, String cardNo);

    Optional<Card> findByCardIdAndUserId(UUID cardId, UUID userId);

    List<Card> findAllByUserIdAndIsDefaultTrue(UUID userId);

    Optional<Card> findFirstByUserIdOrderByCreatedAtDesc(UUID userId);
}