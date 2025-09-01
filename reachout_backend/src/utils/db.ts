import { PrismaClient } from "../../generated/prisma/client"

const globalForPrisma = globalThis as unknown as {
    prisma:PrismaClient|null
}

const db = globalForPrisma.prisma??new PrismaClient();

if(process.env.NODE_ENV!=="production")globalForPrisma.prisma=db;

export default db;