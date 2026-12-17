package com.javy.backend.catalog_service.repository;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.javy.backend.catalog_service.model.Catalog;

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
     * Retrieves catalog entries whose associated games have one of the
     * specified IGDB identifiers.
     *
     * @param igdbIds IGDB identifiers to search for
     * @return catalog entries matching the supplied IGDB identifiers
     */
    List<Catalog> findByGame_IgdbIdIn(Collection<Integer> igdbIds);

    /**
     * Filters administrative catalog inventory.
     *<p>
     * Administrators can retrieve both active and inactive products by
     * leaving isActive null, or filter by a specific status.
     *
     * @param gameName optional game name search term
     * @param minPrice optional minimum price
     * @param maxPrice optional maximum price
     * @param minQuantity optional minimum quantity
     * @param maxQuantity optional maximum quantity
     * @param genre optional genre name
     * @param platform optional platform name
     * @param theme optional theme name
     * @param isActive optional product status
     * @param pageable pagination and sorting information
     * @return a page of matching catalog entries
     */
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
          AND (:isActive IS NULL OR c.isActive = :isActive)
        """)
    Page<Catalog> filterInventory(
            @Param("gameName") String gameName,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minQuantity") Integer minQuantity,
            @Param("maxQuantity") Integer maxQuantity,
            @Param("genre") String genre,
            @Param("platform") String platform,
            @Param("theme") String theme,
            @Param("isActive") Boolean isActive,
            Pageable pageable
    );

    /**
     * Filters active catalog products for customer browsing.
     *<p>
     * Inactive products are always excluded.
     *
     * @param gameName optional game name search term
     * @param minPrice optional minimum price
     * @param maxPrice optional maximum price
     * @param minQuantity optional minimum quantity
     * @param maxQuantity optional maximum quantity
     * @param genre optional genre name
     * @param platform optional platform name
     * @param theme optional theme name
     * @param pageable pagination and sorting information
     * @return a page of matching active catalog entries
     */
    @Query("""
        SELECT c
        FROM Catalog c
        JOIN c.game g
        WHERE c.isActive = true
          AND (CAST(:gameName AS string) IS NULL OR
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
        """)
    Page<Catalog> filterActiveCatalog(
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

    /**
     * Finds the genres of catalog products.
     *
     * @param activeOnly true to only include active products
     * @return genre names, alphabetical
     */
    @Query("""
        SELECT DISTINCT gen.name
        FROM Catalog c
        JOIN c.game g
        JOIN g.genres gen
        WHERE (:activeOnly = false OR c.isActive = true)
        ORDER BY gen.name
        """)
    List<String> findGenreNames(@Param("activeOnly") boolean activeOnly);

    /**
     * Finds the platforms of catalog products.
     *
     * @param activeOnly true to only include active products
     * @return platform names, alphabetical
     */
    @Query("""
        SELECT DISTINCT p.name
        FROM Catalog c
        JOIN c.game g
        JOIN g.platforms p
        WHERE (:activeOnly = false OR c.isActive = true)
        ORDER BY p.name
        """)
    List<String> findPlatformNames(@Param("activeOnly") boolean activeOnly);

    /**
     * Finds the themes of catalog products.
     *
     * @param activeOnly true to only include active products
     * @return theme names, alphabetical
     */
    @Query("""
        SELECT DISTINCT t.name
        FROM Catalog c
        JOIN c.game g
        JOIN g.themes t
        WHERE (:activeOnly = false OR c.isActive = true)
        ORDER BY t.name
        """)
    List<String> findThemeNames(@Param("activeOnly") boolean activeOnly);

    /**
     * Finds the lowest price among catalog products.
     *
     * @param activeOnly true to only include active products
     * @return the lowest price, or null if there are no products
     */
    @Query("SELECT MIN(c.price) FROM Catalog c WHERE (:activeOnly = false OR c.isActive = true)")
    BigDecimal findMinPrice(@Param("activeOnly") boolean activeOnly);

    /**
     * Finds the highest price among catalog products.
     *
     * @param activeOnly true to only include active products
     * @return the highest price, or null if there are no products
     */
    @Query("SELECT MAX(c.price) FROM Catalog c WHERE (:activeOnly = false OR c.isActive = true)")
    BigDecimal findMaxPrice(@Param("activeOnly") boolean activeOnly);
}
