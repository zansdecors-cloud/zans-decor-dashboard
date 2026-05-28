/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { DashboardStats, ActivityLog, AdCampaign } from "../types";
import { TrendingUp, AlertTriangle, ArrowUpRight, DollarSign, ListOrdered, Percent, Eye, Compass, Package, Award } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";

interface AnalyticsModuleProps {
  stats: DashboardStats;
  logs: ActivityLog[];
  ads: AdCampaign[];
}

export default function AnalyticsModule({ stats, logs, ads }: AnalyticsModuleProps) {
  // Alert conditions
  const hasLowStock = stats.lowStockCount > 0;
  const hasLosingAds = stats.losingAdsCount > 0;

  // Render Activity Log timestamp helper
  const renderTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return isoString;
    }
  };

  // Build some synthetic analytics points overlaying total stats for the curves
  const areaChartData = [
    { name: "Pekan 1", Omzet: Math.round(stats.totalOmzet * 0.15), Profit: Math.round(stats.profitBersih * 0.14) },
    { name: "Pekan 2", Omzet: Math.round(stats.totalOmzet * 0.35), Profit: Math.round(stats.profitBersih * 0.38) },
    { name: "Pekan 3", Omzet: Math.round(stats.totalOmzet * 0.65), Profit: Math.round(stats.profitBersih * 0.60) },
    { name: "Pekan 4", Omzet: stats.totalOmzet, Profit: stats.profitBersih }
  ];

  return (
    <div id="analytics-overview-page" className="space-y-6">
      {/* Welcome & Global Alerts Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
            Dashboard Analytics
          </h1>
          <p className="text-sm text-neutral-400 font-sans">
            Meninjau ringkasan performa finansial Zans Decor, rasio konversi, dan log operasi secara langsung.
          </p>
        </div>
      </div>

      {/* Immediate Attention Warning Alerts */}
      {(hasLowStock || hasLosingAds) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hasLowStock && (
            <div className="bg-amber-950/20 border border-amber-900/60 rounded-xl p-4 text-amber-300 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide">Peringatan: {stats.lowStockCount} Produk Hampir Habis!</h4>
                <p className="text-[11px] text-neutral-400 mt-1">
                  Stok barang berada di bawah 5 item. Segera lakukan pengadaan bahan baku kain gorden di modul Sourcing untuk memenuhi antrean pemesanan.
                </p>
              </div>
            </div>
          )}

          {hasLosingAds && (
            <div className="bg-red-950/20 border border-red-900/60 rounded-xl p-4 text-red-300 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-400 animate-pulse" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wide">Peringatan: {stats.losingAdsCount} Saluran Iklan Boncos!</h4>
                <p className="text-[11px] text-neutral-400 mt-1">
                  Iklan terdekteksi kurang efektif dengan rasio ROAS terlalu rendah. Silakan evaluasi pembagian biaya ads di menu Ads Marketplace.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Analytics Counter Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 font-sans">
        <div className="bg-[#111111] p-5 rounded-2xl border border-white/5 flex flex-col justify-between shadow-md">
          <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Total Omzet</span>
          <div className="mt-2 space-y-1">
            <span className="text-xl font-serif font-bold text-white">Rp {stats.totalOmzet.toLocaleString("id-ID")}</span>
            <span className="text-[10px] text-emerald-400 flex items-center gap-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" /> +14.2% bulan ini
            </span>
          </div>
        </div>

        <div className="bg-[#111111] p-5 rounded-2xl border border-white/5 flex flex-col justify-between shadow-md">
          <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Laba Bersih</span>
          <div className="mt-2 space-y-1">
            <span className="text-xl font-serif font-bold text-emerald-400">Rp {stats.profitBersih.toLocaleString("id-ID")}</span>
            <span className="text-[10px] text-neutral-500 font-mono">Margin bersih: {stats.totalOmzet > 0 ? ((stats.profitBersih / stats.totalOmzet) * 100).toFixed(1) : 0}%</span>
          </div>
        </div>

        <div className="bg-[#111111] p-5 rounded-2xl border border-white/5 flex flex-col justify-between shadow-md">
          <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Unit Terjual</span>
          <div className="mt-2 space-y-1">
            <span className="text-xl font-serif font-bold text-neutral-100">{stats.totalOrder} Pcs</span>
            <span className="text-[10px] text-neutral-500 font-mono">Dari Shopee & TikTok</span>
          </div>
        </div>

        <div className="bg-[#111111] p-5 rounded-2xl border border-white/5 flex flex-col justify-between shadow-md">
          <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Pengeluaran Iklan</span>
          <div className="mt-2 space-y-1">
            <span className="text-xl font-serif font-bold text-neutral-200">Rp {stats.spendIklan.toLocaleString("id-ID")}</span>
            <span className="text-[10px] text-red-400 font-mono">Pemasaran berbayar</span>
          </div>
        </div>

        <div className="bg-[#111111] p-5 rounded-2xl border border-white/5 flex flex-col justify-between col-span-2 lg:col-span-1 shadow-md">
          <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Rasio ROAS Gabungan</span>
          <div className="mt-2 space-y-1">
            <span className="text-xl font-serif font-bold text-[#D4AF37]">{stats.roas}x</span>
            <span className={`text-[10px] font-bold ${stats.roas >= 3 ? "text-emerald-400" : stats.roas >= 1.5 ? "text-amber-400" : "text-red-400"}`}>
              {stats.roas >= 3 ? "Sangat Menguntungkan" : stats.roas >= 1.5 ? "Break even murni" : "Sangat Boros / Rugi"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Charts & Top Seller grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Line Chart Curve */}
        <div className="lg:col-span-8 bg-[#111111] rounded-2xl border border-white/5 p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-serif font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
              Siklus Neraca Penjualan (Omzet vs Margin)
            </h3>
            <span className="text-[9px] font-mono font-bold text-[#D4AF37] uppercase tracking-widest bg-[#D4AF37]/10 px-2.5 py-1 rounded-full border border-[#D4AF37]/25">
              Live Real-Time
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOmzet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222222" />
                <XAxis dataKey="name" stroke="#888888" fontSize={9} tickLine={false} />
                <YAxis stroke="#888888" fontSize={9} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0A0A0A", borderColor: "#D4AF37", borderRadius: 8 }}
                  labelStyle={{ color: "#FFF", fontSize: 10, fontWeight: "bold" }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Area type="monotone" dataKey="Omzet" stroke="#D4AF37" fillOpacity={1} fill="url(#colorOmzet)" strokeWidth={2} name="Pendapatan Kotor" />
                <Area type="monotone" dataKey="Profit" stroke="#10B981" fillOpacity={1} fill="url(#colorProfit)" strokeWidth={2} name="Laba Bersih" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top selling products list */}
        <div className="lg:col-span-4 bg-[#111111] rounded-2xl border border-white/5 p-6 flex flex-col justify-between shadow-lg">
          <div>
            <h3 className="text-sm font-serif font-bold text-[#D4AF37] mb-4 flex items-center gap-1.5 border-b border-white/5 pb-2 uppercase tracking-wide">
              <Award className="w-4 h-4 text-[#D4AF37]" />
              Kontribusi Produk Terlaris
            </h3>

            <div className="space-y-4">
              {stats.topProducts && stats.topProducts.length > 0 ? (
                stats.topProducts.map((p, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-black border border-white/5 hover:border-white/10 transition-all">
                    <div className="space-y-0.5 max-w-[70%]">
                      <span className="block text-xs font-serif font-bold text-white truncate">{p.name}</span>
                      <span className="text-[10px] text-neutral-400 font-sans">Penjualan: {p.value} unit gorden</span>
                    </div>

                    <div className="text-right">
                      <span className="block text-xs font-bold text-emerald-400 font-serif">+Rp {p.profit.toLocaleString("id-ID")}</span>
                      <span className="block text-[8px] text-neutral-500 uppercase tracking-wider font-mono">PROFIT</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-neutral-500 text-xs">Belum ada peringkat produk.</div>
              )}
            </div>
          </div>

          <div className="bg-black p-4 border border-white/5 rounded-xl space-y-1 mt-4">
            <span className="block text-[9px] font-bold text-[#D4AF37] uppercase tracking-wider font-mono">Potensi Skala Usaha:</span>
            <p className="text-[10px] leading-relaxed text-neutral-400 font-sans">
              Rasio ROAS digital gabungan stabil di atas <strong className="text-emerald-400">{(stats.roas).toFixed(1)}x</strong>. Skala usaha (scale budget) sangat direkomendasikan untuk produk gorden terlaris nomor #1 saat ini!
            </p>
          </div>
        </div>
      </div>

      {/* System Activity Log Row */}
      <div className="bg-neutral-900/60 backdrop-blur-md rounded-2xl border border-neutral-800 p-6">
        <h3 className="text-md font-bold text-white mb-4 flex items-center gap-2">
          <Compass className="w-5 h-5 text-amber-500" />
          Aktivitas Log Penggunaan Multi Admin
        </h3>

        <div className="overflow-x-auto">
          <div className="divide-y divide-neutral-850 max-h-48 overflow-y-auto pr-1">
            {logs.length > 0 ? (
              logs.map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between text-xs hover:bg-neutral-900/30 transition-colors px-2 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-neutral-400 bg-neutral-950 border border-neutral-800 rounded px-2 py-1 font-mono font-bold">
                      {renderTime(log.timestamp)}
                    </span>
                    <div>
                      <span className="text-neutral-200 font-bold">{log.user}</span>
                      <span className="text-neutral-500 h-[10px] inline-block mx-1.5">|</span>
                      <span className="text-neutral-400 font-medium">{log.action}: </span>
                      <span className="text-neutral-400 italic text-[11px]">{log.details}</span>
                    </div>
                  </div>

                  <span className="text-[10px] text-neutral-500 font-mono hidden sm:inline">{log.id}</span>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-neutral-500 text-xs">Belum ada log terekam dalam sistem.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
