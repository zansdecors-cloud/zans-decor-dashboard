/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CashflowRecord } from "../types";
import { DollarSign, ArrowUpRight, ArrowDownRight, Plus, Download, Tag, FileText, Calendar } from "lucide-react";

interface CashflowModuleProps {
  cashflow: CashflowRecord[];
  onAddCashflow: (newCF: Partial<CashflowRecord>) => Promise<void>;
}

export default function CashflowModule({ cashflow, onAddCashflow }: CashflowModuleProps) {
  const [kategori, setKategori] = useState<'Penjualan' | 'Bahan Baku' | 'Operasional' | 'Iklan' | 'Lain-lain'>('Operasional');
  const [tipe, setTipe] = useState<'masuk' | 'keluar'>('keluar');
  const [nominal, setNominal] = useState<number>(50000);
  const [keterangan, setKeterangan] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  // Filters
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("Semua");

  const totalInflow = cashflow
    .filter((c) => c.tipe === "masuk")
    .reduce((acc, c) => acc + c.nominal, 0);

  const totalOutflow = cashflow
    .filter((c) => c.tipe === "keluar")
    .reduce((acc, c) => acc + c.nominal, 0);

  const netBalance = totalInflow - totalOutflow;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keterangan) return;
    setLoading(true);

    try {
      await onAddCashflow({
        kategori,
        tipe,
        nominal,
        tanggal: new Date().toISOString().split("T")[0],
        keterangan
      });
      setKeterangan("");
      setNominal(50000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCashflow = cashflow.filter((c) => {
    const matchesSearch = c.keterangan.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesCategory = categoryFilter === "Semua" || c.kategori === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div id="cashflow-page" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-[#D4AF37]" />
            Cashflow Management
          </h1>
          <p className="text-sm text-neutral-400 font-sans">
            Monitoring pemasukan penjualan, pengeluaran bahan gorden, budget iklan, dan laba murni bulanan.
          </p>
        </div>

        <button
          onClick={() => window.open("/api/reports/csv/cashflow")}
          className="text-[#D4AF37] border border-[#D4AF37]/25 hover:border-[#D4AF37]/50 bg-black hover:bg-neutral-900 transition-all font-bold rounded-xl text-xs py-2 px-4 flex items-center gap-2 cursor-pointer w-fit uppercase tracking-wider"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV Laporan
        </button>
      </div>

      {/* Global Card Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
        <div className="bg-[#111111] border border-white/5 p-6 rounded-2xl flex items-center justify-between shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">Total Uang Masuk</span>
            <span className="block text-2xl font-serif font-bold text-emerald-400">
              Rp {totalInflow.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="p-3 bg-emerald-950/20 text-emerald-400 rounded-xl border border-emerald-900/30">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-2xl flex items-center justify-between shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">Total Uang Keluar</span>
            <span className="block text-2xl font-serif font-bold text-red-400">
              Rp {totalOutflow.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="p-3 bg-red-950/20 text-red-500 rounded-xl border border-red-900/30">
            <ArrowDownRight className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#111111] border border-white/5 p-6 rounded-2xl flex items-center justify-between shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">Saldo Kas Tersedia</span>
            <span className={`block text-2xl font-serif font-bold ${netBalance >= 0 ? "text-[#D4AF37]" : "text-red-500"}`}>
              Rp {netBalance.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl border border-[#D4AF37]/20">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
        {/* Form Column */}
        <div className="lg:col-span-4 bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-5 h-fit shadow-lg">
          <h3 className="text-sm font-serif font-bold text-[#D4AF37] flex items-center gap-1.5 border-b border-white/5 pb-3 uppercase tracking-wider">
            <Plus className="w-4 h-4 text-[#D4AF37]" />
            Catat Arus Kas Baru
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                Tipe Kas / Aliran uang
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTipe("masuk")}
                  className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                    tipe === "masuk"
                      ? "bg-emerald-500 border-emerald-500 text-neutral-950"
                      : "bg-black border-white/10 text-neutral-450"
                  }`}
                >
                  Uang Masuk (+)
                </button>
                <button
                  type="button"
                  onClick={() => setTipe("keluar")}
                  className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                    tipe === "keluar"
                      ? "bg-red-500 border-red-500 text-neutral-950"
                      : "bg-black border-white/10 text-neutral-450"
                  }`}
                >
                  Uang Keluar (-)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                Kategori Pengelompokan
              </label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value as any)}
                className="w-full bg-black border border-white/10 rounded-lg p-2 text-white text-xs focus:border-[#D4AF37] focus:outline-none cursor-pointer"
              >
                <option value="Penjualan">Penjualan (Inflow)</option>
                <option value="Bahan Baku">Kebutuhan Bahan Baku (Outflow)</option>
                <option value="Operasional">Biaya Operasional (Outflow)</option>
                <option value="Iklan">Biaya Topup Iklan (Outflow)</option>
                <option value="Lain-lain">Lain-lain</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                Nominal Kas (IDR)
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-2 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={nominal}
                  onChange={(e) => setNominal(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-7 pr-2.5 text-white text-xs font-bold focus:border-[#D4AF37] focus:outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                Keterangan Singkat
              </label>
              <textarea
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="misal: Pembelian mesin jahit juki heavy duty"
                rows={3}
                className="w-full bg-black border border-white/10 rounded-lg p-2 text-white text-xs focus:border-[#D4AF37] focus:outline-none placeholder-neutral-600 resize-none font-sans"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !keterangan}
              className="w-full bg-[#D4AF37] hover:bg-[#B8962D] text-black font-bold text-xs py-2 rounded-lg transition-colors cursor-pointer uppercase tracking-wider"
            >
              {loading ? "Menyimpan..." : "Kirim Catatan Kas"}
            </button>
          </form>
        </div>

        {/* History Ledger List Column */}
        <div className="lg:col-span-8 bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-6 shadow-lg">
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <div className="flex-1 relative">
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Cari transaksi ledger kas..."
                className="w-full bg-black border border-white/10 px-3 py-1.5 rounded-lg text-white text-xs placeholder-neutral-600 focus:border-[#D4AF37] focus:outline-none transition-all"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-black border border-white/10 text-neutral-300 text-xs rounded-lg px-3 py-1.5 focus:border-[#D4AF37] focus:outline-none cursor-pointer"
            >
              <option value="Semua">Semua Kategori</option>
              <option value="Penjualan">Penjualan</option>
              <option value="Bahan Baku">Kebutuhan Bahan</option>
              <option value="Operasional">Operasional</option>
              <option value="Iklan">Pemasaran Iklan</option>
              <option value="Lain-lain">Lain-lain</option>
            </select>
          </div>

          <div className="overflow-x-auto min-h-[350px]">
            <table className="w-full text-left text-xs text-neutral-300 font-sans">
              <thead>
                <tr className="border-b border-white/5 text-neutral-400 uppercase tracking-widest text-[9px] bg-black font-bold">
                  <th className="py-2.5 px-3">Tanggal / ID</th>
                  <th className="py-2.5 px-3">Rincian Deskripsi</th>
                  <th className="py-2.5 px-3">Kategori</th>
                  <th className="py-2.5 px-3 text-right">Nominal Arus Kas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-sans">
                {filteredCashflow.length > 0 ? (
                  filteredCashflow.map((c) => (
                    <tr key={c.id} className="hover:bg-white/[2%] transition-colors">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-white font-medium">{c.tanggal}</span>
                        </div>
                        <span className="text-[10px] text-neutral-500 block font-mono mt-0.5">{c.id}</span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          {c.tipe === "masuk" ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          )}
                          <span className="text-neutral-100 font-semibold">{c.keterangan}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] font-bold bg-neutral-950 px-2 py-0.5 rounded border border-white/5 text-neutral-400 flex items-center gap-1 w-fit uppercase">
                          <Tag className="w-2.5 h-2.5 text-[#D4AF37]" /> {c.kategori}
                        </span>
                      </td>
                      <td className={`py-3 px-3 text-right font-bold text-sm font-mono ${c.tipe === 'masuk' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {c.tipe === 'masuk' ? '+' : '-'} Rp {c.nominal.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="text-center py-12 text-neutral-500">
                      Tidak ditemukan pencatatan kas sesuai filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
