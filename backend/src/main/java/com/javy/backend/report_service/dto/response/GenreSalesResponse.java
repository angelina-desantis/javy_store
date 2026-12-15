package com.javy.backend.report_service.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;

/**
 * Sales for a single genre. A game with several genres is counted in each of them.
 */
@Schema(description = "Sales for a single genre. A game with several genres is counted in each of them.")
public record GenreSalesResponse(

        @Schema(description = "The genre's name", example = "Adventure")
        String genre,

        @Schema(description = "Number of copies sold", example = "40")
        long unitsSold,

        @Schema(description = "Sales before tax", example = "1800.00")
        BigDecimal revenue
) {
}
