-- Zans Decor Premium Curtains SQL Schema
-- Compatible with MySQL (XAMPP localhost)
-- Created: 2026-05-28

CREATE DATABASE IF NOT EXISTS zans_decor;
USE zans_decor;

-- 1. TABLE users
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'admin'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. TABLE products
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_produk VARCHAR(150) NOT NULL,
  kategori VARCHAR(100) NOT NULL,
  harga_modal DECIMAL(12, 2) NOT NULL,
  harga_jual DECIMAL(12, 2) NOT NULL,
  stok INT NOT NULL DEFAULT 0,
  gambar TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. TABLE sales
CREATE TABLE IF NOT EXISTS sales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  produk_id INT NOT NULL,
  qty INT NOT NULL,
  omzet DECIMAL(12, 2) NOT NULL,
  hpp DECIMAL(12, 2) NOT NULL,
  profit DECIMAL(12, 2) NOT NULL,
  margin DECIMAL(5, 2) NOT NULL,
  platform VARCHAR(50) NOT NULL,
  voucher DECIMAL(12, 2) DEFAULT 0.00,
  ongkir DECIMAL(12, 2) DEFAULT 0.00,
  fee_marketplace DECIMAL(12, 2) DEFAULT 0.00,
  affiliate_fee DECIMAL(12, 2) DEFAULT 0.00,
  biaya_iklan DECIMAL(12, 2) DEFAULT 0.00,
  tanggal DATE NOT NULL,
  FOREIGN KEY (produk_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. TABLE ads
CREATE TABLE IF NOT EXISTS ads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  platform VARCHAR(50) NOT NULL,
  budget DECIMAL(12, 2) NOT NULL,
  klik INT DEFAULT 0,
  impression INT DEFAULT 0,
  conversion INT DEFAULT 0,
  cpc DECIMAL(10, 2) DEFAULT 0.00,
  cpa DECIMAL(10, 2) DEFAULT 0.00,
  roas DECIMAL(5, 2) DEFAULT 0.00,
  profit_ads DECIMAL(12, 2) DEFAULT 0.00,
  tanggal DATE NOT NULL,
  status VARCHAR(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. TABLE cashflow
CREATE TABLE IF NOT EXISTS cashflow (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kategori VARCHAR(100) NOT NULL,
  tipe VARCHAR(20) NOT NULL, -- 'masuk' or 'keluar'
  nominal DECIMAL(12, 2) NOT NULL,
  tanggal DATE NOT NULL,
  keterangan TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. TABLE testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(150) NOT NULL,
  komentar TEXT NOT NULL,
  rating INT DEFAULT 5,
  tanggal DATE NOT NULL,
  kategori VARCHAR(50) DEFAULT 'Premium Curtain'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. TABLE custom_orders
CREATE TABLE IF NOT EXISTS custom_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_customer VARCHAR(150) NOT NULL,
  whatsapp VARCHAR(30) NOT NULL,
  ukuran VARCHAR(100) NOT NULL,
  request TEXT,
  tanggal DATE NOT NULL,
  status VARCHAR(30) DEFAULT 'Pending'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed default user (password is: admin123)
-- In production, the password should be hashed with bcrypt.
INSERT INTO users (name, email, password, role) VALUES 
('Zans Decor Admin', 'admin@zansdecor.com', '$2b$10$pLODR7sV/S9mIDM8a0.KpeW88K/6J6M96v7I4A6o/fQvVvA.xS2Z2', 'admin')
ON DUPLICATE KEY UPDATE id=id;

-- Seed default products
INSERT INTO products (nama_produk, kategori, harga_modal, harga_jual, stok, gambar) VALUES
('Gorden Blackout Minimalis Gold Accent', 'Blackout', 250000, 450000, 15, 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'),
('Gorden Silk Premium Royal Palace', 'Silk Velvet', 450000, 890000, 8, 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&w=800&q=80'),
('Vitrase Gorden Lace White Premium', 'Vitrase', 120000, 240000, 25, 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80'),
('Gorden Roman Shade Luxury Linen', 'Roman Shade', 180000, 350000, 12, 'https://images.unsplash.com/photo-1615876234886-fd9a39faa97f?auto=format&fit=crop&w=800&q=80')
ON DUPLICATE KEY UPDATE id=id;
