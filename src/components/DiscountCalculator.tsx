/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Percent, ShieldAlert, Sparkles, AlertCircle, TrendingUp } from "lucide-react";

export default function DiscountCalculator() {
  const [hargaJual, setHargaJual] = useState<number>(450000);
  const [hargaModal, setHargaModal] = useState<number>(250000);
  const [discountPercent, setDiscountPercent] = useState<number>(20);

  // Outputs
  const [hargaDiskon, setHargaDiskon] = useState<number>(0);
  const [profitTersisa, setProfitTersisa] = useState<number>(0);
  const [marginTersisa, setMarginTersisa] = useState<number>(0);
  const [statusDiskon, setStatusDiskon] = useState<"aman" | "tipis" | "rugi">("aman");

  useEffect(() => {
    // Math calcs
    const cutValue = (hargaJual * discountPercent) / 100;
    const discountedPrice = Math.max(0, hargaJual - cutValue);
    setHargaDiskon(discountedPrice);

    const profitLeft = discountedPrice - hargaModal;
    setProfitTersisa(profitLeft);

    const marginLeft = discountedPrice > 0 ? (profitLeft / discountedPrice) * 100 : 0;
    setMarginTersisa(marginLeft);

    if (marginLeft >= 30) {
      setStatusDiskon("aman");
    } else if (marginLeft >= 10 && marginLeft < 30) {
      setStatusDiskon("tipis");
    } else {
      setStatusDiskon("rugi");
    }
  }, [hargaJual, hargaModal, discountPercent]);

  return (
    <div id="discount-calculator-page" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white flex items-center gap-2">
            <Percent className="w-5 h-5 text-[#D4AF37]" />
            Discount Simulator & Safety Gauge
          </h1>
          <p className="text-sm text-neutral-400">
            Simulasi pemangkasan harga diskon marketplace agar terhindar dari kampanye yang merugikan.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
        {/* Form Inputs */}
        <div className="lg:col-span-7 bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-6 shadow-lg">
          <h3 className="text-sm font-serif font-bold text-[#D4AF37] border-b border-white/5 pb-3 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
            Parameter Anggaran Diskon
          </h3>

          <div className="space-y-4 font-sans">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Harga Jual Normal Gorden
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={hargaJual}
                  onChange={(e) => setHargaJual(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-2 pl-9 pr-3 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Harga Modal Produksi (HPP Mandiri)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={hargaModal}
                  onChange={(e) => setHargaModal(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-2 pl-9 pr-3 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
              <p className="text-[10px] text-neutral-500 mt-1.5 font-sans leading-relaxed">
                Masukkan total modal dasar (bahan + jahit + pakir) untuk memantau sisa profit.
              </p>
            </div>

            {/* Slider control with labels */}
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Besaran Diskon (%)
                </label>
                <span className="text-md font-bold text-[#D4AF37] font-mono">{discountPercent}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(parseInt(e.target.value))}
                className="w-full h-1.5 bg-black rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
              />

              {/* Slider quick presets buttons */}
              <div className="grid grid-cols-5 gap-2 font-mono">
                {[10, 20, 30, 40, 50].map((val) => (
                  <button
                    key={val}
                    onClick={() => setDiscountPercent(val)}
                    className={`text-xs py-1.5 rounded-lg border font-bold transition-all cursor-pointer ${
                      discountPercent === val
                        ? "bg-[#D4AF37] border-[#D4AF37] text-black"
                        : "bg-black border-white/5 hover:border-[#D4AF37]/50 text-neutral-300"
                    }`}
                  >
                    {val}%
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Status Indicator outputs right column */}
        <div className="lg:col-span-5 flex flex-col gap-6 font-sans">
          <div className="bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-6 flex-1 flex flex-col justify-between shadow-lg">
            <div className="space-y-6">
              <h3 className="text-sm font-serif font-bold text-[#D4AF37] uppercase tracking-wider pb-2 border-b border-white/5">
                Gauge Batas Keuntungan
              </h3>

              {/* Central gauge meter graphic */}
              <div className="flex flex-col items-center justify-center p-6 border border-white/5 rounded-xl bg-black relative">
                <span className="text-[10px] text-neutral-450 uppercase tracking-widest font-bold">Harga Diskon Final</span>
                <span className="text-2xl font-serif font-bold text-white mt-1">
                  Rp {hargaDiskon.toLocaleString("id-ID")}
                </span>

                <div className="mt-4 flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold leading-none select-none uppercase tracking-wider">
                  {statusDiskon === "aman" && (
                    <span className="text-emerald-400 bg-emerald-950/20 border border-emerald-900/40 px-3 py-1 rounded-full">
                      ● Status Aman
                    </span>
                  )}
                  {statusDiskon === "tipis" && (
                    <span className="text-[#D4AF37] bg-[#D4AF37]/10 border border-[#D4AF37]/20 px-3 py-1 rounded-full">
                      ● Status Tipis
                    </span>
                  )}
                  {statusDiskon === "rugi" && (
                    <span className="text-red-400 bg-red-950/20 border border-red-800/40 px-3 py-1 rounded-full flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5 antialiased text-red-400" /> Status Rugi!
                    </span>
                  )}
                </div>
              </div>

              {/* Secondary stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black p-3.5 rounded-xl border border-white/5">
                  <span className="block text-[10px] text-neutral-400 uppercase tracking-widest mb-1 font-bold">Profit Bersih</span>
                  <span className={`text-sm font-serif font-bold ${profitTersisa > 0 ? "text-neutral-100" : "text-red-400"}`}>
                    Rp {profitTersisa.toLocaleString("id-ID")}
                  </span>
                </div>

                <div className="bg-black p-3.5 rounded-xl border border-white/5">
                  <span className="block text-[10px] text-neutral-400 uppercase tracking-widest mb-1 font-bold">Rasio Margin</span>
                  <span className={`text-sm font-mono font-bold ${marginTersisa >= 30 ? "text-emerald-400" : marginTersisa >= 10 ? "text-[#D4AF37]" : "text-red-400"}`}>
                    {marginTersisa.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Warning Message block */}
            <div className={`rounded-xl p-4 border mt-6 ${
              statusDiskon === "aman"
                ? "bg-emerald-950/10 border-emerald-920/20 text-emerald-300"
                : statusDiskon === "tipis"
                ? "bg-[#D4AF37]/5 border-[#D4AF37]/15 text-[#D4AF37]"
                : "bg-red-950/10 border-red-920/20 text-red-300"
            }`}>
              <div className="flex gap-2">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-serif font-bold uppercase tracking-wider">
                    {statusDiskon === "aman" && "Simulasi Aman"}
                    {statusDiskon === "tipis" && "Amaran Margin Menipis"}
                    {statusDiskon === "rugi" && "ALARM: Promo Rugi!"}
                  </h4>
                  <p className="text-[10px] leading-relaxed opacity-90 font-sans">
                    {statusDiskon === "aman" && (
                      "Diskon aman diberikan. Margin keuntungan masih tersisa di atas 30%. Sempurna untuk didorong iklan berbayar!"
                    )}
                    {statusDiskon === "tipis" && (
                      "Margin berada di batas rendah. Kurangi budget iklan berbayar atau usahakan mengemas bahan lebih ramping!"
                    )}
                    {statusDiskon === "rugi" && (
                      "Tinggalkan kampanye ini sekarang! Pendapatan lebih rendah dari ongkos produksi Anda. Mengaktifkan diskon ini merugikan kas perusahaan."
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
