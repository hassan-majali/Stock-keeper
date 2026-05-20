import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Default admin — idempotent
  const adminEmail = "admin@stocktrack.com";
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    const passwordHash = await bcrypt.hash("Admin@1234!", 12);
    await prisma.user.create({
      data: { email: adminEmail, name: "Admin", passwordHash, role: "ADMIN", status: "ACTIVE" },
    });
    console.log("✅ Default admin created:");
    console.log("   Email:    admin@stocktrack.com");
    console.log("   Password: Admin@1234!");
    console.log("   ⚠️  Change this password after first login!");
  } else {
    console.log("ℹ️  Admin already exists, skipping.");
  }

  // Sample watchlist — only on first run
  const watchCount = await prisma.watchlistItem.count();
  if (watchCount === 0) {
    const admin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (admin) {
      await prisma.watchlistItem.createMany({
        data: [
          { userId: admin.id, ticker: "AAPL", market: "US" },
          { userId: admin.id, ticker: "MSFT", market: "US" },
          { userId: admin.id, ticker: "NVDA", market: "US" },
          { userId: admin.id, ticker: "2222.SR", market: "SA" },
          { userId: admin.id, ticker: "1120.SR", market: "SA" },
        ],
      });
      console.log("✅ Sample watchlist seeded.");
    }
  } else {
    console.log("ℹ️  Watchlist data exists, skipping.");
  }

  console.log("✅ Seed complete!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
