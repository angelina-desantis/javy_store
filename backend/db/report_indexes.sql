-- Indexes for the admin order filters and sales reports.
-- Safe to run more than once. CONCURRENTLY keeps the tables usable while the index is built,
-- but it can't run inside a transaction, so run each statement on its own.

-- Used by the reports and the order date filters.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_order_date ON "order" (date);

-- Used by top products, sales by genre and orders by catalog listing.
-- The primary key (order_id, catalog_id) doesn't help when searching by catalog_id alone.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_order_items_catalog_id ON order_items (catalog_id);
