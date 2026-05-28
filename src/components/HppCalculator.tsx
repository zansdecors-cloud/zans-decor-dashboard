/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Calculator, Sparkles, HelpCircle, Receipt, ArrowRight } from "lucide-react";

export default function HppCalculator() {
  const [kain, setKain] = useState<number>(150000);
  const [jahit, setJahit] = useState<number>(50000);
  const [ring, setRing] = useState<number>(20000);
  const [rel, setRel] = useState<number>(30000);
  const [packing, setPacking] = useState<number>(10000);
  const [ongkir, setOngkir] = useState<number>(0);
  const [marketplaceFee, setMarketplaceFee] = useState<number>(15000);
  const [biayaIklan, setBiayaIklan] = useState<number>(20000);
  const [operasional, setOperasional] = useState<number>(10000);
  const [hargaJual, setHargaJual] = useState<number>(450000);

  // Outputs
  const [totalHpp, setTotalHpp] = useState<number>(0);
  const [profit, setProfit] = useState<number>(0);
  const [margin, setMargin] = useState<number>(0);
  const [hargaRekomendasi, setHargaRekomendasi] = useState<number>(0);

  useEffect(() => {
    // Formula: HPP = Modal produk (Kain + Jahit + Ring + Rel + Packing) + Marketplace fee + Iklan + Operasional + Ongkir
    const modalBahan = kain + jahit + ring + rel + packing;
    const hpp = modalBahan + marketplaceFee + biayaIklan + operasional + ongkir;
    setTotalHpp(hpp);

    const netProfit = hargaJual - hpp;
    setProfit(netProfit);

    const calcMargin = hargaJual > 0 ? (netProfit / hargaJual) * 100 : 0;
    setMargin(calcMargin);

    // Recommended Selling Price: covering HPP and targeting 35% net profit margin
    // Formula: Rekomendasi = HPP / (1 - 0.35)
    _setHargaRekomendasi(hpp);
  }, [kain, jahit, ring, rel, packing, ongkir, marketplaceFee, biayaIklan, operasional, hargaJual]);

  const _setHargaRekomendasi = (hppValue: number) => {
    const recommended = hppValue / 0.65;
    setHargaRekomendasi(Math.round(recommended));
  };

  const handleApplyRecommended = () => {
    setHargaJual(hargaRekomendasi);
  };

  return (
    <div id="hpp-calculator-page" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white flex items-center gap-2">
            <Calculator className="w-6 h-6 text-[#D4AF37]" />
            HPP Calculator
          </h1>
          <p className="text-sm text-neutral-400">
            Penghitungan HPP otomatis, kalkulasi margin profit, dan penentuan harga jual ideal.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
        {/* Input Form Column */}
        <div className="lg:col-span-7 bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-5 shadow-lg">
          <h3 className="text-sm font-serif font-bold text-[#D4AF37] flex items-center gap-2 border-b border-white/5 pb-3 uppercase tracking-wide">
            <Receipt className="w-4 h-4 text-[#D4AF37]" />
            Rincian Biaya Produksi & Distribusi
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Kain Gorden (per meter/unit)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={kain}
                  onChange={(e) => setKain(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Jasa Jahit & Plisir
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={jahit}
                  onChange={(e) => setJahit(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Aksesoris Ring & Hook
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={ring}
                  onChange={(e) => setRing(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Rel Gorden / Bracket Alumunium
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={rel}
                  onChange={(e) => setRel(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Packing & Atribut Brand
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-neutral-500 text-sm">Rp</span>
                <input
                  type="number"
                  value={packing}
                  onChange={(e) => setPacking(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-neutral-950/80 border border-neutral-800 focus:border-[#D4AF37] rounded-lg py-1.5 pl-9 pr-3 text-white text-sm focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Subsidi Ongkir Penjual (jika ada)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={ongkir}
                  onChange={(e) => setOngkir(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Admin Fee Marketplace (Persentase/Nominal)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={marketplaceFee}
                  onChange={(e) => setMarketplaceFee(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Beban Tarikan Biaya Iklan per pcs
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={biayaIklan}
                  onChange={(e) => setBiayaIklan(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Biaya Operasional & Overhead Kantor (Listrik, Admin, Plastik)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={operasional}
                  onChange={(e) => setOperasional(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-9 pr-3 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 pt-4 mt-6">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-2">
              Rencana Harga Jual Anda Sekarang
            </label>
            <div className="relative max-w-xs">
              <span className="absolute left-3 top-3.5 text-neutral-400 text-xs font-semibold">Rp</span>
              <input
                type="number"
                value={hargaJual}
                onChange={(e) => setHargaJual(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-[#0A0A0A] border border-white/10 focus:border-[#D4AF37] rounded-xl py-2.5 pl-10 pr-4 text-[#D4AF37] font-bold font-mono text-md focus:outline-none transition-all placeholder-neutral-600 shadow"
              />
            </div>
          </div>
        </div>

        {/* Output Diagnostics Column */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-6 flex-1 shadow-lg">
            <h3 className="text-sm font-serif font-bold text-[#D4AF37] uppercase tracking-wider pb-2 border-b border-white/5">
              Hasil Analisis Keuangan
            </h3>

            {/* Metrics cards grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black p-4 rounded-xl border border-white/5">
                <span className="block text-[10px] text-neutral-400 uppercase tracking-widest mb-1.5">Total HPP Gorden</span>
                <span className="text-md font-bold text-neutral-100 font-mono">
                  Rp {totalHpp.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="bg-black p-4 rounded-xl border border-white/5">
                <span className="block text-[10px] text-neutral-400 uppercase tracking-widest mb-1.5">Rasio Margin Bersih</span>
                <span className={`text-md font-bold font-mono ${margin >= 40 ? "text-emerald-400" : margin >= 15 ? "text-[#D4AF37]" : "text-red-400"}`}>
                  {margin.toFixed(1)}%
                </span>
              </div>

              <div className="bg-black p-4 rounded-xl border border-white/5 col-span-2">
                <span className="block text-[10px] text-neutral-450 uppercase tracking-widest mb-1.5">Laba Bersih per Unit</span>
                <span className={`text-xl font-serif font-bold ${profit > 0 ? "text-emerald-400" : "text-red-400"}`}>
                  Rp {profit.toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            {/* Price Recommendation suggestion */}
            <div className="bg-[#D4AF37]/10 rounded-xl border border-[#D4AF37]/25 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                <h4 className="text-xs font-serif font-bold text-[#D4AF37] uppercase tracking-wider">Rekomendasi AI Zans Decor</h4>
              </div>
              <p className="text-[10px] text-neutral-400 leading-relaxed">
                Untuk mempertahankan target margin keuntungan premium di atas 35%, disarankan agar produk gorden ini dipasarkan seharga:
              </p>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#D4AF37]/10">
                <span className="text-md font-serif font-semibold text-[#D4AF37]">
                  Rp {hargaRekomendasi.toLocaleString("id-ID")}
                </span>
                <button
                  onClick={handleApplyRecommended}
                  className="bg-[#D4AF37] hover:bg-[#B8962D] text-black text-[10px] font-bold py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                >
                  Terapkan Harga <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Diagnostics safety light summary */}
            <div className="rounded-xl p-4 bg-black border border-white/5 space-y-2">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${margin >= 35 ? "bg-emerald-500 shadow-emerald-500/50" : margin >= 15 ? "bg-[#D4AF37] shadow-[#D4AF37]/50" : "bg-red-500 shadow-red-500/50"} animate-pulse shadow-md`} />
                <span className="text-[10px] font-bold uppercase text-neutral-300 tracking-wider">
                  Status Kelayakan Finansial:
                </span>
              </div>
              <span className={`block text-[11px] font-serif font-bold ${margin >= 35 ? "text-emerald-400" : margin >= 15 ? "text-[#D4AF37]" : "text-red-400"}`}>
                {margin >= 35 ? "SANGAT AMAN / PROFIT" : margin >= 15 ? "MARGIN TIPIS / WASPADA" : "PRODUK RUGI / SEGERA RESTRUKTURISASI"}
              </span>
              <p className="text-[10px] text-neutral-500 leading-relaxed font-sans">
                {margin >= 35 
                  ? "Harga jual saat ini sukses memberikan profit memadai yang mampu mengover kenaikan biaya ads maupun logistik dadakan."
                  : margin >= 15 
                  ? "Resiko operasional meningkat. Margin tipis berbahaya apabila marketplace menaikkan fee admin atau ROAS iklan mengalami penurunan."
                  : "Harga jual terlalu rendah! Silakan kurangi modal bahan, jahit, atau naikkan harga mengikuti Rekomendasi AI di atas."}
              </p>
            </div>
          </div>

          {/* Educational prompt help */}
          <div className="bg-black/30 rounded-xl p-4 border border-white/5 flex items-start gap-3">
            <HelpCircle className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h5 className="text-xs font-serif font-bold text-neutral-300">Bagaimana Cara Kerja HPP Gorden?</h5>
              <p className="text-[10px] text-neutral-500 leading-relaxed font-sans">
                HPP (Harga Pokok Penjualan) mengkalkulasi seluruh modal fisik yang tertanam pada gorden Anda ditambah biaya akuisisi customer (Iklan) dan komisi platform (Admin Fee), sehingga pemilik Zans Decor dapat mengetahui laba bersih murni sejak awal.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
