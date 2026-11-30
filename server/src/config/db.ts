/** Shared Prisma connection used by API controllers to read and write PostgreSQL data. */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma";
import { env } from "./env";

const adapter = new PrismaPg({
  connectionString: env.databaseUrl,
  max: 10,
  connectionTimeoutMillis: 5000,
});

export const prisma = new PrismaClient({ adapter });
