package com.javy.backend.user_service.dto.response;

import com.javy.backend.user_service.model.User;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Public user response containing only their first name and last initial.
 */
@Schema(description = "User profile information returned after authentication.")
public record PublicUserResponse(

        @Schema(description = "The user's first name.")
        String firstName,

        @Schema(description = "The user's last initial.")
        String lastInitial
) {

    /**
     * Creates a user response from a user entity and JWT.
     *
     * @param user the user entity
     * @return the user response
     */
    public static PublicUserResponse from(User user) {
        return new PublicUserResponse(
                user.getFirstName(),
                getFirstInitial(user.getLastName())
        );
    }

    private static String getFirstInitial(String lastName) {
        // A user's last name can be missing; show no initial instead of failing.
        if (lastName == null || lastName.isBlank()) {
            return null;
        }
        return lastName.trim().substring(0, 1).toUpperCase();
    }
}