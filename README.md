# Personal Finance API

REST API untuk aplikasi personal finance sederhana. Pengguna bisa memiliki beberapa wallet (dompet/rekening), dan tiap wallet bisa memiliki banyak transaksi.

## Setup

### Prerequisite
- Node.js v16+
- npm atau yarn

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Setup database (Prisma):
   ```bash
   npx prisma migrate dev --name init
   ```

   Atau jika database sudah ada:
   ```bash
   npx prisma db push
   ```

3. (Opsional) Populate initial data ke database dengan menjalankan seed (jika ada file `prisma/seed.js`)

### Running the Server

Development mode (dengan hot-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server akan berjalan di `http://localhost:3000`

## API Endpoints

### Wallet Endpoints

- **GET /wallets** - Kembalikan semua wallet, diurutkan dari yang paling baru dibuat
- **POST /wallets** - Buat wallet baru (field `name` wajib ada)
- **DELETE /wallets/:id** - Hapus wallet beserta seluruh transaksinya

### Transaction Endpoints

- **GET /wallets/:id/transactions** - Kembalikan semua transaksi milik wallet, diurutkan dari tanggal terbaru
- **POST /wallets/:id/transactions** - Tambahkan transaksi baru ke wallet
- **DELETE /transactions/:id** - Hapus satu transaksi

### Balance & Summary

- **GET /wallets/:id/balance** - Hitung saldo wallet (income - expense)
- **GET /wallets/:id/summary** - Ringkasan transaksi per kategori

## Database Schema

### Wallet
- `id` (Int, Primary Key, auto-increment)
- `name` (String)
- `currency` (String, default: "IDR")
- `createdAt` (DateTime, default: now)

### Transaction
- `id` (Int, Primary Key, auto-increment)
- `amount` (Float) - nominal transaksi (selalu positif)
- `type` (String) - "income" atau "expense"
- `category` (String)
- `note` (String, nullable)
- `date` (DateTime) - tanggal transaksi
- `walletId` (Int, Foreign Key)
- `createdAt` (DateTime, default: now)

## Development Notes

- Menggunakan Express.js untuk HTTP server
- Menggunakan Prisma ORM untuk database operations
- SQLite sebagai database (cocok untuk development)
- Error handling dan validasi sudah diimplementasikan pada setiap endpoint
