/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
}

export interface Product {
  id: string;
  nama_produk: string;
  kategori: string;
  harga_modal: number;
  harga_jual: number;
  stok: number;
  gambar: string;
}

export interface Sale {
  id: string;
  produk_id: string;
  nama_produk?: string;
  qty: number;
  harga_jual?: number;
  omzet: number;
  hpp: number;
  profit: number;
  margin: number;
  tanggal: string;
  platform: 'Shopee' | 'TikTok Shop' | 'Tokopedia' | 'Direct / WhatsApp';
  voucher: number;
  ongkir: number;
  fee_marketplace: number;
  affiliate_fee: number;
  biaya_iklan: number;
}

export interface AdCampaign {
  id: string;
  platform: 'Shopee' | 'TikTok Shop' | 'Tokopedia' | 'Facebook Ads' | 'Instagram Ads';
  budget: number;
  klik: number;
  impression: number;
  conversion: number;
  cpc: number;
  cpa: number;
  roas: number;
  profit_ads: number;
  tanggal: string;
  status: 'Profit' | 'Break even' | 'Rugi';
}

export interface CashflowRecord {
  id: string;
  kategori: 'Penjualan' | 'Bahan Baku' | 'Operasional' | 'Iklan' | 'Lain-lain';
  tipe: 'masuk' | 'keluar';
  nominal: number;
  tanggal: string;
  keterangan: string;
}

export interface Testimonial {
  id: string;
  nama: string;
  komentar: string;
  rating: number;
  tanggal: string;
  kategori: string;
}

export interface CustomOrder {
  id: string;
  nama_customer: string;
  whatsapp: string;
  ukuran: string;
  request: string;
  tanggal: string;
  status: 'Pending' | 'Diproses' | 'Selesai';
}

export interface DashboardStats {
  totalOmzet: number;
  profitBersih: number;
  totalOrder: number;
  spendIklan: number;
  roas: number;
  topProducts: { name: string; value: number; profit: number }[];
  lowStockCount: number;
  losingAdsCount: number;
}

export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  details: string;
  timestamp: string;
}
