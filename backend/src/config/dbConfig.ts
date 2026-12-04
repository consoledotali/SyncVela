import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required before initializing Prisma");
}

function parsePoolNumber(value: string | undefined, fallback: number): number {
  if (!value || value.trim() === "") {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

const prismaClientSingleton = () => {
  const adapter = new PrismaPg({
    connectionString,
    max: parsePoolNumber(process.env.DATABASE_POOL_MAX, 20),
    connectionTimeoutMillis: parsePoolNumber(
      process.env.DATABASE_POOL_CONNECTION_TIMEOUT_MS,
      10_000,
    ),
    idleTimeoutMillis: parsePoolNumber(
      process.env.DATABASE_POOL_IDLE_TIMEOUT_MS,
      30_000,
    ),
  });

  return new PrismaClient({
    adapter,
    log:
      process.env.PRISMA_LOG_QUERIES === "true"
        ? ["query", "error", "warn"]
        : ["error", "warn"],
  });
};

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export default prisma;
export { prisma, parsePoolNumber };

if (process.env.NODE_ENV !== "production") {
  globalThis.prismaGlobal = prisma;
}
