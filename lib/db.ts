import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

const rawUrl = process.env.DATABASE_URL || 'file:./dev.db';
const dbPath = rawUrl.startsWith('file:') ? rawUrl.substring(5) : rawUrl;

const adapter = new PrismaBetterSqlite3({
  url: dbPath,
});

export const db =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;
