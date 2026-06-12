// Nama: Aprillino Wicaksono - NIM: 24110400024
const express = require("express");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();
app.use(express.json());

// ===================== SOAL 1 — WALLET =====================

// 1a. GET /wallets
app.get("/wallets", async (req, res) => {
  const wallets = await prisma.wallet.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.status(200).json(wallets);
});

// 1b. POST /wallets
app.post("/wallets", async (req, res) => {
  const { name, currency } = req.body;

  if (!name) {
    return res.status(400).json({ error: "name wajib diisi" });
  }

  const wallet = await prisma.wallet.create({
    data: {
      name,
      ...(currency && { currency }),
    },
  });

  res.status(201).json(wallet);
});

// 1c. DELETE /wallets/:id
app.delete("/wallets/:id", async (req, res) => {
  const id = parseInt(req.params.id);

  const wallet = await prisma.wallet.findUnique({ where: { id } });
  if (!wallet) {
    return res.status(404).json({ error: "Wallet tidak ditemukan" });
  }

  await prisma.transaction.deleteMany({ where: { walletId: id } });
  await prisma.wallet.delete({ where: { id } });

  res.status(204).send();
});

// ===================== SOAL 2 — TRANSACTION =====================

// 2a. GET /wallets/:id/transactions
app.get("/wallets/:id/transactions", async (req, res) => {
  const id = parseInt(req.params.id);

  const wallet = await prisma.wallet.findUnique({ where: { id } });
  if (!wallet) {
    return res.status(404).json({ error: "Wallet tidak ditemukan" });
  }

  const transactions = await prisma.transaction.findMany({
    where: { walletId: id },
    orderBy: { date: "desc" },
  });

  res.status(200).json(transactions);
});

// 2b. POST /wallets/:id/transactions
app.post("/wallets/:id/transactions", async (req, res) => {
  const id = parseInt(req.params.id);

  const wallet = await prisma.wallet.findUnique({ where: { id } });
  if (!wallet) {
    return res.status(404).json({ error: "Wallet tidak ditemukan" });
  }

  const { amount, type, category, date, note } = req.body;

  if (amount === undefined || !type || !category || !date) {
    return res
      .status(400)
      .json({ error: "amount, type, category, dan date wajib diisi" });
  }

  if (type !== "income" && type !== "expense") {
    return res
      .status(400)
      .json({ error: 'type harus "income" atau "expense"' });
  }

  if (amount <= 0) {
    return res.status(400).json({ error: "amount harus lebih dari 0" });
  }

  const transaction = await prisma.transaction.create({
    data: {
      amount,
      type,
      category,
      date: new Date(date),
      note: note ?? null,
      walletId: id,
    },
  });

  res.status(201).json(transaction);
});

// 2c. DELETE /transactions/:id (+ Bonus)
app.delete("/transactions/:id", async (req, res) => {
  const id = parseInt(req.params.id);

  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: { wallet: true },
  });

  if (!transaction) {
    return res.status(404).json({ error: "Transaksi tidak ditemukan" });
  }

  await prisma.transaction.delete({ where: { id } });

  // Bonus: kembalikan data transaksi yang dihapus + nama wallet
  res.status(200).json({
    deleted: {
      id: transaction.id,
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category,
      note: transaction.note,
      date: transaction.date,
      walletId: transaction.walletId,
      createdAt: transaction.createdAt,
      wallet: { name: transaction.wallet.name },
    },
  });
});

// ===================== SOAL 3 — BALANCE & SUMMARY =====================

// 3a. GET /wallets/:id/balance
app.get("/wallets/:id/balance", async (req, res) => {
  const id = parseInt(req.params.id);

  const wallet = await prisma.wallet.findUnique({ where: { id } });
  if (!wallet) {
    return res.status(404).json({ error: "Wallet tidak ditemukan" });
  }

  const transactions = await prisma.transaction.findMany({
    where: { walletId: id },
  });

  let totalIncome = 0;
  let totalExpense = 0;

  for (const t of transactions) {
    if (t.type === "income") {
      totalIncome += t.amount;
    } else if (t.type === "expense") {
      totalExpense += t.amount;
    }
  }

  res.status(200).json({
    walletId: wallet.id,
    walletName: wallet.name,
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
  });
});

// 3b. GET /wallets/:id/summary
app.get("/wallets/:id/summary", async (req, res) => {
  const id = parseInt(req.params.id);

  const wallet = await prisma.wallet.findUnique({ where: { id } });
  if (!wallet) {
    return res.status(404).json({ error: "Wallet tidak ditemukan" });
  }

  const transactions = await prisma.transaction.findMany({
    where: { walletId: id },
  });

  const grouped = {};

  for (const t of transactions) {
    if (!grouped[t.category]) {
      grouped[t.category] = {
        category: t.category,
        count: 0,
        totalAmount: 0,
        types: { income: 0, expense: 0 },
      };
    }

    const g = grouped[t.category];
    g.count += 1;
    g.totalAmount += t.amount;
    g.types[t.type] += 1;
  }

  const summary = Object.values(grouped).map((g) => ({
    category: g.category,
    count: g.count,
    totalAmount: g.totalAmount,
    avgAmount: Number((g.totalAmount / g.count).toFixed(2)),
    types: g.types,
  }));

  res.status(200).json({
    walletId: wallet.id,
    walletName: wallet.name,
    summary,
  });
});

// ===================== SERVER =====================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
