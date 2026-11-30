package com.javy.backend.wishlist_service.service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.javy.backend.catalog_service.model.Catalog;
import com.javy.backend.catalog_service.repository.CatalogRepository;
import com.javy.backend.shared.exceptions.ConflictException;
import com.javy.backend.shared.exceptions.NotFoundException;
import com.javy.backend.user_service.model.User;
import com.javy.backend.user_service.repository.UserRepository;
import com.javy.backend.wishlist_service.dto.request.AddWishlistItemRequest;
import com.javy.backend.wishlist_service.dto.response.WishlistItemResponse;
import com.javy.backend.wishlist_service.dto.response.WishlistResponse;
import com.javy.backend.wishlist_service.model.Wishlist;
import com.javy.backend.wishlist_service.model.WishlistItem;
import com.javy.backend.wishlist_service.repository.WishlistItemRepository;
import com.javy.backend.wishlist_service.repository.WishlistRepository;

/**
 * Handles wishlist creation, retrieval, updates, and deletion.
 */
@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final WishlistItemRepository wishlistItemRepository;
    private final UserRepository userRepository;
    private final CatalogRepository catalogRepository;

    public WishlistService(
            WishlistRepository wishlistRepository,
            WishlistItemRepository wishlistItemRepository,
            UserRepository userRepository,
            CatalogRepository catalogRepository
    ) {
        this.wishlistRepository = wishlistRepository;
        this.wishlistItemRepository = wishlistItemRepository;
        this.userRepository = userRepository;
        this.catalogRepository = catalogRepository;
    }

    /**
     * Creates a wishlist for the authenticated user.
     *
     * @param email the authenticated user's email
     * @return the newly created wishlist
     * @throws NotFoundException if the user does not exist
     * @throws ConflictException if the user already has a wishlist
     */
    @Transactional
    public WishlistResponse createWishlist(String email) {

        User user = getUser(email);

        if (wishlistRepository.existsByUserId(user.getId())) {
            throw new ConflictException("You already have a wishlist.");
        }

        Wishlist wishlist = new Wishlist();
        wishlist.setUserId(user.getId());

        wishlist = wishlistRepository.save(wishlist);

        return WishlistResponse.from(wishlist, List.of());
    }

    /**
     * Retrieves the authenticated user's wishlist and its items.
     *
     * @param email the authenticated user's email
     * @return the user's wishlist
     * @throws NotFoundException if the user or wishlist does not exist
     */
    @Transactional(readOnly = true)
    public WishlistResponse getMyWishlist(String email) {

        UUID userId = getUser(email).getId();

        Wishlist wishlist = wishlistRepository.findByUserId(userId)
                .orElseThrow(() -> new NotFoundException("Wishlist not found."));

        return toWishlistResponse(wishlist);
    }

    /**
     * Retrieves an item from the authenticated user's wishlist.
     *
     * @param email the authenticated user's email
     * @param catalogId the catalog item ID
     * @return the requested wishlist item
     * @throws NotFoundException if the wishlist or item does not exist
     */
    @Transactional(readOnly = true)
    public WishlistItemResponse getByCatalogId(String email, UUID catalogId) {

        UUID userId = getUser(email).getId();

        Wishlist wishlist = wishlistRepository.findByUserId(userId)
                .orElseThrow(() -> new NotFoundException("Wishlist not found."));

        WishlistItem item = wishlistItemRepository
                .findByWishlistIdAndCatalogId(
                        wishlist.getWishlistId(),
                        catalogId
                )
                .orElseThrow(() -> new NotFoundException(
                        "Wishlist item not found."
                ));

        return toWishlistItemResponse(item);
    }

    /**
     * Deletes the authenticated user's wishlist and all its items.
     *
     * @param email the authenticated user's email
     * @throws NotFoundException if the wishlist does not exist
     */
    @Transactional
    public void deleteWishlist(String email) {

        UUID userId = getUser(email).getId();

        Wishlist wishlist = wishlistRepository.findByUserId(userId)
                .orElseThrow(() -> new NotFoundException("Wishlist not found."));

        wishlistItemRepository.deleteAllByWishlistId(wishlist.getWishlistId());

        wishlistRepository.delete(wishlist);
    }

    /**
     * Adds a catalog item to the authenticated user's wishlist.
     *
     * @param email the authenticated user's email
     * @param request the catalog item to add
     * @return the newly created wishlist item
     * @throws NotFoundException if the user, wishlist, or catalog item does not exist
     * @throws ConflictException if the item already exists in the wishlist
     */
    @Transactional
    public WishlistItemResponse addWishlistItem(
            String email,
            AddWishlistItemRequest request
    ) {

        UUID userId = getUser(email).getId();

        Wishlist wishlist = wishlistRepository.findByUserId(userId)
                .orElseThrow(() -> new NotFoundException("Wishlist not found."));

        if (wishlistItemRepository.existsByWishlistIdAndCatalogId(
                wishlist.getWishlistId(),
                request.catalogId()
        )) {
            throw new ConflictException(
                    "This item already exists in your wishlist."
            );
        }

        Catalog catalogItem = getCatalogItem(request.catalogId());

        WishlistItem item = new WishlistItem();
        item.setWishlistId(wishlist.getWishlistId());
        item.setCatalogId(request.catalogId());

        item = wishlistItemRepository.save(item);

        wishlist.setUpdatedAt(Instant.now());
        wishlistRepository.save(wishlist);

        return WishlistItemResponse.from(item, catalogItem);
    }

    /**
     * Removes an item from the authenticated user's wishlist.
     *
     * @param email the authenticated user's email
     * @param wishlistItemId the wishlist item ID
     * @throws NotFoundException if the wishlist or item does not exist
     */
    @Transactional
    public void removeWishlistItem(String email, UUID wishlistItemId) {

        UUID userId = getUser(email).getId();

        Wishlist wishlist = wishlistRepository.findByUserId(userId)
                .orElseThrow(() -> new NotFoundException("Wishlist not found."));

        WishlistItem item = wishlistItemRepository
                .findById(wishlistItemId)
                .orElseThrow(() -> new NotFoundException(
                        "Wishlist item not found."
                ));

        // Ensure the item belongs to the authenticated user's wishlist.
        if (!item.getWishlistId().equals(wishlist.getWishlistId())) {
            throw new NotFoundException("Wishlist item not found.");
        }

        wishlistItemRepository.delete(item);

        wishlist.setUpdatedAt(Instant.now());
        wishlistRepository.save(wishlist);
    }

    /**
     * Retrieves a user by email.
     *
     * @param email the user's email
     * @return the user entity
     * @throws NotFoundException if the user does not exist
     */
    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("User not found."));
    }

    /**
     * Retrieves a catalog item by ID.
     *
     * @param catalogId the catalog item ID
     * @return the catalog entity
     * @throws NotFoundException if the catalog item does not exist
     */
    private Catalog getCatalogItem(UUID catalogId) {

        return catalogRepository.findById(catalogId)
                .orElseThrow(() -> new NotFoundException("Catalog item not found."));
    }

    /**
     * Converts a wishlist item entity into its response DTO,
     * including its associated catalog information.
     *
     * @param item the wishlist item entity
     * @return the wishlist item response
     */
    private WishlistItemResponse toWishlistItemResponse(WishlistItem item) {

        Catalog catalogItem = getCatalogItem(item.getCatalogId());

        return WishlistItemResponse.from(item, catalogItem);
    }

    /**
     * Converts a wishlist entity into its response DTO.
     *
     * @param wishlist the wishlist entity
     * @return the wishlist response
     */
    private WishlistResponse toWishlistResponse(Wishlist wishlist) {

        List<WishlistItemResponse> items = wishlistItemRepository
                .findAllByWishlistId(wishlist.getWishlistId())
                .stream()
                .map(this::toWishlistItemResponse)
                .toList();

        return WishlistResponse.from(wishlist, items);
    }
}