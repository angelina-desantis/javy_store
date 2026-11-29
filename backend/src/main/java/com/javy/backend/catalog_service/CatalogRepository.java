package com.javy.backend.catalog_service;

import org.springframework.data.jpa.repository.JpaRepository;

import javax.xml.catalog.Catalog;
import java.util.Optional;
import java.util.UUID;

public interface CatalogRepository extends JpaRepository<Catalog, UUID> {

    Optional<Catalog> findByUuid(UUID id);

}
