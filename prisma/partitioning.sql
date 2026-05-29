-- Native range partitioning for the high-write PageView table (by month).
-- Run this as a raw SQL migration AFTER `prisma migrate dev` creates the table,
-- or fold it into a versioned migration. Partitioning keeps indexes small and
-- makes dropping old data an O(1) DETACH instead of a mass DELETE.

-- Recreate as a partitioned parent (example; adapt to your migration flow):
-- ALTER TABLE "PageView" ... must be created partitioned from the start in PG.

CREATE TABLE IF NOT EXISTS "PageView_2026_01"
  PARTITION OF "PageView"
  FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

CREATE TABLE IF NOT EXISTS "PageView_2026_02"
  PARTITION OF "PageView"
  FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');

-- Automate monthly partition creation with pg_partman in production.
