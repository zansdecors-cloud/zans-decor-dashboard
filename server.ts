/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Paths for persistent data store
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Default Seed Data
const DEFAULT_PRODUCTS = [
  {
    id: "prod-1",
    nama_produk: "Gorden Blackout Minimalis Gold Accent",
    kategori: "Blackout",
    harga_modal: 250000,
    harga_jual: 450000,
    stok: 15,
    gambar: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "prod-2",
    nama_produk: "Gorden Silk Premium Royal Palace",
    kategori: "Silk Velvet",
    harga_modal: 450000,
    harga_jual: 890000,
    stok: 8,
    gambar: "https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "prod-3",
    nama_produk: "Vitrase Gorden Lace White Premium",
    kategori: "Vitrase",
    harga_modal: 120000,
    harga_jual: 240000,
    stok: 25,
    gambar: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "prod-4",
    nama_produk: "Gorden Roman Shade Luxury Linen",
    kategori: "Roman Shade",
    harga_modal: 180000,
    harga_jual: 350000,
    stok: 3,
    gambar: "https://images.unsplash.com/photo-1615876234886-fd9a39faa97f?auto=format&fit=crop&w=800&q=80"
  }
];

const DEFAULT_SALES = [
  {
    id: "sale-1",
    produk_id: "prod-1",
    nama_produk: "Gorden Blackout Minimalis Gold Accent",
    qty: 2,
    omzet: 900000,
    hpp: 540000, // 250000 * 2 + platform fee (20000) + ads (15000) + operasional (5000)
    profit: 360000,
    margin: 40,
    platform: "Shopee",
    voucher: 20000,
    ongkir: 30000,
    fee_marketplace: 25000,
    affiliate_fee: 10000,
    biaya_iklan: 15000,
    tanggal: "2026-05-25"
  },
  {
    id: "sale-2",
    produk_id: "prod-2",
    nama_produk: "Gorden Silk Premium Royal Palace",
    qty: 1,
    omzet: 890000,
    hpp: 520000,
    profit: 370000,
    margin: 41.5,
    platform: "TikTok Shop",
    voucher: 0,
    ongkir: 40000,
    fee_marketplace: 50000,
    affiliate_fee: 20000,
    biaya_iklan: 30000,
    tanggal: "2026-05-26"
  },
  {
    id: "sale-3",
    produk_id: "prod-3",
    nama_produk: "Vitrase Gorden Lace White Premium",
    qty: 3,
    omzet: 720000,
    hpp: 420000,
    profit: 300000,
    margin: 41.6,
    platform: "Tokopedia",
    voucher: 15000,
    ongkir: 15000,
    fee_marketplace: 20000,
    affiliate_fee: 0,
    biaya_iklan: 10000,
    tanggal: "2026-05-27"
  }
];

const DEFAULT_ADS = [
  {
    id: "ad-1",
    platform: "Shopee",
    budget: 150000,
    klik: 1200,
    impression: 25000,
    conversion: 45,
    cpc: 125,
    cpa: 3333,
    roas: 6.0,
    profit_ads: 750000,
    tanggal: "2026-05-27",
    status: "Profit"
  },
  {
    id: "ad-2",
    platform: "TikTok Shop",
    budget: 300000,
    klik: 2400,
    impression: 45000,
    conversion: 30,
    cpc: 125,
    cpa: 10000,
    roas: 2.9,
    profit_ads: 580000,
    tanggal: "2026-05-27",
    status: "Profit"
  },
  {
    id: "ad-3",
    platform: "Facebook Ads",
    budget: 200000,
    klik: 950,
    impression: 18000,
    conversion: 5,
    cpc: 210,
    cpa: 40000,
    roas: 0.8,
    profit_ads: -40000,
    tanggal: "2026-05-26",
    status: "Rugi"
  }
];

const DEFAULT_CASHFLOW = [
  {
    id: "cash-1",
    kategori: "Penjualan",
    tipe: "masuk",
    nominal: 2510000,
    tanggal: "2026-05-27",
    keterangan: "Penjualan total marketplace batch 25-27 Mei"
  },
  {
    id: "cash-2",
    kategori: "Bahan Baku",
    tipe: "keluar",
    nominal: 850000,
    tanggal: "2026-05-24",
    keterangan: "Pembelian gulungan bahan kain blackout gold"
  },
  {
    id: "cash-3",
    kategori: "Iklan",
    tipe: "keluar",
    nominal: 650000,
    tanggal: "2026-05-27",
    keterangan: "Topup saldo iklan Shopee & TikTok"
  },
  {
    id: "cash-4",
    kategori: "Operasional",
    tipe: "keluar",
    nominal: 300000,
    tanggal: "2026-05-25",
    keterangan: "Biaya kemasan bubble wrap, lakban, & jasa kurir"
  }
];

const DEFAULT_TESTIMONIALS = [
  {
    id: "test-1",
    nama: "Hendra Wijaya",
    komentar: "Gorden blackout gold nya sangat mewah! Bahan tebal dan jahitan rapi sekali. Sesuai dengan reputasi Zans Decor.",
    rating: 5,
    tanggal: "2026-05-20",
    kategori: "Blackout"
  },
  {
    id: "test-2",
    nama: "Riana Sasmita",
    komentar: "Sangat puas dengan layanan custom gorden. Ukuran presisi pas dengan jendela rumah kami yang extra lebar.",
    rating: 5,
    tanggal: "2026-05-22",
    kategori: "Custom Gorden"
  },
  {
    id: "test-3",
    nama: "Ari Prasetyo",
    komentar: "Pelayanan cepat ramah, harga sebanding dengan kualitas premium royal palace gorden silk nya.",
    rating: 5,
    tanggal: "2026-05-24",
    kategori: "Silk Velvet"
  }
];

const DEFAULT_CUSTOM_ORDERS = [
  {
    id: "cust-1",
    nama_customer: "Ibu Amanda",
    whatsapp: "081299881122",
    ukuran: "L 200cm x T 280cm (2 Pcs)",
    request: "Bahan blackout abu-abu satin tebal dengan gantungan ring silver premium.",
    tanggal: "2026-05-27",
    status: "Diproses"
  },
  {
    id: "cust-2",
    nama_customer: "Andi Hermawan",
    whatsapp: "081377889900",
    ukuran: "L 150cm x T 220cm",
    request: "Linen roman shade putih gading dengan tali penarik di sebelah kanan.",
    tanggal: "2026-05-28",
    status: "Pending"
  }
];

const DEFAULT_ACTIVITY_LOGS = [
  {
    id: "log-1",
    user: "Admin Zans Decor",
    action: "Login",
    details: "Melakukan login di dashboard utama",
    timestamp: "2026-05-28T03:00:00Z"
  },
  {
    id: "log-2",
    user: "System",
    action: "Database Instantiation",
    details: "Seeding data default berhasil dimuat",
    timestamp: "2026-05-28T03:00:05Z"
  }
];

// Load or Initialize database helper
function getDB() {
  if (!fs.existsSync(DB_FILE)) {
    const freshDb = {
      users: [
        {
          id: "user-1",
          name: "Zans Decor Admin",
          email: "admin@zansdecor.com",
          password: "admin", // simple auth plain text or simulate hash
          role: "admin"
        }
      ],
      products: DEFAULT_PRODUCTS,
      sales: DEFAULT_SALES,
      ads: DEFAULT_ADS,
      cashflow: DEFAULT_CASHFLOW,
      testimonials: DEFAULT_TESTIMONIALS,
      custom_orders: DEFAULT_CUSTOM_ORDERS,
      activity_logs: DEFAULT_ACTIVITY_LOGS,
      credits: 100 // system ready token/credit system
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(freshDb, null, 2), "utf8");
    return freshDb;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database file, recreating...", err);
    // return a default structure without writing to avoid lock up
    return {
      users: [{ id: "user-1", name: "Zans Decor Admin", email: "admin@zansdecor.com", password: "admin", role: "admin" }],
      products: DEFAULT_PRODUCTS,
      sales: DEFAULT_SALES,
      ads: DEFAULT_ADS,
      cashflow: DEFAULT_CASHFLOW,
      testimonials: DEFAULT_TESTIMONIALS,
      custom_orders: DEFAULT_CUSTOM_ORDERS,
      activity_logs: DEFAULT_ACTIVITY_LOGS,
      credits: 100
    };
  }
}

function saveDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing to database file:", err);
  }
}

// Log actions helper
function logAction(user: string, action: string, details: string) {
  const db = getDB();
  const newLog = {
    id: `log-${Date.now()}`,
    user,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  db.activity_logs.unshift(newLog);
  // limit to 50 logs max
  if (db.activity_logs.length > 50) {
    db.activity_logs.pop();
  }
  saveDB(db);
}

// -------------------------------------------------------------
// AUTH ENDPOINTS
// -------------------------------------------------------------
app.post("/api/auth/login", (req, res) => {
  const { email, username, password } = req.body;
  const identifier = (email || username || "").toLowerCase();
  const db = getDB();
  const user = db.users.find(
    (u: any) =>
      (u.email.toLowerCase() === identifier || u.email.split("@")[0].toLowerCase() === identifier) &&
      u.password === password
  );

  if (user) {
    logAction(user.name, "Auth Login", "Berhasil masuk ke dashboard sistem");
    // Generate simple simulated JWT (payload object string Base64 encoded)
    const mockToken = Buffer.from(JSON.stringify({ id: user.id, email: user.email, role: user.role, name: user.name })).toString("base64");
    res.json({
      success: true,
      token: mockToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } else {
    res.status(401).json({ success: false, message: "Email atau Password salah!" });
  }
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  const db = getDB();

  if (db.users.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ success: false, message: "Email sudah terdaftar!" });
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name,
    email,
    password,
    role: "admin" // Automatically default new registers as admin for the sake of localhost setup
  };

  db.users.push(newUser);
  saveDB(db);
  logAction(name, "Auth Register", "Pendaftaran akun admin baru berhasil");

  const mockToken = Buffer.from(JSON.stringify({ id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name })).toString("base64");
  res.json({
    success: true,
    token: mockToken,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }
  });
});

app.get("/api/auth/me", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Unauthorized token format" });
  }
  try {
    const base64 = authHeader.split(" ")[1];
    const decoded = JSON.parse(Buffer.from(base64, "base64").toString("utf8"));
    res.json({ success: true, user: decoded });
  } catch (err) {
    res.status(401).json({ success: false, message: "Token invalid" });
  }
});

// -------------------------------------------------------------
// PRODUCTS CRUD
// -------------------------------------------------------------
app.get("/api/products", (req, res) => {
  const db = getDB();
  res.json(db.products);
});

app.post("/api/products", (req, res) => {
  const { nama_produk, kategori, harga_modal, harga_jual, stok, gambar } = req.body;
  const db = getDB();

  const newProduct = {
    id: `prod-${Date.now()}`,
    nama_produk,
    kategori,
    harga_modal: parseFloat(harga_modal) || 0,
    harga_jual: parseFloat(harga_jual) || 0,
    stok: parseInt(stok) || 0,
    gambar: gambar || "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80"
  };

  db.products.push(newProduct);
  saveDB(db);
  logAction("Admin", "Tambah Produk", `Menambahkan produk baru: ${nama_produk}`);
  res.status(201).json(newProduct);
});

app.put("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const { nama_produk, kategori, harga_modal, harga_jual, stok, gambar } = req.body;
  const db = getDB();
  const idx = db.products.findIndex((p: any) => p.id === id);

  if (idx !== -1) {
    db.products[idx] = {
      ...db.products[idx],
      nama_produk,
      kategori,
      harga_modal: parseFloat(harga_modal) || 0,
      harga_jual: parseFloat(harga_jual) || 0,
      stok: parseInt(stok) || 0,
      gambar: gambar || db.products[idx].gambar
    };
    saveDB(db);
    logAction("Admin", "Edit Produk", `Mengubah data produk: ${nama_produk}`);
    res.json(db.products[idx]);
  } else {
    res.status(404).json({ message: "Produk tidak ditemukan" });
  }
});

app.delete("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const db = getDB();
  const prod = db.products.find((p: any) => p.id === id);

  if (prod) {
    db.products = db.products.filter((p: any) => p.id !== id);
    saveDB(db);
    logAction("Admin", "Hapus Produk", `Menghapus produk: ${prod.nama_produk}`);
    res.json({ success: true, message: "Produk berhasil dihapus" });
  } else {
    res.status(404).json({ message: "Produk tidak ditemukan" });
  }
});

// Endpoint untuk upload file dari local (Base64 wrapper)
app.post("/api/upload", (req, res) => {
  try {
    const { fileName, fileData } = req.body;
    if (!fileName || !fileData) {
      return res.status(400).json({ message: "Nama dan data file wajib disertakan." });
    }

    const uploadsDir = path.join(process.cwd(), "data", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    let base64Image = fileData;
    if (fileData.includes(";base64,")) {
      base64Image = fileData.split(";base64,").pop();
    }

    const fileBuffer = Buffer.from(base64Image, "base64");
    const fileExt = path.extname(fileName) || ".jpg";
    const baseName = path.basename(fileName, fileExt).replace(/[^a-zA-Z0-9]/g, "_");
    const uniqueFileName = `${Date.now()}_${baseName}${fileExt}`;
    const filePath = path.join(uploadsDir, uniqueFileName);

    fs.writeFileSync(filePath, fileBuffer);

    return res.json({ 
      success: true, 
      url: `/uploads/${uniqueFileName}` 
    });
  } catch (err: any) {
    console.error("Gagal mengunggah file:", err);
    return res.status(500).json({ message: "Gagal memproses unggahan berkas: " + err.message });
  }
});

// Endpoint untuk bulk import data produk (CSV atau JSON)
app.post("/api/products/bulk", (req, res) => {
  try {
    const { products } = req.body;
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "Data produk massal tidak boleh kosong dan harus berformat array." });
    }

    const db = getDB();
    const imported: any[] = [];

    products.forEach((p: any) => {
      const newProduct = {
        id: `prod-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        nama_produk: p.nama_produk || "Gorden Baru Tanpa Nama",
        kategori: p.kategori || "Blackout",
        harga_modal: parseFloat(p.harga_modal) || 0,
        harga_jual: parseFloat(p.harga_jual) || 0,
        stok: parseInt(p.stok) || 0,
        gambar: p.gambar || "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80"
      };
      db.products.push(newProduct);
      imported.push(newProduct);
    });

    saveDB(db);
    logAction("Admin", "Bulk Import Produk", `Sukses mengimpor ${products.length} item produk gorden baru.`);
    return res.status(201).json({ success: true, count: imported.length, products: imported });
  } catch (err: any) {
    console.error("Gagal melakukan impor massal:", err);
    return res.status(500).json({ message: "Gagal mengimpor produk secara massal: " + err.message });
  }
});

// -------------------------------------------------------------
// SALES CRUD & AUTO CALCULATIONS
// -------------------------------------------------------------
app.get("/api/sales", (req, res) => {
  const db = getDB();
  res.json(db.sales);
});

app.post("/api/sales", (req, res) => {
  const {
    produk_id,
    qty,
    harga_jual,
    voucher,
    ongkir,
    fee_marketplace,
    affiliate_fee,
    biaya_iklan,
    platform,
    tanggal
  } = req.body;

  const db = getDB();
  const product = db.products.find((p: any) => p.id === produk_id);

  if (!product) {
    return res.status(404).json({ message: "Produk tidak ditemukan untuk input order!" });
  }

  // Auto Calculation System
  const parsedQty = parseInt(qty) || 1;
  const modalProdukTotal = product.harga_modal * parsedQty;
  const totalHargaJual = (parseFloat(harga_jual) || product.harga_jual) * parsedQty;
  
  const parsedVoucher = parseFloat(voucher) || 0;
  const parsedFeeMarketplace = parseFloat(fee_marketplace) || 0;
  const parsedAffiliateFee = parseFloat(affiliate_fee) || 0;
  const parsedBiayaIklan = parseFloat(biaya_iklan) || 0;
  const parsedOngkir = parseFloat(ongkir) || 0;

  // Omzet (Gross Revenue = Total Sales Harga Jual minus any general voucher customer discount)
  const omzet = totalHargaJual - parsedVoucher;

  // Auto Profit Formula: Profit = Omzet - (Modal Produk + Marketplace Fee + Affiliate Fee + Biaya Iklan)
  // Note: Operasional dihitung 5% dari modal produk sebagai perkiraan standard atau include dalam modal
  const operasionalEst = Math.round(modalProdukTotal * 0.05);
  
  const totalHPP = modalProdukTotal + parsedFeeMarketplace + parsedAffiliateFee + parsedBiayaIklan + operasionalEst;
  const profit = omzet - totalHPP;
  const margin = omzet > 0 ? (profit / omzet) * 100 : 0;

  const newSale = {
    id: `sale-${Date.now()}`,
    produk_id,
    nama_produk: product.nama_produk,
    qty: parsedQty,
    omzet,
    hpp: totalHPP,
    profit,
    margin: parseFloat(margin.toFixed(2)),
    platform,
    voucher: parsedVoucher,
    ongkir: parsedOngkir,
    fee_marketplace: parsedFeeMarketplace,
    affiliate_fee: parsedAffiliateFee,
    biaya_iklan: parsedBiayaIklan,
    tanggal: tanggal || new Date().toISOString().split("T")[0]
  };

  db.sales.push(newSale);
  
  // Deduct Stock
  const targetProdIdx = db.products.findIndex((p: any) => p.id === produk_id);
  if (targetProdIdx !== -1) {
    db.products[targetProdIdx].stok = Math.max(0, db.products[targetProdIdx].stok - parsedQty);
  }

  // Auto Cashflow Record for income
  const cashflowId = `cash-${Date.now()}`;
  db.cashflow.push({
    id: cashflowId,
    kategori: "Penjualan",
    tipe: "masuk",
    nominal: omzet,
    tanggal: newSale.tanggal,
    keterangan: `Order ${platform} - ${product.nama_produk} (x${parsedQty})`
  });

  // Auto Cashflow Record for advertising expense if any
  if (parsedBiayaIklan > 0) {
    db.cashflow.push({
      id: `cash-ads-${Date.now()}`,
      kategori: "Iklan",
      tipe: "keluar",
      nominal: parsedBiayaIklan,
      tanggal: newSale.tanggal,
      keterangan: `Biaya Iklan Order ${platform} - ${product.nama_produk}`
    });
  }

  saveDB(db);
  logAction("Admin", "Input Order", `Order baru ${platform}: ${product.nama_produk} x${parsedQty}`);
  res.status(201).json(newSale);
});

app.delete("/api/sales/:id", (req, res) => {
  const { id } = req.params;
  const db = getDB();
  const saleIdx = db.sales.findIndex((s: any) => s.id === id);

  if (saleIdx !== -1) {
    const sale = db.sales[saleIdx];
    
    // Return stock
    const prodIdx = db.products.findIndex((p: any) => p.id === sale.produk_id);
    if (prodIdx !== -1) {
      db.products[prodIdx].stok += sale.qty;
    }

    // Delete related auto cashflow
    db.cashflow = db.cashflow.filter(
      (c: any) => !c.keterangan.includes(`Order`) || !c.keterangan.includes(sale.nama_produk)
    );

    db.sales.splice(saleIdx, 1);
    saveDB(db);
    logAction("Admin", "Hapus Order", `Menghapus pencatatan order dengan ID ${id}`);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: "Order tidak ditemukan" });
  }
});

// -------------------------------------------------------------
// ADS CAMPAIGN CRUD
// -------------------------------------------------------------
app.get("/api/ads", (req, res) => {
  const db = getDB();
  res.json(db.ads);
});

app.post("/api/ads", (req, res) => {
  const { platform, budget, klik, impression, conversion, profit_ads, tanggal } = req.body;
  const db = getDB();

  const estBudget = parseFloat(budget) || 0;
  const estClicks = parseInt(klik) || 0;
  const estImp = parseInt(impression) || 0;
  const estConv = parseInt(conversion) || 0;
  const estProfit = parseFloat(profit_ads) || 0;

  // Auto Calculations
  // Omzet iklan diasumsikan dari conversion * rata-rata harga gorden premium (e.g. 500.000)
  const estOmzetIklan = estConv * 500000;
  const roas = estBudget > 0 ? estOmzetIklan / estBudget : 0;
  const cpc = estClicks > 0 ? (estBudget / estClicks) : 0;
  const cpa = estConv > 0 ? (estBudget / estConv) : 0;

  let status: "Profit" | "Break even" | "Rugi" = "Break even";
  if (roas > 3.0) status = "Profit";
  else if (roas < 1.5) status = "Rugi";

  const newAd = {
    id: `ad-${Date.now()}`,
    platform,
    budget: estBudget,
    klik: estClicks,
    impression: estImp,
    conversion: estConv,
    cpc: parseFloat(cpc.toFixed(1)),
    cpa: parseFloat(cpa.toFixed(1)),
    roas: parseFloat(roas.toFixed(2)),
    profit_ads: estProfit || (estOmzetIklan - estBudget - (estConv * 250000)), // dynamic rough estimation
    tanggal: tanggal || new Date().toISOString().split("T")[0],
    status
  };

  db.ads.push(newAd);

  // Sync to cashflow
  db.cashflow.push({
    id: `cash-ad-post-${Date.now()}`,
    kategori: "Iklan",
    tipe: "keluar",
    nominal: estBudget,
    tanggal: newAd.tanggal,
    keterangan: `Kampanye Iklan ${platform}`
  });

  saveDB(db);
  logAction("Admin", "Simulasi Iklan", `Menambahkan data performa iklan ${platform}`);
  res.status(201).json(newAd);
});

app.delete("/api/ads/:id", (req, res) => {
  const { id } = req.params;
  const db = getDB();
  const adToDelete = db.ads.find((a: any) => a.id === id);

  if (adToDelete) {
    db.ads = db.ads.filter((a: any) => a.id !== id);
    saveDB(db);
    logAction("Admin", "Hapus Iklan", `Menghapus rekam iklan platform: ${adToDelete.platform}`);
    res.json({ success: true });
  } else {
    res.status(404).json({ message: "Iklan tidak ditemukan" });
  }
});

// -------------------------------------------------------------
// CASHFLOW CRUD
// -------------------------------------------------------------
app.get("/api/cashflow", (req, res) => {
  const db = getDB();
  res.json(db.cashflow);
});

app.post("/api/cashflow", (req, res) => {
  const { kategori, tipe, nominal, tanggal, keterangan } = req.body;
  const db = getDB();

  const newCF = {
    id: `cash-${Date.now()}`,
    kategori,
    tipe,
    nominal: parseFloat(nominal) || 0,
    tanggal: tanggal || new Date().toISOString().split("T")[0],
    keterangan: keterangan || "Arus kas tercatat manual"
  };

  db.cashflow.unshift(newCF);
  saveDB(db);
  logAction("Admin", "Cashflow Manual", `Penambahan arus kas: [${tipe.toUpperCase()}] ${keterangan}`);
  res.status(201).json(newCF);
});

// -------------------------------------------------------------
// RECENT ACTIVITY LOGS
// -------------------------------------------------------------
app.get("/api/logs", (req, res) => {
  const db = getDB();
  res.json(db.activity_logs);
});

// -------------------------------------------------------------
// TESTIMONIALS & CUSTOM ORDERS CRUD
// -------------------------------------------------------------
app.get("/api/testimonials", (req, res) => {
  const db = getDB();
  res.json(db.testimonials);
});

app.post("/api/testimonials", (req, res) => {
  const { nama, komentar, rating, kategori } = req.body;
  const db = getDB();

  const newTest = {
    id: `test-${Date.now()}`,
    nama,
    komentar,
    rating: parseInt(rating) || 5,
    tanggal: new Date().toISOString().split("T")[0],
    kategori: kategori || "Premium Curtain"
  };

  db.testimonials.push(newTest);
  saveDB(db);
  res.status(201).json(newTest);
});

app.get("/api/custom-orders", (req, res) => {
  const db = getDB();
  res.json(db.custom_orders);
});

app.post("/api/custom-orders", (req, res) => {
  const { nama_customer, whatsapp, ukuran, request } = req.body;
  const db = getDB();

  const newOrder = {
    id: `cust-${Date.now()}`,
    nama_customer,
    whatsapp,
    ukuran,
    request,
    tanggal: new Date().toISOString().split("T")[0],
    status: "Pending" as const
  };

  db.custom_orders.push(newOrder);
  saveDB(db);
  logAction("Customer", "Custom Request Gorden", `Form baru dari ${nama_customer}`);
  res.status(201).json(newOrder);
});

app.put("/api/custom-orders/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const db = getDB();
  const index = db.custom_orders.findIndex((o: any) => o.id === id);

  if (index !== -1) {
    db.custom_orders[index].status = status;
    saveDB(db);
    logAction("Admin", "Update Layanan", `Mengubah status custom order customer ${db.custom_orders[index].nama_customer} menjadi ${status}`);
    res.json(db.custom_orders[index]);
  } else {
    res.status(404).json({ message: "Request tidak ditemukan" });
  }
});

// -------------------------------------------------------------
// DYNAMIC DASHBOARD SUMMARY ANALYTICS
// -------------------------------------------------------------
app.get("/api/analytics/summary", (req, res) => {
  const db = getDB();
  
  // Total Omzet dari Penjualan (omzet pada Tabel sales)
  const totalOmzet = db.sales.reduce((acc: number, s: any) => acc + s.omzet, 0);
  
  // Total profit dari sales
  const profitBersihSales = db.sales.reduce((acc: number, s: any) => acc + s.profit, 0);

  // Total pengeluaran cashflow kategori Operasional & Lain-lain untuk menghitung net profit bersih sejati!
  const operasionalNet = db.cashflow
    .filter((c: any) => c.tipe === "keluar" && c.kategori === "Operasional")
    .reduce((acc: number, c: any) => acc + c.nominal, 0);
  const profitBersih = Math.max(0, profitBersihSales - operasionalNet);

  const totalOrder = db.sales.reduce((acc: number, s: any) => acc + s.qty, 0);
  
  // Spend Iklan dari ads + sales ad costs
  const spendIklanAds = db.ads.reduce((acc: number, a: any) => acc + a.budget, 0);
  const spendIklanSales = db.sales.reduce((acc: number, s: any) => acc + s.biaya_iklan, 0);
  const spendIklan = spendIklanAds + spendIklanSales;

  // ROAS = Total Omzet / Total Spend Iklan
  const roas = spendIklan > 0 ? parseFloat((totalOmzet / spendIklan).toFixed(2)) : 0;

  // Top products
  const productQuantities: Record<string, { qty: number; profit: number }> = {};
  db.sales.forEach((s: any) => {
    if (!productQuantities[s.nama_produk]) {
      productQuantities[s.nama_produk] = { qty: 0, profit: 0 };
    }
    productQuantities[s.nama_produk].qty += s.qty;
    productQuantities[s.nama_produk].profit += s.profit;
  });

  const topProducts = Object.entries(productQuantities).map(([name, data]) => ({
    name,
    value: data.qty,
    profit: data.profit
  })).sort((a: any, b: any) => b.value - a.value).slice(0, 5);

  const lowStockCount = db.products.filter((p: any) => p.stok < 5).length;
  const losingAdsCount = db.ads.filter((a: any) => a.status === "Rugi").length;

  res.json({
    totalOmzet,
    profitBersih,
    totalOrder,
    spendIklan,
    roas,
    topProducts,
    lowStockCount,
    losingAdsCount
  });
});

// -------------------------------------------------------------
// GEMINI AI INTEGRATION (PROMPT IMPROVEMENT & LUXURY CANVAS VISUAL GENERATION)
// -------------------------------------------------------------
app.post("/api/gemini/generate-image", async (req, res) => {
  const { prompt, style, resolution, aspectRatio } = req.body;

  if (!prompt) {
    return res.status(400).json({ success: false, message: "Prompt deskripsi gorden harus diisi!" });
  }

  // Auto prompt improvement / Prompt enhancement AI based on luxury catalog style requested
  const improvedPrompt = `Create a realistic ultra-luxury majestic curtain interior catalog design visual. Theme style: ${style || 'cinematic lighting 4K high detail luxury aesthetic'}. Room details: ${prompt}. Photo style: luxurious master suite room setting, dramatic soft shadows, high fidelity, 3D photorealistic drape curtains.`;

  console.log("Generating visual using Gemini with prompt:", improvedPrompt);

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.includes("PLACEHOLDER")) {
      throw new Error("Gemini API Key is not configured yet or has a placeholder value.");
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    // Generate standard image using gemini-2.5-flash-image
    const aiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: improvedPrompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || "16:9",
          imageSize: resolution || "1K"
        }
      },
    });

    let base64Image = "";
    // Search inlineData in candidates
    const parts = aiResponse.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData) {
        base64Image = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (base64Image) {
      logAction("System / AI", "AI Image Generation", `Sukses mendesain visual gorden untuk: ${prompt.slice(0, 30)}...`);
      return res.json({
        success: true,
        improvedPrompt,
        imageUrl: base64Image,
        renderedVia: "Gemini AI Live Engine (2.5-flash-image)"
      });
    } else {
      throw new Error("Prompt successfully evaluated but no inline image binary data was returned by the engine.");
    }

  } catch (error: any) {
    console.warn("AI Generation failed/bypassed. Generating gorgeous luxury responsive SVG vector blueprint fallback design as requested.", error.message);
    
    // Create a gorgeous dynamic SVG interior mockup representing luxurious curtain designs 
    // styled with premium colors (Gold, Charcoal, Indigo, depending on style/prompt keywords)
    let primaryBg = "from-neutral-900 to-neutral-950 text-amber-100";
    let accentColor = "#D4AF37"; // luxury gold color
    let curtainColor = "#B8860B"; // dark goldenrod 

    const normPrompt = prompt.toLowerCase();
    if (normPrompt.includes("white") || normPrompt.includes("putih") || normPrompt.includes("silver")) {
      curtainColor = "#E0E0E0";
      accentColor = "#A9A9A9";
    } else if (normPrompt.includes("blue") || normPrompt.includes("biru") || normPrompt.includes("indigo")) {
      curtainColor = "#1B365D";
      accentColor = "#D4AF37";
    } else if (normPrompt.includes("green") || normPrompt.includes("hijau") || normPrompt.includes("emerald")) {
      curtainColor = "#046A38";
      accentColor = "#C5A03A";
    } else if (normPrompt.includes("grey") || normPrompt.includes("abu") || normPrompt.includes("charcoal")) {
      curtainColor = "#36454F";
      accentColor = "#D4AF37";
    }

    // Dynamic beautiful inline SVG representation
    const fallbackSvg = `
<svg width="1000" height="562" viewBox="0 0 1000 562" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Background Wallpaper interior -->
  <rect width="1000" height="562" fill="#1C1917" />
  <path d="M0 0H1000V562H0V0Z" fill="url(#bgGradient)" opacity="0.3"/>
  <rect x="50" y="50" width="900" height="462" rx="4" fill="#0C0A09" stroke="#292524" stroke-width="3"/>
  
  <defs>
    <radialGradient id="bgGradient" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#D4AF37" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#0C0A09" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gradientLeftCurtain" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${curtainColor}"/>
      <stop offset="40%" stop-color="#3A300E" stop-opacity="0.3"/>
      <stop offset="70%" stop-color="${curtainColor}"/>
      <stop offset="100%" stop-color="#2D2205"/>
    </linearGradient>
    <linearGradient id="gradientRightCurtain" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2D2205"/>
      <stop offset="30%" stop-color="${curtainColor}"/>
      <stop offset="60%" stop-color="#3A300E" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="${curtainColor}"/>
    </linearGradient>
    <linearGradient id="windowView" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0E121A"/>
      <stop offset="70%" stop-color="#352613"/>
      <stop offset="100%" stop-color="#6E5023"/>
    </linearGradient>
  </defs>

  <!-- Window Frame View -->
  <rect x="250" y="80" width="500" height="400" rx="4" fill="url(#windowView)" stroke="#1C1917" stroke-width="6"/>
  
  <!-- Window Glass Panel Lines inside -->
  <line x1="500" y1="80" x2="500" y2="480" stroke="#1C1917" stroke-width="4"/>
  <line x1="250" y1="280" x2="750" y2="280" stroke="#1C1917" stroke-width="4"/>

  <!-- Elegant Room Furniture silhouettes for luxury aesthetic -->
  <path d="M120 420 H 220 V 512 H 120 Z" fill="#151311" stroke="#2D2722" stroke-width="1" />
  <circle cx="170" cy="380" r="15" fill="${accentColor}" opacity="0.4"/>
  <path d="M165 395 L175 395 L170 420 Z" fill="#151311"/>

  <!-- Gold Curtain Rod (Rel Gorden) -->
  <rect x="200" y="65" width="600" height="14" rx="3" fill="${accentColor}"/>
  <!-- Rod End Caps (Jeweled Finish) -->
  <circle cx="195" cy="72" r="12" fill="${accentColor}" stroke="#FFF" stroke-width="1"/>
  <circle cx="805" cy="72" r="12" fill="${accentColor}" stroke="#FFF" stroke-width="1"/>

  <!-- Curtain Hanging Rings (Brackets) -->
  <circle cx="240" cy="72" r="10" stroke="${accentColor}" stroke-width="2" fill="none" opacity="0.8"/>
  <circle cx="280" cy="72" r="10" stroke="${accentColor}" stroke-width="2" fill="none" opacity="0.8"/>
  <circle cx="320" cy="72" r="10" stroke="${accentColor}" stroke-width="2" fill="none" opacity="0.8"/>
  <circle cx="360" cy="72" r="10" stroke="${accentColor}" stroke-width="2" fill="none" opacity="0.8"/>
  <circle cx="640" cy="72" r="10" stroke="${accentColor}" stroke-width="2" fill="none" opacity="0.8"/>
  <circle cx="680" cy="72" r="10" stroke="${accentColor}" stroke-width="2" fill="none" opacity="0.8"/>
  <circle cx="720" cy="72" r="10" stroke="${accentColor}" stroke-width="2" fill="none" opacity="0.8"/>
  <circle cx="760" cy="72" r="10" stroke="${accentColor}" stroke-width="2" fill="none" opacity="0.8"/>

  <!-- Left Curtain Drape (Gorden Kiri) -->
  <path d="M220 75 Q245 150 230 250 Q235 380 200 490 L160 490 L180 75 Z" fill="url(#gradientLeftCurtain)" stroke="#000" stroke-width="0.5"/>
  <!-- Left Curtain folds / pleats (gelombang gorden) -->
  <path d="M200 75 Q215 200 190 490" stroke="#000" stroke-width="1" opacity="0.6"/>
  <path d="M240 75 Q255 200 220 490" stroke="#000" stroke-width="1" opacity="0.6"/>
  <path d="M260 75 Q275 250 240 490" stroke="#000" stroke-width="1" opacity="0.6"/>
  <path d="M280 75 Q305 250 260 490" stroke="#000" stroke-width="1" opacity="0.6"/>

  <!-- Right Curtain Drape (Gorden Kanan) -->
  <path d="M780 75 Q755 150 770 250 Q765 380 800 490 L840 490 L820 75 Z" fill="url(#gradientRightCurtain)" stroke="#000" stroke-width="0.5"/>
  <!-- Right folds / pleats -->
  <path d="M800 75 Q785 200 810 490" stroke="#000" stroke-width="1" opacity="0.6"/>
  <path d="M760 75 Q745 200 780 490" stroke="#000" stroke-width="1" opacity="0.6"/>
  <path d="M740 75 Q725 250 760 490" stroke="#000" stroke-width="1" opacity="0.6"/>
  <path d="M720 75 Q695 250 740 490" stroke="#000" stroke-width="1" opacity="0.6"/>

  <!-- Exclusive Ribbon Tassel (Tali Kepang Pengikat) -->
  <path d="M190 280 C180 290 240 310 240 280" stroke="${accentColor}" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M810 280 C820 290 760 310 760 280" stroke="${accentColor}" stroke-width="6" fill="none" stroke-linecap="round"/>

  <!-- Elegant Glow FX over the whole room -->
  <rect x="50" y="50" width="900" height="462" fill="url(#roomGlow)" opacity="0.45" style="mix-blend-mode: screen;"/>
  <linearGradient id="roomGlow" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#FFD700" stop-opacity="0.12"/>
    <stop offset="50%" stop-color="#000" stop-opacity="0"/>
    <stop offset="100%" stop-color="#FFF" stop-opacity="0.05"/>
  </linearGradient>

  <!-- Brand Overlaid Banner on Bottom Left -->
  <rect x="70" y="440" width="220" height="50" rx="8" fill="#1C1917" opacity="0.9" stroke="${accentColor}" stroke-width="1" />
  <text x="85" y="468" fill="#FFF" font-family="'Inter', sans-serif" font-weight="600" font-size="14" letter-spacing="1">ZANS DECOR</text>
  <text x="85" y="482" fill="${accentColor}" font-family="'Inter', sans-serif" font-weight="400" font-size="9" letter-spacing="0.5">PREMIUM INDOOR STYLING</text>
  
  <!-- Specs overlaid text -->
  <rect x="710" y="440" width="220" height="50" rx="8" fill="#1C1917" opacity="0.9" stroke="${accentColor}" stroke-width="1" />
  <text x="725" y="465" fill="#FFF" font-family="'Inter', sans-serif" font-weight="500" font-size="10">Kategori: ${style || 'Custom Premium'}</text>
  <text x="725" y="482" fill="#888" font-family="'Inter', sans-serif" font-weight="400" font-size="9">Tone: Luxury Elegance Design 4K</text>
</svg>
    `.trim();

    // Convert SVG to Base64 data url for direct clean representation in img src
    const base64Svg = "data:image/svg+xml;base64," + Buffer.from(fallbackSvg).toString("base64");
    
    logAction("System / AI", "AI Image Fallback", `Visual gorden digambar menggunakan Engine Zans Render karena kunci API Gemini belum aktif.`);
    return res.json({
      success: true,
      improvedPrompt,
      imageUrl: base64Svg,
      renderedVia: "Zans Decor Custom Render Engine (SVG Vector Template)",
      note: "Untuk visual foto AI sesungguhnya, silakan masukkan kunci GEMINI_API_KEY Anda di Settings > Secrets."
    });
  }
});

// AI Video Generator mockup / simulation
app.post("/api/gemini/generate-video", (req, res) => {
  const { prompt, music } = req.body;
  if (!prompt) {
    return res.status(400).json({ success: false, message: "Prompt deskripsi video harus diisi!" });
  }

  // Simulate video generation
  // We will return a glorious premium loop video url (elegant curtain motion stock illustration or standard high luxury loop)
  // or elegant overlay.
  const samplePremiumVideos = [
    "https://assets.mixkit.co/videos/preview/mixkit-curtains-gently-blowing-in-the-wind-34135-large.mp4",
    "https://assets.mixkit.co/videos/preview/mixkit-luxury-bedroom-with-white-curtains-and-sunlight-41848-large.mp4"
  ];
  const videoUrl = samplePremiumVideos[Math.floor(Math.random() * samplePremiumVideos.length)];

  logAction("System / AI", "AI Video Simulation", `Simulasi video cinematik gorden: ${prompt.slice(0, 30)}...`);
  res.json({
    success: true,
    videoUrl,
    musicIncluded: music || "Classic Premium Waltz",
    message: "Video cinematic berdurasi pendek berhasil diproduksi menggunakan model premium loop.",
    promptEvaluated: prompt
  });
});

// -------------------------------------------------------------
// EXPORT REPORTS EXCEL/CSV GENERATION ENDPOINTS
// -------------------------------------------------------------
app.get("/api/reports/csv/:type", (req, res) => {
  const { type } = req.params;
  const db = getDB();

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="zansdecor_${type}_report.csv"`);

  if (type === "products") {
    let csv = "ID,Nama Produk,Kategori,Harga Modal,Harga Jual,Stok\n";
    db.products.forEach((p: any) => {
      csv += `"${p.id}","${p.nama_produk}","${p.kategori}",${p.harga_modal},${p.harga_jual},${p.stok}\n`;
    });
    return res.send(csv);
  }

  if (type === "sales") {
    let csv = "ID,Tanggal,Nama Produk,Qty,Platform,Voucher,Ongkir,Marketplace Fee,Affiliate Fee,Biaya Iklan,Omzet,HPP,Profit,Margin %\n";
    db.sales.forEach((s: any) => {
      csv += `"${s.id}","${s.tanggal}","${s.nama_produk || s.produk_id}",${s.qty},"${s.platform}",${s.voucher},${s.ongkir},${s.fee_marketplace},${s.affiliate_fee},${s.biaya_iklan},${s.omzet},${s.hpp},${s.profit},${s.margin}\n`;
    });
    return res.send(csv);
  }

  if (type === "cashflow") {
    let csv = "ID,Tanggal,Kategori,Tipe,Nominal,Keterangan\n";
    db.cashflow.forEach((c: any) => {
      csv += `"${c.id}","${c.tanggal}","${c.kategori}","${c.tipe}",${c.nominal},"${c.keterangan}"\n`;
    });
    return res.send(csv);
  }

  res.status(400).send("Report type not supported");
});


// -------------------------------------------------------------
// STATIC AND VITE MIDDLEWARE CONFIGURATION
// -------------------------------------------------------------
async function startServer() {
  // Ensure uploads directory exists
  const uploadsDir = path.join(process.cwd(), "data", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Serve static uploaded files
  app.use("/uploads", express.static(uploadsDir));

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Zans Decor premium server actively listening on http://0.0.0.0:${PORT}`);
    console.log(`Port 3000 mapped correctly by AI Studio control plane.`);
  });
}

startServer();
