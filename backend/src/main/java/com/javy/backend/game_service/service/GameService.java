package com.javy.backend.game_service.service;

import com.javy.backend.game_service.model.Game;
import com.javy.backend.game_service.repository.GameRepository;
import com.javy.backend.game_service.dto.GameSearchResponse;
import com.javy.backend.game_service.scripts.mapper.GameMapper;
import com.javy.backend.shared.dto.PaginatedResponse;
import com.javy.backend.shared.exceptions.BadRequestException;
import com.javy.backend.shared.service.ServiceUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;

@Service
public class GameService {
    private final GameRepository repository;
    private final GameMapper mapper;

    public GameService(GameRepository repository, GameMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    /**
     * Filters games using optional search criteria.
     *<p>
     * The name is slugified and matched partially against the game's slug.
     * Blank strings are treated as "no filter". Release dates are inclusive
     * on both ends and interpreted in UTC.
     *
     * @param name optional game name search term
     * @param genre optional genre name
     * @param platform optional platform name
     * @param theme optional theme name
     * @param releasedAfter optional earliest first release date (inclusive)
     * @param releasedBefore optional latest first release date (inclusive)
     * @param minPopularity optional minimum popularity score
     * @param pageable pagination and sorting information
     * @return a paginated response of matching games
     * @throws BadRequestException if releasedAfter is later than releasedBefore
     */
    public PaginatedResponse<GameSearchResponse> filter(
            String name,
            String genre,
            String platform,
            String theme,
            LocalDate releasedAfter,
            LocalDate releasedBefore,
            Double minPopularity,
            Pageable pageable
    ) {
        if (releasedAfter != null && releasedBefore != null && releasedAfter.isAfter(releasedBefore)) {
            throw new BadRequestException("releasedAfter must be on or before releasedBefore.");
        }

        Page<Game> result = repository.filterGames(
                ServiceUtils.slugify(name),
                ServiceUtils.blankToNull(genre),
                ServiceUtils.blankToNull(platform),
                ServiceUtils.blankToNull(theme),
                startOfDay(releasedAfter),
                // exclusive upper bound: start of the day after releasedBefore
                releasedBefore == null ? null : startOfDay(releasedBefore.plusDays(1)),
                minPopularity,
                pageable
        );

        return PaginatedResponse.from(result.map(mapper::toSearchDTO));
    }

    /**
     * Lists games that are not in the store's catalog yet, sorted by name, optionally matching a name search.
     * The game id breaks ties between games with the same name so pages stay in the same order.
     *
     * @param name optional game name search term (partial match)
     * @param pageable page number and size
     * @return a page of games that can still be added to the catalog
     */
    @Transactional(readOnly = true)
    public PaginatedResponse<GameSearchResponse> findNotInCatalog(String name, Pageable pageable) {
        Pageable sortedByName = PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize(),
                Sort.by(Sort.Order.asc("name"), Sort.Order.asc("id"))
        );

        Page<Game> result = repository.findNotInCatalog(ServiceUtils.slugify(name), sortedByName);

        return PaginatedResponse.from(result.map(mapper::toSearchDTO));
    }

    private static Instant startOfDay(LocalDate date) {
        return date == null ? null : date.atStartOfDay(ZoneOffset.UTC).toInstant();
    }

}
