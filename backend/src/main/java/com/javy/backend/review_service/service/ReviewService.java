package com.javy.backend.review_service.service;

import com.javy.backend.catalog_service.dto.response.CatalogResponse;
import com.javy.backend.catalog_service.service.CatalogService;
import com.javy.backend.review_service.dto.request.ReviewRequest;
import com.javy.backend.review_service.dto.request.ReviewUpdateRequest;
import com.javy.backend.review_service.dto.response.ReviewResponse;
import com.javy.backend.review_service.model.Review;
import com.javy.backend.review_service.repository.ReviewRepository;
import com.javy.backend.shared.exceptions.ConflictException;
import com.javy.backend.shared.exceptions.NotFoundException;
import com.javy.backend.user_service.dto.response.PublicUserResponse;
import com.javy.backend.user_service.service.UserService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserService userService;
    private final CatalogService catalogService;

    public ReviewService(
            ReviewRepository reviewRepository,
            UserService userService,
            CatalogService catalogService
    ) {
        this.reviewRepository = reviewRepository;
        this.userService = userService;
        this.catalogService = catalogService;
    }

    /**
     * Retrieves all reviews submitted by the specified user.
     *
     * @param userId identifier of the user
     * @param pageable pagination and sorting information
     * @return a page of the user's reviews
     */
    @Transactional(readOnly = true)
    public Page<ReviewResponse> getMyReviews(UUID userId, Pageable pageable) {
        return reviewRepository.findByUserId(userId, pageable)
                .map(review -> {
                    PublicUserResponse user = userService.getPublicProfile(review.getUserId());

                    CatalogResponse catalogItem = catalogService.getProduct(review.getCatalogId());

                    return ReviewResponse.from(review, user, catalogItem);
                });
    }

    /**
     * Retrieves all reviews associated with a catalog item.
     *
     * @param catalogId identifier of the catalog item
     * @param pageable pagination and sorting information
     * @return a page of reviews for the specified catalog item
     */
    @Transactional(readOnly = true)
    public Page<ReviewResponse> getCatalogReviews(UUID catalogId, Pageable pageable) {
        CatalogResponse catalogItem = catalogService.getProduct(catalogId);

        return reviewRepository.findByCatalogId(catalogId, pageable)
                .map(review -> {
                    PublicUserResponse user = userService.getPublicProfile(review.getUserId());

                    return ReviewResponse.from(review, user, catalogItem);
                });
    }

    /**
     * Retrieves the average rating for a catalog item.
     *
     * @param catalogId identifier of the catalog item
     * @return the average rating, or 0.0 if no reviews exist
     */
    @Transactional(readOnly = true)
    public double getCatalogRating(UUID catalogId) {
        return reviewRepository.findAverageRatingByCatalogId(catalogId);
    }

    /**
     * Creates a review for a catalog item on behalf of the specified user.
     *
     * @param userId identifier of the authenticated user
     * @param reviewRequest information required to create the review
     * @return the newly created review
     * @throws ConflictException if the user has already reviewed the catalog item
     * @throws NotFoundException if the user or catalog item does not exist
     */
    public ReviewResponse postReview(UUID userId, ReviewRequest reviewRequest) {
        if (reviewRepository.existsByUserIdAndCatalogId(
                userId,
                reviewRequest.catalogId()
        )) {
            throw new ConflictException("You have already reviewed this catalog item.");
        }

        PublicUserResponse user = userService.getPublicProfile(userId);

        catalogService.getProduct(reviewRequest.catalogId());

        Review review = new Review();

        review.setUserId(userId);
        review.setCatalogId(reviewRequest.catalogId());
        review.setTitle(reviewRequest.title());
        review.setRating(reviewRequest.rating());
        review.setDescription(reviewRequest.description());

        Review savedReview = reviewRepository.save(review);

        // Retrieve the catalog again to include the updated average rating.
        CatalogResponse catalogItem = catalogService.getProduct(reviewRequest.catalogId());

        return ReviewResponse.from(savedReview, user, catalogItem);
    }


    /**
     * Updates an existing review belonging to the specified user.
     * Only non-null fields are updated.
     *
     * @param reviewId identifier of the review to update
     * @param userId identifier of the authenticated user
     * @param reviewRequest updated review information
     * @return the updated review
     * @throws NotFoundException if the review does not exist or does not belong to the user
     */
    public ReviewResponse editReview(UUID reviewId, UUID userId, ReviewUpdateRequest reviewRequest) {
        Review review = getUserReview(reviewId, userId);

        if (reviewRequest.title() != null) {
            review.setTitle(reviewRequest.title());
        }

        if (reviewRequest.rating() != null) {
            review.setRating(reviewRequest.rating());
        }

        if (reviewRequest.description() != null) {
            review.setDescription(reviewRequest.description());
        }

        Review updatedReview = reviewRepository.save(review);

        PublicUserResponse user = userService.getPublicProfile(userId);

        CatalogResponse catalogItem = catalogService.getProduct(review.getCatalogId());

        return ReviewResponse.from(updatedReview, user, catalogItem);
    }

    /**
     * Deletes an existing review belonging to the specified user.
     *
     * @param reviewId identifier of the review to delete
     * @param userId identifier of the authenticated user
     * @throws NotFoundException if the review does not exist or does not belong to the user
     */
    public void deleteReview(UUID reviewId, UUID userId) {
        Review review = getUserReview(reviewId, userId);

        reviewRepository.delete(review);
    }

    /**
     * Retrieves a review belonging to the specified user.
     *
     * @param reviewId identifier of the review
     * @param userId identifier of the user
     * @return the requested review
     * @throws NotFoundException if the review does not exist or does not belong to the user
     */
    private Review getUserReview(UUID reviewId, UUID userId) {
        return reviewRepository.findByReviewIdAndUserId(reviewId, userId)
                .orElseThrow(() -> new NotFoundException("Review not found."));
    }
}