/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Sale, Product } from "../types";
import { Plus, ShoppingCart, Trash2, ShieldCheck, Download, Calendar, ExternalLink, HelpCircle } from "lucide-react";

interface OrdersModuleProps {
  sales: Sale[];
  products: Product[];
  onAddSale: (sale: Partial<Sale>) => Promise<void>;
  onDeleteSale: (id: string) => Promise<void>;
}

export default function OrdersModule({ sales, products, onAddSale, onDeleteSale }: OrdersModuleProps) {
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [qty, setQty] = useState<number>(1);
  const [hargaJual, setHargaJual] = useState<number>(450000);
  const [voucher, setVoucher] = useState<number>(0);
  const [ongkir, setOngkir] = useState<number>(0);
  const [feeMarketplace, setFeeMarketplace] = useState<number>(15000);
  const [affiliateFee, setAffiliateFee] = useState<number>(0);
  const [biayaIklan, setBiayaIklan] = useState<number>(20000);
  const [platform, setPlatform] = useState<'Shopee' | 'TikTok Shop' | 'Tokopedia' | 'Direct / WhatsApp'>('Shopee');
  const [tanggal, setTanggal] = useState<string>(new Date().toISOString().split("T")[0]);

  const [loading, setLoading] = useState<boolean>(false);
  const [computedStats, setComputedStats] = useState({ omzet: 0, hpp: 0, profit: 0, margin: 0 });

  // Update Harga Jual, Fee Marketplace based on selected product and platform defaults to make life easy
  useEffect(() => {
    if (selectedProductId) {
      const prod = products.find((p) => p.id === selectedProductId);
      if (prod) {
        setHargaJual(prod.harga_jual);
        // default commission fees per platform
        if (platform === "Shopee") {
          setFeeMarketplace(Math.round(prod.harga_jual * 0.06 * qty)); // 6% fee
          setBiayaIklan(15000 * qty);
        } else if (platform === "TikTok Shop") {
          setFeeMarketplace(Math.round(prod.harga_jual * 0.05 * qty)); // 5% fee
          setBiayaIklan(25000 * qty);
        } else if (platform === "Tokopedia") {
          setFeeMarketplace(Math.round(prod.harga_jual * 0.04 * qty)); // 4% fee
          setBiayaIklan(10000 * qty);
        } else {
          setFeeMarketplace(0);
          setBiayaIklan(0);
        }
      }
    } else if (products.length > 0) {
      setSelectedProductId(products[0].id);
    }
  }, [selectedProductId, platform, qty, products]);

  // Compute live preview metrics for the interactive form
  useEffect(() => {
    if (!selectedProductId) return;
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) return;

    const modalBahanTotal = prod.harga_modal * qty;
    const totalHargaJual = hargaJual * qty;
    const omzet = totalHargaJual - voucher;
    
    const operasionalEst = Math.round(modalBahanTotal * 0.05);
    const totalHPP = modalBahanTotal + feeMarketplace + affiliateFee + biayaIklan + operasionalEst;
    const profit = omzet - totalHPP;
    const margin = omzet > 0 ? (profit / omzet) * 100 : 0;

    setComputedStats({
      omzet,
      hpp: totalHPP,
      profit,
      margin: parseFloat(margin.toFixed(1))
    });
  }, [selectedProductId, qty, hargaJual, voucher, feeMarketplace, affiliateFee, biayaIklan, platform]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;
    setLoading(true);

    try {
      await onAddSale({
        produk_id: selectedProductId,
        qty,
        harga_jual: hargaJual,
        voucher,
        ongkir,
        fee_marketplace: feeMarketplace,
        affiliate_fee: affiliateFee,
        biaya_iklan: biayaIklan,
        platform,
        tanggal
      });
      // reset standard counts
      setQty(1);
      setVoucher(0);
      setOngkir(0);
      setAffiliateFee(0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="orders-page" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-[#D4AF37]" />
            Order Marketplace & Profit System
          </h1>
          <p className="text-sm text-neutral-400">
            Penghitungan omzet, estimasi HPP terintegrasi, komisi, dan margin otomatis per order gorden.
          </p>
        </div>

        <button
          onClick={() => window.open("/api/reports/csv/sales")}
          className="text-white border border-white/10 hover:border-[#D4AF37]/50 bg-[#0A0A0A] transition-colors rounded-xl text-xs py-2 px-3.5 flex items-center gap-1.5 cursor-pointer w-fit shadow"
        >
          <Download className="w-4 h-4 text-[#D4AF37]" /> Export Order CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
        {/* Order Intake Form Column */}
        <div className="lg:col-span-5 bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-5 h-fit shadow-lg">
          <h3 className="text-sm font-serif font-bold text-[#D4AF37] border-b border-white/5 pb-3 uppercase tracking-wider">
            Form Rekam Order Gorden
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Pilih Gorden Terjual
              </label>
              <select
                required
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama_produk} (Stok: {p.stok} | HPP: Rp {p.harga_modal.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Platform
                </label>
                <select
                  value={platform}
                  onChange={(e: any) => setPlatform(e.target.value)}
                  className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="Shopee">Shopee</option>
                  <option value="TikTok Shop">TikTok Shop</option>
                  <option value="Tokopedia">Tokopedia</option>
                  <option value="Direct / WhatsApp">WhatsApp / Direct</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Kuantitas (Qty)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Harga Jual Satuan
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2.5 text-neutral-500 text-xs">Rp</span>
                  <input
                    type="number"
                    required
                    value={hargaJual}
                    onChange={(e) => setHargaJual(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-black border border-white/10 rounded-lg py-2 pl-7 pr-2 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Voucher / Diskon Toko
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2.5 text-neutral-500 text-xs">Rp</span>
                  <input
                    type="number"
                    value={voucher}
                    onChange={(e) => setVoucher(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-black border border-white/10 rounded-lg py-2 pl-7 pr-2 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Fee Marketplace (Admin)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2.5 text-neutral-500 text-xs">Rp</span>
                  <input
                    type="number"
                    value={feeMarketplace}
                    onChange={(e) => setFeeMarketplace(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-black border border-white/10 rounded-lg py-2 pl-7 pr-2 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Biaya Tarikan Iklan Order
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2.5 text-neutral-500 text-xs">Rp</span>
                  <input
                    type="number"
                    value={biayaIklan}
                    onChange={(e) => setBiayaIklan(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-black border border-white/10 rounded-lg py-2 pl-7 pr-2 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Affiliate Fee (jika ada)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2.5 text-neutral-500 text-xs">Rp</span>
                  <input
                    type="number"
                    value={affiliateFee}
                    onChange={(e) => setAffiliateFee(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-black border border-white/10 rounded-lg py-2 pl-7 pr-2 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Komponen Ongkir
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2.5 text-neutral-500 text-xs">Rp</span>
                  <input
                    type="number"
                    value={ongkir}
                    onChange={(e) => setOngkir(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-black border border-white/10 rounded-lg py-2 pl-7 pr-2 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">Tanggal Transaksi</label>
              <input
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            {/* Simulated Order profit diagnostic */}
            <div className="bg-black p-4 border border-white/5 rounded-xl space-y-3">
              <span className="block text-xs font-bold text-[#D4AF37] uppercase tracking-widest flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Pratinjau Finansial Gorden:
              </span>
              <div className="grid grid-cols-2 gap-3 text-xs border-b border-white/5 pb-2.5">
                <div>Omzet: <span className="block font-serif font-bold text-white">Rp {computedStats.omzet.toLocaleString("id-ID")}</span></div>
                <div>Estimasi HPP: <span className="block font-semibold text-neutral-400 font-mono">Rp {computedStats.hpp.toLocaleString("id-ID")}</span></div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-[9px] text-neutral-400 font-bold uppercase tracking-wider">Margin Bersih</span>
                  <span className={`text-sm font-bold font-mono ${computedStats.margin >= 30 ? "text-emerald-400" : "text-[#D4AF37]"}`}>{computedStats.margin}%</span>
                </div>
                <div className="text-right">
                  <span className="block text-[9px] text-neutral-400 font-bold uppercase tracking-wider">Laba Bersih</span>
                  <span className="text-sm font-serif font-bold text-emerald-400">Rp {computedStats.profit.toLocaleString("id-ID")}</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !selectedProductId}
              className="w-full text-xs font-bold bg-[#D4AF37] hover:bg-[#B8962D] text-black py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
            >
              Simpan Transaksi Order
            </button>
          </form>
        </div>

        {/* Orders Ledger History Column */}
        <div className="lg:col-span-7 bg-[#111111] rounded-2xl border border-white/5 p-6 flex flex-col justify-between shadow-lg font-sans">
          <div>
            <h3 className="text-sm font-serif font-bold text-[#D4AF37] mb-4 uppercase tracking-wider pb-2 border-b border-white/5">
              Daftar Transaksi Terbaru
            </h3>

            <div className="overflow-x-auto min-h-[350px]">
              <table className="w-full text-left text-xs text-neutral-300">
                <thead>
                  <tr className="border-b border-white/5 text-neutral-400 uppercase tracking-widest text-[9px] bg-black">
                    <th className="py-3 px-3 font-bold">Produk / Tanggal</th>
                    <th className="py-3 px-3 font-bold">Platform</th>
                    <th className="py-3 px-3 text-right font-bold">Omzet</th>
                    <th className="py-3 px-3 text-right font-bold">Profit</th>
                    <th className="py-3 px-3 text-center font-bold">Margin</th>
                    <th className="py-3 px-3 text-center font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-sans">
                  {sales.length > 0 ? (
                    sales.map((sale) => (
                      <tr key={sale.id} className="hover:bg-black/40 transition-colors">
                        <td className="py-3.5 px-3">
                          <span className="font-serif font-bold text-neutral-100">{sale.nama_produk || "Produk dihapus"}</span>
                          <span className="block text-[10px] text-neutral-500 font-mono mt-0.5">Qty: {sale.qty} pcs | {sale.tanggal}</span>
                        </td>
                        <td className="py-3.5 px-3">
                          <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                            sale.platform === "Shopee"
                              ? "bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20"
                              : sale.platform === "TikTok Shop"
                              ? "bg-neutral-850 text-neutral-200 border border-neutral-700"
                              : "bg-emerald-950/20 text-emerald-400 border border-emerald-900/40"
                          }`}>
                            {sale.platform}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right font-semibold text-neutral-200 font-mono">
                          Rp {sale.omzet.toLocaleString("id-ID")}
                        </td>
                        <td className="py-3.5 px-3 text-right font-bold text-emerald-400 font-mono">
                          Rp {sale.profit.toLocaleString("id-ID")}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className={`font-bold font-mono text-xs ${sale.margin >= 35 ? "text-emerald-400" : "text-[#D4AF37]"}`}>{sale.margin}%</span>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <button
                            onClick={() => onDeleteSale(sale.id)}
                            className="bg-red-950/30 text-red-400 hover:text-red-300 hover:bg-red-900/42 p-1.5 rounded-lg border border-red-900/20 transition-all cursor-pointer"
                            title="Hapus Order"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-16 text-neutral-500 font-sans">
                        Belum ada pencatatan transaksi penjualan masuk.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-black p-4 border border-white/5 rounded-xl flex items-start gap-2.5 mt-6">
            <HelpCircle className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h5 className="text-xs font-serif font-bold text-neutral-300">Perhitungan Biaya Operasional Gorden:</h5>
              <p className="text-[10px] text-neutral-500 leading-relaxed">
                Estimasi menyertakan pancing gorden kawat, lakban kemasan, bubble wrap, dan beban upah potong penjahit Zans Decor. Sistem secara otomatis mendeduksi biaya dasar produksi agar angka margin HPP yang dilaporkan tetap andal.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
