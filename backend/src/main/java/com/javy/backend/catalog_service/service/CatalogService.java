package com.javy.backend.catalog_service.service;

import com.javy.backend.catalog_service.dto.request.CreateCatalogRequest;
import com.javy.backend.catalog_service.dto.request.UpdateCatalogRequest;
import com.javy.backend.catalog_service.dto.response.CatalogDetailResponse;
import com.javy.backend.catalog_service.dto.response.CatalogFilterOptionsResponse;
import com.javy.backend.catalog_service.dto.response.CatalogResponse;
import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.catalog_service.repository.CatalogRepository;
import com.javy.backend.game_service.model.Game;
import com.javy.backend.game_service.repository.GameRepository;
import com.javy.backend.game_service.scripts.client.IGDBClient;
import com.javy.backend.game_service.scripts.dto.IGDBGameDetailResponse;
import com.javy.backend.game_service.scripts.dto.IGDBSimilarGameResponse;
import com.javy.backend.review_service.service.ReviewService;
import com.javy.backend.shared.exceptions.ConflictException;
import com.javy.backend.shared.exceptions.NotFoundException;

import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Provides business logic for managing catalog inventory and retrieving
 * products for customers.
 */
@Service
@Transactional
public class CatalogService {

    private final CatalogRepository catalogRepository;
    private final GameRepository gameRepository;
    private final ReviewService reviewService;
    private final IGDBClient igdbClient;

    /**
     * Creates a CatalogService with its required dependencies.
     *
     * @param catalogRepository repository for catalog operations
     * @param gameRepository repository for game operations
     * @param reviewService service for retrieving catalog ratings
     * @param igdbClient client for retrieving supplementary IGDB metadata
     */
    public CatalogService(
            CatalogRepository catalogRepository,
            GameRepository gameRepository,
            @Lazy ReviewService reviewService,
            IGDBClient igdbClient
    ) {
        this.catalogRepository = catalogRepository;
        this.gameRepository = gameRepository;
        this.reviewService = reviewService;
        this.igdbClient = igdbClient;
    }

    /**
     * Creates a catalog entry for an existing game.
     *
     * @param request information required to create the catalog entry
     * @return the newly created catalog entry
     * @throws NotFoundException if the specified game does not exist
     * @throws ConflictException if the game already has a catalog entry
     */
    public CatalogResponse createProduct(CreateCatalogRequest request) {
        Game game = gameRepository.findById(request.gameId())
                .orElseThrow(() -> new NotFoundException("Game not found."));

        if (catalogRepository.existsByGame_Id(request.gameId())) {
            throw new ConflictException(
                    "This game already exists in the catalog."
            );
        }

        Catalog catalog = new Catalog();
        catalog.setGame(game);
        catalog.setPrice(request.price());
        catalog.setQuantity(request.quantity());
        catalog.setActive(request.isActive() != null && request.isActive());

        Catalog savedCatalog = catalogRepository.save(catalog);

        return toCatalogResponse(savedCatalog);
    }

    /**
     * Filters catalog inventory for administrators.
     * Any filter with a null value is ignored.
     *
     * Administrators can retrieve both active and inactive products
     * unless a specific active status is supplied.
     *
     * @param gameName game name search term
     * @param minPrice minimum product price
     * @param maxPrice maximum product price
     * @param minQuantity minimum inventory quantity
     * @param maxQuantity maximum inventory quantity
     * @param genre genre name
     * @param platform platform name
     * @param theme theme name
     * @param isActive optional product status
     * @param pageable pagination and sorting information
     * @return a page of matching catalog inventory entries
     */
    @Transactional(readOnly = true)
    public Page<CatalogResponse> filterInventory(
            String gameName,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer minQuantity,
            Integer maxQuantity,
            String genre,
            String platform,
            String theme,
            Boolean isActive,
            Pageable pageable
    ) {
        return catalogRepository.filterInventory(
                gameName,
                minPrice,
                maxPrice,
                minQuantity,
                maxQuantity,
                genre,
                platform,
                theme,
                isActive,
                pageable
        ).map(this::toCatalogResponse);
    }

    /**
     * Retrieves a catalog entry by its identifier.
     *
     * @param catalogId identifier of the catalog entry
     * @return the requested catalog entry
     * @throws NotFoundException if the catalog entry does not exist
     */
    @Transactional(readOnly = true)
    public CatalogResponse getProduct(UUID catalogId) {
        return toCatalogResponse(getCatalog(catalogId));
    }

    /**
     * Updates the price, quantity, and/or active status of a catalog entry.
     * Fields omitted from the request remain unchanged.
     *
     * @param catalogId identifier of the catalog entry to update
     * @param request fields to update
     * @return the updated catalog entry
     * @throws NotFoundException if the catalog entry does not exist
     */
    public CatalogResponse updateProduct(UUID catalogId, UpdateCatalogRequest request) {
        Catalog catalog = getCatalog(catalogId);

        if (request.price() != null) {
            catalog.setPrice(request.price());
        }

        if (request.quantity() != null) {
            catalog.setQuantity(request.quantity());
        }

        if (request.isActive() != null) {
            catalog.setActive(request.isActive());
        }

        Catalog updatedCatalog = catalogRepository.save(catalog);

        return toCatalogResponse(updatedCatalog);
    }

    /**
     * Deletes a catalog entry without deleting its associated game.
     *
     * @param catalogId identifier of the catalog entry to delete
     * @throws NotFoundException if the catalog entry does not exist
     * @throws ConflictException if the catalog entry appears in any order
     */
    public void deleteProduct(UUID catalogId) {
        Catalog catalog = getCatalog(catalogId);

        // Order history references purchased catalog entries, so they must be deactivated instead.
        if (!catalog.getOrderItems().isEmpty()) {
            throw new ConflictException(
                    "This product has been purchased and cannot be deleted. Deactivate it instead."
            );
        }

        catalogRepository.delete(catalog);
    }

    /**
     * Filters active catalog products for customer browsing.
     * Inactive products are always excluded.
     * Any filter with a null value is ignored.
     *
     * @param gameName game name search term
     * @param minPrice minimum product price
     * @param maxPrice maximum product price
     * @param minQuantity minimum inventory quantity
     * @param maxQuantity maximum inventory quantity
     * @param genre genre name
     * @param platform platform name
     * @param theme theme name
     * @param pageable pagination and sorting information
     * @return a page of matching active catalog products
     */
    @Transactional(readOnly = true)
    public Page<CatalogResponse> filterCatalog(
            String gameName,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer minQuantity,
            Integer maxQuantity,
            String genre,
            String platform,
            String theme,
            Pageable pageable
    ) {
        return catalogRepository.filterActiveCatalog(
                gameName,
                minPrice,
                maxPrice,
                minQuantity,
                maxQuantity,
                genre,
                platform,
                theme,
                pageable
        ).map(this::toCatalogResponse);
    }

    /**
     * Retrieves a detailed catalog product by its identifier, including
     * supplementary screenshots and similar-game metadata from IGDB.
     *
     * Similar games are only included if their associated games have
     * catalog entries.
     *
     * @param catalogId identifier of the catalog entry
     * @return the catalog product with supplementary IGDB metadata
     * @throws NotFoundException if the catalog entry does not exist
     */
    @Transactional(readOnly = true)
    public CatalogDetailResponse getCatalogProduct(UUID catalogId) {
        Catalog catalog = getCatalog(catalogId);

        Double averageRating = reviewService.getCatalogRating(catalogId);

        Integer igdbId = catalog.getGame().getIgdbId();

        if (igdbId == null) {
            return CatalogDetailResponse.from(catalog, averageRating);
        }
        
        // List<IGDBGameDetailResponse> details = igdbClient.fetchGameDetails(igdbId);
        // There is a bug in frontend that causes the entire page to crash if the IGDB API fails. 
        // So I commented the oringal line and added a try-catch block to handle the exception gracefully.
        List<IGDBGameDetailResponse> details;
        try {
            details = igdbClient.fetchGameDetails(igdbId);
        } catch (org.springframework.web.client.RestClientException e) {
            return CatalogDetailResponse.from(catalog, averageRating);
        }

        if (details == null || details.isEmpty()) {
            return CatalogDetailResponse.from(catalog, averageRating);
        }

        IGDBGameDetailResponse gameDetails = details.get(0);

        // Normalize screenshot URLs to HTTPS.
        List<String> screenshots = gameDetails.screenshots() == null
                ? List.of()
                : gameDetails.screenshots().stream()
                .map(screenshot -> normalizeHttpsUrl(screenshot.url()))
                .filter(Objects::nonNull)
                .toList();

        // Extract IGDB IDs of similar games.
        List<Integer> similarGameIds = gameDetails.similarGames() == null
                ? List.of()
                : gameDetails.similarGames().stream()
                .map(IGDBSimilarGameResponse::id)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        // Retrieve catalog entries for similar games.
        List<CatalogResponse> similarGames = List.of();

        if (!similarGameIds.isEmpty()) {
            List<Catalog> similarCatalogEntries =
                    catalogRepository.findByGame_IgdbIdIn(similarGameIds);

            Map<Integer, CatalogResponse> cataloguedGames =
                    similarCatalogEntries.stream()
                            .collect(Collectors.toMap(
                                    similarCatalog -> similarCatalog.getGame().getIgdbId(),
                                    this::toCatalogResponse,
                                    (existing, replacement) -> existing
                            ));

            // Preserve the original ordering returned by IGDB.
            similarGames = similarGameIds.stream()
                    .filter(cataloguedGames::containsKey)
                    .map(cataloguedGames::get)
                    .toList();
        }

        return CatalogDetailResponse.from(
                catalog,
                averageRating,
                screenshots,
                similarGames
        );
    }

    /**
     * Normalizes an image URL to use HTTPS.
     *
     * @param url original image URL
     * @return HTTPS-normalized URL, or null if the original URL is null or blank
     */
    private String normalizeHttpsUrl(String url) {
        if (url == null || url.isBlank()) {
            return null;
        }

        if (url.startsWith("//")) {
            return "https:" + url;
        }

        if (url.startsWith("http://")) {
            return "https://" + url.substring("http://".length());
        }

        return url;
    }

    /**
     * Converts a catalog entity into a response containing its average rating.
     *
     * @param catalog catalog entity to convert
     * @return corresponding catalog response
     */
    private CatalogResponse toCatalogResponse(Catalog catalog) {
        Double averageRating = reviewService.getCatalogRating(catalog.getCatalogId());

        return CatalogResponse.from(catalog, averageRating);
    }

    /**
     * Retrieves a catalog entity by its identifier.
     *
     * @param catalogId identifier of the catalog entry
     * @return the catalog entity
     * @throws NotFoundException if the catalog entry does not exist
     */
    private Catalog getCatalog(UUID catalogId) {
        return catalogRepository.findById(catalogId)
                .orElseThrow(() -> new NotFoundException("Catalog product not found."));
    }

    /**
     * Retrieves the genres, platforms, themes and price range of catalog products.
     *
     * @param activeOnly true for customers (active products only), false for admins (all products)
     * @return the catalog's filter options
     */
    @Transactional(readOnly = true)
    public CatalogFilterOptionsResponse getFilterOptions(boolean activeOnly) {
        return new CatalogFilterOptionsResponse(
                catalogRepository.findGenreNames(activeOnly),
                catalogRepository.findPlatformNames(activeOnly),
                catalogRepository.findThemeNames(activeOnly),
                catalogRepository.findMinPrice(activeOnly),
                catalogRepository.findMaxPrice(activeOnly)
        );
    }
}
