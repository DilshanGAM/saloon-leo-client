import { PrismaClient, Prisma, Role, Permission } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const userData: Prisma.UserCreateInput[] = [
  {
    email: "admin@saloonleo.lk",
    firstName: "Admin",
    lastName: "User",
    password: "$2b$12$4sME./qdyo85GWTY/k7Qt.JApF1xzMTWZSO4o0pzIxybhhhPzWNW.",
    role: Role.ADMIN,
    permissions: [Permission.ALL],
  }
];

export async function main() {
  for (const u of userData) {
    await prisma.user.create({ data: u });
  }
}

main();