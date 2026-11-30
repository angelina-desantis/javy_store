package com.javy.backend.catalog_service.repository;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.javy.backend.catalog_service.model.Catalog;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Provides database operations for catalog entries and inventory management.
 */
public interface CatalogRepository extends JpaRepository<Catalog, UUID> {

    /**
     * Checks whether a game already has a catalog entry.
     *
     * @param gameId the game UUID
     * @return true if a catalog entry exists for the game
     */
    boolean existsByGame_Id(UUID gameId);

    /**
     * Retrieves a catalog entry associated with a game.
     *
     * @param gameId the game UUID
     * @return an optional containing the catalog entry, if found
     */
    Optional<Catalog> findByGame_Id(UUID gameId);

    /**
     * Retrieves catalog entries whose associated games have one of the
     * specified IGDB identifiers.
     *
     * @param igdbIds IGDB identifiers to search for
     * @return catalog entries matching the supplied IGDB identifiers
     */
    List<Catalog> findByGame_IgdbIdIn(Collection<Integer> igdbIds);

    /**
     * Searches catalog entries by game name for administrative inventory management.
     *
     * @param gameName the game name to search for
     * @param pageable pagination and sorting information
     * @return a page of matching catalog entries
     */
    Page<Catalog> findByGame_NameContainingIgnoreCase(
            String gameName,
            Pageable pageable
    );

    /**
     * Retrieves active catalog entries with available stock whose game name
     * contains the supplied search term.
     *
     * @param quantity minimum quantity that must be exceeded
     * @param gameName the game name to search for
     * @param pageable pagination and sorting information
     * @return a page of matching available catalog entries
     */
    Page<Catalog> findByIsActiveTrueAndQuantityGreaterThanAndGame_NameContainingIgnoreCase(
            Integer quantity,
            String gameName,
            Pageable pageable
    );

    /**
     * Retrieves all active catalog entries that have available stock.
     *
     * @param quantity minimum quantity that must be exceeded
     * @param pageable pagination and sorting information
     * @return a page of available catalog entries
     */
    Page<Catalog> findByIsActiveTrueAndQuantityGreaterThan(
            Integer quantity,
            Pageable pageable
    );

    /**
     * Retrieves catalog entries whose inventory quantity is at or below
     * the specified low-stock threshold.
     *
     * @param threshold the maximum quantity to include
     * @param pageable pagination and sorting information
     * @return a page of low-stock catalog entries
     */
    Page<Catalog> findByQuantityLessThanEqual(
            Integer threshold,
            Pageable pageable
    );

    /**
     * Retrieves a catalog entry by its ID only if it is active and has stock.
     *
     * @param catalogId the catalog entry UUID
     * @return an optional containing the available catalog entry, if found
     */
    Optional<Catalog> findByCatalogIdAndIsActiveTrueAndQuantityGreaterThan(
            UUID catalogId,
            Integer quantity
    );


    @Query("""
    SELECT c
    FROM Catalog c
    JOIN c.game g
    WHERE (CAST(:gameName AS string) IS NULL OR
           LOWER(g.name) LIKE CONCAT('%', LOWER(CAST(:gameName AS string)), '%'))
      AND (:minPrice IS NULL OR c.price >= :minPrice)
      AND (:maxPrice IS NULL OR c.price <= :maxPrice)
      AND (:minQuantity IS NULL OR c.quantity >= :minQuantity)
      AND (:maxQuantity IS NULL OR c.quantity <= :maxQuantity)
      AND (CAST(:genre AS string) IS NULL OR EXISTS (
           SELECT 1 FROM g.genres gen
           WHERE gen.name = CAST(:genre AS string)))
      AND (CAST(:platform AS string) IS NULL OR EXISTS (
           SELECT 1 FROM g.platforms p
           WHERE p.name = CAST(:platform AS string)))
      AND (CAST(:theme AS string) IS NULL OR EXISTS (
           SELECT 1 FROM g.themes t
           WHERE t.name = CAST(:theme AS string)))
    ORDER BY g.name
    """)
    Page<Catalog> filterCatalog(
            @Param("gameName") String gameName,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minQuantity") Integer minQuantity,
            @Param("maxQuantity") Integer maxQuantity,
            @Param("genre") String genre,
            @Param("platform") String platform,
            @Param("theme") String theme,
            Pageable pageable
    );

}