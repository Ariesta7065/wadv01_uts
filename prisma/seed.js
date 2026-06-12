// prisma/seed.js
// Script untuk populate initial data

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.transaction.deleteMany();
  await prisma.wallet.deleteMany();

  // Create wallets
  const wallet1 = await prisma.wallet.create({
    data: {
      name: "BCA Tabungan",
      currency: "IDR",
    },
  });

  const wallet2 = await prisma.wallet.create({
    data: {
      name: "Cash",
      currency: "IDR",
    },
  });

  // Create transactions for wallet 1
  await prisma.transaction.create({
    data: {
      amount: 5000000,
      type: "income",
      category: "salary",
      date: new Date("2025-01-05"),
      walletId: wallet1.id,
    },
  });

  await prisma.transaction.create({
    data: {
      amount: 45000,
      type: "expense",
      category: "food",
      date: new Date("2025-01-06"),
      walletId: wallet1.id,
    },
  });

  await prisma.transaction.create({
    data: {
      amount: 25000,
      type: "expense",
      category: "transport",
      date: new Date("2025-01-07"),
      walletId: wallet1.id,
    },
  });

  await prisma.transaction.create({
    data: {
      amount: 80000,
      type: "expense",
      category: "food",
      date: new Date("2025-01-10"),
      walletId: wallet1.id,
    },
  });

  await prisma.transaction.create({
    data: {
      amount: 500000,
      type: "income",
      category: "freelance",
      date: new Date("2025-01-15"),
      walletId: wallet1.id,
    },
  });

  // Create transactions for wallet 2
  await prisma.transaction.create({
    data: {
      amount: 200000,
      type: "income",
      category: "salary",
      date: new Date("2025-01-05"),
      walletId: wallet2.id,
    },
  });

  await prisma.transaction.create({
    data: {
      amount: 30000,
      type: "expense",
      category: "food",
      date: new Date("2025-01-08"),
      walletId: wallet2.id,
    },
  });

  console.log("✓ Seed data inserted successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
