/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { AdCampaign } from "../types";
import { TrendingUp, AlertTriangle, Play, Sparkles, Plus, Trash2, Megaphone, CheckCircle2 } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

interface MarketplaceAdsProps {
  ads: AdCampaign[];
  onAddAd: (newAd: Partial<AdCampaign>) => Promise<void>;
  onDeleteAd: (id: string) => Promise<void>;
}

export default function MarketplaceAds({ ads, onAddAd, onDeleteAd }: MarketplaceAdsProps) {
  const [platform, setPlatform] = useState<'Shopee' | 'TikTok Shop' | 'Tokopedia' | 'Facebook Ads' | 'Instagram Ads'>('Shopee');
  const [budget, setBudget] = useState<number>(100000);
  const [klik, setKlik] = useState<number>(800);
  const [impression, setImpression] = useState<number>(15000);
  const [conversion, setConversion] = useState<number>(12);
  const [customRevenue, setCustomRevenue] = useState<number>(450000); // 12 * average price

  const [loading, setLoading] = useState<boolean>(false);
  const [alertOpen, setAlertOpen] = useState<boolean>(false);

  // Automatically compute CPC, CPA, ROAS and profitability state upon inputs changing
  const computedOmzet = conversion * customRevenue;
  const computedRoas = budget > 0 ? computedOmzet / budget : 0;
  const computedCpc = klik > 0 ? (budget / klik) : 0;
  const computedCpa = conversion > 0 ? (budget / conversion) : 0;

  // Render Alert for losing campaigns
  const losingCampaigns = ads.filter((c) => c.status === "Rugi");

  const handleSubmitAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onAddAd({
        platform,
        budget,
        klik,
        impression,
        conversion,
        profit_ads: computedOmzet - budget - (conversion * 250000), // estimating 250k cost of goods
        tanggal: new Date().toISOString().split("T")[0]
      });
      setBudget(100000);
      setKlik(800);
      setImpression(15000);
      setConversion(12);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Build simple analytics chart dataset
  const chartData = ads.map((ad) => ({
    name: `${ad.platform}\n(ROAS ${ad.roas})`,
    ROAS: ad.roas,
    Budget: ad.budget / 1000, // in thousands
    Omzet: (ad.budget * ad.roas) / 1000 // in thousands
  }));

  return (
    <div id="marketplace-ads-page" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#D4AF37]" />
            Marketplace Ads Monitor
          </h1>
          <p className="text-sm text-neutral-400">
            Monitoring pengeluaran budget iklan, klik, konversi, rasio ROAS, serta alarm kampanye rugi.
          </p>
        </div>
      </div>

      {/* Warning Alert Banner for Bad ROAS campaigns */}
      {losingCampaigns.length > 0 && (
        <div className="bg-red-950/20 border border-red-900/30 rounded-xl p-4 text-red-300 flex items-start gap-3 font-sans">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 animate-bounce text-red-400" />
          <div className="space-y-1">
            <h4 className="text-xs font-serif font-bold uppercase tracking-wider">Peringatan: {losingCampaigns.length} Kampanye Iklan Sedang Merugi!</h4>
            <p className="text-[10px] text-neutral-400 leading-relaxed">
              Beberapa kampanye iklan di bawah memiliki nilai ROAS di bawah 1.5. Segera lakukan penyesuaian bid kata kunci atau ganti visual banner gorden Anda untuk mencegah pembengkakan bon anggaran.
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              {losingCampaigns.map((lc) => (
                <span key={lc.id} className="text-[9px] font-mono font-bold bg-red-900/40 text-red-400 px-2.5 py-0.5 rounded border border-red-900/20 uppercase">
                  {lc.platform} ({lc.roas} ROAS)
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
        {/* Input Ads Form */}
        <div className="lg:col-span-4 bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-5 h-fit shadow-lg">
          <h3 className="text-sm font-serif font-bold text-[#D4AF37] flex items-center gap-2 border-b border-white/5 pb-3 uppercase tracking-wider">
            <Plus className="w-4 h-4 text-[#D4AF37]" />
            Input Kinerja Iklan Premium
          </h3>

          <form onSubmit={handleSubmitAd} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Platform Marketplace/Iklan
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as any)}
                className="w-full bg-black border border-white/10 rounded-lg p-2 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all cursor-pointer"
              >
                <option value="Shopee">Shopee Ads</option>
                <option value="TikTok Shop">TikTok Shop Ads</option>
                <option value="Tokopedia">Tokopedia TopAds</option>
                <option value="Facebook Ads">Facebook Meta Ads</option>
                <option value="Instagram Ads">Instagram Sponsor Ads</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Budget Terpakai
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 text-neutral-500 text-xs">Rp</span>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-7 pr-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Jumlah Klik (Visits)
                </label>
                <input
                  type="number"
                  value={klik}
                  onChange={(e) => setKlik(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg p-1.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Impression (Tampilan)
                </label>
                <input
                  type="number"
                  value={impression}
                  onChange={(e) => setImpression(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg p-1.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Jumlah Konversi (Order)
                </label>
                <input
                  type="number"
                  value={conversion}
                  onChange={(e) => setConversion(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg p-1.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Perkiraan Harga Gorden (IDR)
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-2 text-neutral-500 text-xs">Rp</span>
                <input
                  type="number"
                  value={customRevenue}
                  onChange={(e) => setCustomRevenue(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-black border border-white/10 rounded-lg py-1.5 pl-7 pr-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Simulated instant outputs */}
            <div className="bg-black p-4 border border-white/5 rounded-xl space-y-2.5">
              <span className="block text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider">Parameter Live Preview:</span>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[10px] text-neutral-400 font-sans">
                <div>Rasio ROAS: <span className={`font-mono font-bold ${computedRoas >= 3 ? "text-emerald-400" : computedRoas >= 1.5 ? "text-[#D4AF37]" : "text-red-400"}`}>{computedRoas.toFixed(1)}x</span></div>
                <div>CPC Iklan: <span className="text-white font-semibold font-mono">Rp {Math.round(computedCpc)}</span></div>
                <div>CPA Target: <span className="text-white font-semibold font-mono">Rp {Math.round(computedCpa)}</span></div>
                <div>Estimasi Omzet: <span className="text-emerald-400 font-bold font-mono">Rp {computedOmzet.toLocaleString("id-ID")}</span></div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-xs font-bold bg-[#D4AF37] hover:bg-[#B8962D] text-black py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
            >
              {loading ? "Menyimpan..." : "Kirim Laporan Iklan"}
            </button>
          </form>
        </div>

        {/* Ads Analytics Graph & History List */}
        <div className="lg:col-span-8 space-y-6">
          {/* Chart block */}
          <div className="bg-[#111111] rounded-2xl border border-white/5 p-6 shadow-md">
            <h3 className="text-sm font-serif font-bold text-[#D4AF37] mb-4 uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
              Perbandingan ROAS Saluran Iklan
            </h3>

            {chartData.length > 0 ? (
              <div className="h-64 font-mono">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                    <XAxis dataKey="name" stroke="#888" fontSize={9} tickLine={false} />
                    <YAxis stroke="#888" fontSize={9} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0A0A0A", borderColor: "rgba(255,255,255,0.08)", borderRadius: 8 }}
                      labelStyle={{ color: "#D4AF37", fontSize: 10, fontWeight: "bold" }}
                    />
                    <Bar dataKey="ROAS" fill="#D4AF37" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-12 text-neutral-500 text-xs font-sans">Belum ada data iklan untuk dimuat grafik.</div>
            )}
          </div>

          {/* History table */}
          <div className="bg-[#111111] rounded-2xl border border-white/5 p-6 shadow-md">
            <h3 className="text-sm font-serif font-bold text-[#D4AF37] mb-4 uppercase tracking-wider">
              Rekam Sejarah Kampanye
            </h3>

            <div className="overflow-x-auto min-h-[200px]">
              <table className="w-full text-xs text-left text-neutral-300 font-sans">
                <thead>
                  <tr className="border-b border-white/5 text-neutral-400 bg-black">
                    <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">Platform</th>
                    <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">Budget</th>
                    <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">Klik</th>
                    <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">Konversi</th>
                    <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">CPC / CPA</th>
                    <th className="py-2.5 px-3 text-center font-semibold uppercase tracking-wider text-[10px]">ROAS</th>
                    <th className="py-2.5 px-3 text-center font-semibold uppercase tracking-wider text-[10px]">Status</th>
                    <th className="py-2.5 px-3 text-center font-semibold uppercase tracking-wider text-[10px]">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-sans">
                  {ads.length > 0 ? (
                    ads.map((ad) => (
                      <tr key={ad.id} className="hover:bg-white/[2%] transition-colors">
                        <td className="py-3 px-3">
                          <span className="font-semibold text-neutral-100">{ad.platform}</span>
                          <span className="block text-[9px] text-[#D4AF37]/80 font-mono mt-0.5">{ad.tanggal}</span>
                        </td>
                        <td className="py-3 px-3 font-bold text-neutral-200 font-mono">
                          Rp {ad.budget.toLocaleString("id-ID")}
                        </td>
                        <td className="py-3 px-3 text-neutral-400 font-mono">{ad.klik.toLocaleString("id-ID")}</td>
                        <td className="py-3 px-3 text-neutral-400 font-mono">{ad.conversion.toLocaleString("id-ID")}</td>
                        <td className="py-3 px-3 text-neutral-400">
                          <div className="font-mono">Rp {Math.round(ad.cpc)}</div>
                          <div className="text-[10px] text-neutral-500 font-mono mt-0.5">CPA: Rp {Math.round(ad.cpa).toLocaleString("id-ID")}</div>
                        </td>
                        <td className="py-3 px-3 text-center font-black text-[#D4AF37] font-mono">
                          {ad.roas}x
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`inline-block border px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                            ad.status === "Profit"
                              ? "bg-emerald-950/10 border-emerald-900/30 text-emerald-400"
                              : ad.status === "Rugi"
                              ? "bg-red-950/10 border-red-900/30 text-red-400"
                              : "bg-[#D4AF37]/10 border-[#D4AF37]/20 text-[#D4AF37]"
                          }`}>
                            {ad.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            onClick={() => onDeleteAd(ad.id)}
                            className="bg-black border border-white/5 hover:border-red-500/30 text-red-400 hover:text-red-300 p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Hapus Iklan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="text-center py-10 text-neutral-500">
                        Belum ada laporan iklan terekam.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
