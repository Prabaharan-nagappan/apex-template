import 'server-only';
import { PrismaClient } from '@prisma/client';
import { readReplicas } from '@prisma/extension-read-replicas';
import { env } from './env';

/**
 * Single Prisma instance per process. In dev, Next.js hot-reload would
 * otherwise spawn a new client (and a new connection pool) on every change,
 * so we cache it on globalThis.
 *
 * Reads are automatically routed to a read replica when DATABASE_REPLICA_URL
 * is set; writes and transactions always hit the primary. Use `db.$primary()`
 * to force a read against the primary (e.g. read-after-write consistency).
 */
function createPrismaClient() {
  const base = new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
  if (env.DATABASE_REPLICA_URL) {
    return base.$extends(readReplicas({ url: env.DATABASE_REPLICA_URL }));
  }
  return base;
}

type Client = ReturnType<typeof createPrismaClient>;

const globalForPrisma = globalThis as unknown as { prisma?: Client };

export const db: Client = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}
