package com.javy.backend.catalog_service.service;

import com.javy.backend.catalog_service.dto.request.CreateCatalogRequest;
import com.javy.backend.catalog_service.dto.request.UpdateCatalogRequest;
import com.javy.backend.catalog_service.dto.response.CatalogResponse;
import com.javy.backend.catalog_service.dto.response.CatalogSearchResponse;
import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.catalog_service.repository.CatalogRepository;
import com.javy.backend.game_service.model.Game;
import com.javy.backend.game_service.repository.GameRepository;
import com.javy.backend.shared.exceptions.ConflictException;
import com.javy.backend.shared.exceptions.NotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Provides business logic for managing catalog inventory and retrieving
 * products for customers.
 */
@Service
@Transactional
public class CatalogService {

    private final CatalogRepository catalogRepository;
    private final GameRepository gameRepository;

    /**
     * Creates a CatalogService with its required repositories.
     *
     * @param catalogRepository repository for catalog operations
     * @param gameRepository repository for game operations
     */
    public CatalogService(
            CatalogRepository catalogRepository,
            GameRepository gameRepository
    ) {
        this.catalogRepository = catalogRepository;
        this.gameRepository = gameRepository;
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

        return CatalogResponse.from(catalogRepository.save(catalog));
    }

    /**
     * Retrieves all catalog inventory entries, including inactive and
     * out-of-stock products.
     *
     * @param pageable pagination and sorting information
     * @return a page of catalog inventory entries
     */
    @Transactional(readOnly = true)
    public Page<CatalogResponse> getAllInventory(Pageable pageable) {
        return catalogRepository.findAll(pageable)
                .map(CatalogResponse::from);
    }

    /**
     * Filters catalog inventory using the supplied criteria.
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
            Pageable pageable
    ) {
        return catalogRepository.filterCatalog(
                gameName,
                minPrice,
                maxPrice,
                minQuantity,
                maxQuantity,
                genre,
                platform,
                theme,
                pageable
        ).map(CatalogResponse::from);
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
        return CatalogResponse.from(getCatalog(catalogId));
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
    public CatalogResponse updateProduct(
            UUID catalogId,
            UpdateCatalogRequest request
    ) {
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

        return CatalogResponse.from(catalogRepository.save(catalog));
    }

    /**
     * Deletes a catalog entry without deleting its associated game.
     *
     * @param catalogId identifier of the catalog entry to delete
     * @throws NotFoundException if the catalog entry does not exist
     */
    public void deleteProduct(UUID catalogId) {
        Catalog catalog = getCatalog(catalogId);
        catalogRepository.delete(catalog);
    }

    /**
     * Retrieves inventory entries whose quantity is at or below the
     * specified threshold. Inactive products are included.
     *
     * @param threshold maximum quantity to include
     * @param pageable pagination and sorting information
     * @return a page of low-stock catalog entries
     */
    @Transactional(readOnly = true)
    public Page<CatalogResponse> getLowStock(
            Integer threshold,
            Pageable pageable
    ) {
        return catalogRepository
                .findByQuantityLessThanEqual(threshold, pageable)
                .map(CatalogResponse::from);
    }

    /**
     * Filters catalog products for customer browsing.
     * Inactive and out-of-stock products are included.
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
     * @return a page of matching catalog products with game information
     */
    @Transactional(readOnly = true)
    public Page<CatalogSearchResponse> filterCatalog(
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
        return catalogRepository.filterCatalog(
                gameName,
                minPrice,
                maxPrice,
                minQuantity,
                maxQuantity,
                genre,
                platform,
                theme,
                pageable
        ).map(CatalogSearchResponse::from);
    }

    /**
     * Retrieves any existing catalog product by its identifier,
     * regardless of active status or available quantity.
     *
     * @param catalogId identifier of the catalog entry
     * @return the requested catalog product with its game information
     * @throws NotFoundException if the catalog entry does not exist
     */
    @Transactional(readOnly = true)
    public CatalogSearchResponse getCatalogProduct(UUID catalogId) {
        return CatalogSearchResponse.from(getCatalog(catalogId));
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
                .orElseThrow(
                        () -> new NotFoundException("Catalog product not found.")
                );
    }
}