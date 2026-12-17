package com.javy.backend.game_service.repository;

import com.javy.backend.game_service.model.Game;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface GameRepository extends JpaRepository<Game, UUID> {

    Optional<Game> findByIgdbId(Integer igdbId);

    List<Game> findAllByIgdbIdIn(Collection<Integer> igdbIds);

    /**
     * Filters games using optional search criteria.
     *<p>
     * Any criterion passed as null is ignored. Ordering comes from the
     * pageable's sort, so no fixed ORDER BY is applied here.
     *<p>
     * The date parameters are cast in their IS NULL checks because the
     * Postgres driver sends timestamps untyped, and a null untyped
     * parameter fails with "could not determine data type of parameter".
     *
     * @param slug optional slugified name, matched partially against the game's slug
     * @param genre optional genre name
     * @param platform optional platform name
     * @param theme optional theme name
     * @param releasedFrom optional earliest first release date (inclusive)
     * @param releasedUntil optional latest first release date (exclusive)
     * @param minPopularity optional minimum popularity score
     * @param pageable pagination and sorting information
     * @return a page of matching games
     */
    @Query("""
        SELECT g
        FROM Game g
        WHERE (CAST(:slug AS string) IS NULL OR
               g.slug LIKE CONCAT('%', CAST(:slug AS string), '%'))
          AND (CAST(:genre AS string) IS NULL OR EXISTS (
               SELECT 1 FROM g.genres gen
               WHERE gen.name = CAST(:genre AS string)))
          AND (CAST(:platform AS string) IS NULL OR EXISTS (
               SELECT 1 FROM g.platforms p
               WHERE p.name = CAST(:platform AS string)))
          AND (CAST(:theme AS string) IS NULL OR EXISTS (
               SELECT 1 FROM g.themes t
               WHERE t.name = CAST(:theme AS string)))
          AND (CAST(:releasedFrom AS Instant) IS NULL OR g.firstReleaseDate >= :releasedFrom)
          AND (CAST(:releasedUntil AS Instant) IS NULL OR g.firstReleaseDate < :releasedUntil)
          AND (:minPopularity IS NULL OR g.popularityScore >= :minPopularity)
        """)
    Page<Game> filterGames(
            @Param("slug") String slug,
            @Param("genre") String genre,
            @Param("platform") String platform,
            @Param("theme") String theme,
            @Param("releasedFrom") Instant releasedFrom,
            @Param("releasedUntil") Instant releasedUntil,
            @Param("minPopularity") Double minPopularity,
            Pageable pageable
    );

    /**
     * Finds games that do not have a catalog entry yet, optionally matching a name search.
     * Used by admins to choose a game to add to the store.
     *
     * @param slug optional slugified name search term (partial match), or null for all games
     * @param pageable page number, size and sort
     * @return a page of games that are not in the catalog
     */
    @Query("""
        SELECT g
        FROM Game g
        WHERE NOT EXISTS (
               SELECT 1 FROM Catalog c
               WHERE c.game = g)
          AND (CAST(:slug AS string) IS NULL OR
               g.slug LIKE CONCAT('%', CAST(:slug AS string), '%'))
        """)
    Page<Game> findNotInCatalog(
            @Param("slug") String slug,
            Pageable pageable
    );

}
