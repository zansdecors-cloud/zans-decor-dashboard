/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Product, Sale, AdCampaign, CashflowRecord, Testimonial, CustomOrder, DashboardStats, ActivityLog } from "./types";

// Import Modular Components
import CustomerSite from "./components/CustomerSite";
import AnalyticsModule from "./components/AnalyticsModule";
import ProductsModule from "./components/ProductsModule";
import OrdersModule from "./components/OrdersModule";
import HppCalculator from "./components/HppCalculator";
import DiscountCalculator from "./components/DiscountCalculator";
import MarketplaceAds from "./components/MarketplaceAds";
import CashflowModule from "./components/CashflowModule";

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Percent,
  Calculator,
  Megaphone,
  CircleDollarSign,
  User,
  LogOut,
  AppWindow,
  Lock,
  Menu,
  X,
  UserCheck,
  ChevronRight,
  HelpCircle,
  Database,
  Trash2
} from "lucide-react";

export default function App() {
  // Navigation states
  const [viewMode, setViewMode] = useState<'visitor' | 'admin'>('visitor');
  const [adminActiveTab, setAdminActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'hpp' | 'discount' | 'ads' | 'cashflow' | 'custom_orders'>('dashboard');

  // Datasets
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [ads, setAds] = useState<AdCampaign[]>([]);
  const [cashflow, setCashflow] = useState<CashflowRecord[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomOrder[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalOmzet: 0,
    profitBersih: 0,
    totalOrder: 0,
    spendIklan: 0,
    roas: 0,
    lowStockCount: 0,
    losingAdsCount: 0,
    topProducts: []
  });

  // Auth States
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authUsername, setAuthUsername] = useState<string>("admin");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>("");

  // UI state
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  // Fetch all resources helper
  const fetchAllData = async () => {
    try {
      const [pRes, sRes, aRes, cRes, tRes, coRes, lRes, statRes] = await Promise.all([
        fetch("/api/products").then((r) => r.json()),
        fetch("/api/sales").then((r) => r.json()),
        fetch("/api/ads").then((r) => r.json()),
        fetch("/api/cashflow").then((r) => r.json()),
        fetch("/api/testimonials").then((r) => r.json()),
        fetch("/api/custom-orders").then((r) => r.json()),
        fetch("/api/logs").then((r) => r.json()),
        fetch("/api/stats").then((r) => r.json())
      ]);

      setProducts(pRes);
      setSales(sRes);
      setAds(aRes);
      setCashflow(cRes);
      setTestimonials(tRes);
      setCustomOrders(coRes);
      setLogs(lRes);
      setStats(statRes);
    } catch (err) {
      console.error("Gagal memuat api backend: ", err);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [viewMode]);

  // Auth Login Handler 
  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const normalizedUser = authUsername.toLowerCase().trim();
    
    try {
      const resp = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: authUsername, password: authPassword })
      });
      const data = await resp.json();
      if (data.success) {
        setIsAdminLoggedIn(true);
        setShowAuthModal(false);
        setViewMode('admin');
        setAuthPassword("");
      } else {
        setAuthError(data.message || "Nama pengguna atau password tidak cocok.");
      }
    } catch (err) {
      console.warn("Koneksi gagal, mencoba otentikasi luring:", err);
      // Fallback luring jika server mati / restart / offline
      if ((normalizedUser === "admin" || normalizedUser === "admin@zansdecor.com") && authPassword === "admin") {
        setIsAdminLoggedIn(true);
        setShowAuthModal(false);
        setViewMode('admin');
        setAuthPassword("");
      } else {
        setAuthError("Gagal menghubungi server otentikasi, dan PIN luring tidak cocok.");
      }
    }
  };

  // Switch to admin view check or trigger credentials modal
  const handleSwitchToAdmin = () => {
    if (isAdminLoggedIn) {
      setViewMode('admin');
    } else {
      setShowAuthModal(true);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    setViewMode('visitor');
  };

  // CRUD Actions wrappers that reload state upon success
  const handleAddProduct = async (payload: Partial<Product>) => {
    await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    await fetchAllData();
  };

  const handleEditProduct = async (id: string, payload: Partial<Product>) => {
    await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    await fetchAllData();
  };

  const handleDeleteProduct = async (id: string) => {
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    await fetchAllData();
  };

  const handleAddSale = async (payload: Partial<Sale>) => {
    await fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    await fetchAllData();
  };

  const handleDeleteSale = async (id: string) => {
    await fetch(`/api/sales/${id}`, { method: "DELETE" });
    await fetchAllData();
  };

  const handleAddAd = async (payload: Partial<AdCampaign>) => {
    await fetch("/api/ads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    await fetchAllData();
  };

  const handleDeleteAd = async (id: string) => {
    await fetch(`/api/ads/${id}`, { method: "DELETE" });
    await fetchAllData();
  };

  const handleAddCashflow = async (payload: Partial<CashflowRecord>) => {
    await fetch("/api/cashflow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    await fetchAllData();
  };

  const handlePostTestimonial = async (payload: Partial<Testimonial>) => {
    await fetch("/api/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    await fetchAllData();
  };

  const handlePostCustomOrder = async (payload: Partial<CustomOrder>) => {
    await fetch("/api/custom-orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    await fetchAllData();
  };

  const handleDeleteCustomOrder = async (id: string) => {
    await fetch(`/api/custom-orders/${id}`, { method: "DELETE" });
    await fetchAllData();
  };

  return (
    <div id="app-root-wrapper" className="min-h-screen bg-[#050505] text-[#F5F5F5] flex flex-col font-sans selection:bg-[#D4AF37] selection:text-black overflow-x-hidden">
      
      {/* VISITOR VIEW PORTAL ENTRY */}
      {viewMode === 'visitor' ? (
        <CustomerSite
          products={products}
          testimonials={testimonials}
          onSubmitCustomOrder={handlePostCustomOrder}
          onPostTestimonial={handlePostTestimonial}
          onSwitchToAdmin={handleSwitchToAdmin}
          isAdminLoggedIn={isAdminLoggedIn}
        />
      ) : (
        /* ADMIN INSIDE PORTAL FRAME */
        <div className="flex-1 flex flex-col md:flex-row min-h-screen">
          
          {/* Dashboard Dynamic Sidebar rail */}
          <aside className={`${sidebarOpen ? 'w-full md:w-64 block' : 'hidden'} border-r border-[#D4AF37]/20 bg-[#0A0A0A] shrink-0 flex flex-col justify-between transition-all duration-300 z-30`}>
            
            <div className="p-5 space-y-8">
              {/* Sidebar Header branding */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-[#D4AF37] text-black rounded-lg flex items-center justify-center font-serif font-bold text-sm shadow-[0_0_15px_rgba(212,175,55,0.3)]">
                    Z
                  </div>
                  <div>
                    <span className="block font-serif font-bold tracking-widest text-[#D4AF37] text-md">ZANS DECOR</span>
                    <span className="block text-[8px] uppercase tracking-[0.2em] text-[#F5F5F5]/50 font-medium">Management System</span>
                  </div>
                </div>

                <button
                  onClick={() => setSidebarOpen(false)}
                  className="md:hidden text-neutral-500 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation items list */}
              <nav className="space-y-1">
                <button
                  onClick={() => setAdminActiveTab('dashboard')}
                  className={`w-full flex items-center gap-3 pl-3 pr-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition-all select-none cursor-pointer ${
                    adminActiveTab === 'dashboard'
                      ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-l-2 border-[#D4AF37] rounded-r-lg'
                      : 'text-white/60 hover:text-[#D4AF37] hover:bg-white/5'
                  }`}
                >
                  <LayoutDashboard className={`w-4 h-4 ${adminActiveTab === 'dashboard' ? 'text-[#D4AF37]' : 'text-neutral-400'}`} />
                  Dashboard
                </button>

                <button
                  onClick={() => setAdminActiveTab('products')}
                  className={`w-full flex items-center gap-3 pl-3 pr-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition-all select-none cursor-pointer ${
                    adminActiveTab === 'products'
                      ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-l-2 border-[#D4AF37] rounded-r-lg'
                      : 'text-white/60 hover:text-[#D4AF37] hover:bg-white/5'
                  }`}
                >
                  <Package className={`w-4 h-4 ${adminActiveTab === 'products' ? 'text-[#D4AF37]' : 'text-neutral-400'}`} />
                  Katalog & Stok
                </button>

                <button
                  onClick={() => setAdminActiveTab('orders')}
                  className={`w-full flex items-center gap-3 pl-3 pr-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition-all select-none cursor-pointer ${
                    adminActiveTab === 'orders'
                      ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-l-2 border-[#D4AF37] rounded-r-lg'
                      : 'text-white/60 hover:text-[#D4AF37] hover:bg-white/5'
                  }`}
                >
                  <ShoppingCart className={`w-4 h-4 ${adminActiveTab === 'orders' ? 'text-[#D4AF37]' : 'text-neutral-400'}`} />
                  Order Market
                </button>

                <button
                  onClick={() => setAdminActiveTab('hpp')}
                  className={`w-full flex items-center gap-3 pl-3 pr-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition-all select-none cursor-pointer ${
                    adminActiveTab === 'hpp'
                      ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-l-2 border-[#D4AF37] rounded-r-lg'
                      : 'text-white/60 hover:text-[#D4AF37] hover:bg-white/5'
                  }`}
                >
                  <Calculator className={`w-4 h-4 ${adminActiveTab === 'hpp' ? 'text-[#D4AF37]' : 'text-neutral-400'}`} />
                  Kalkulator HPP
                </button>

                <button
                  onClick={() => setAdminActiveTab('discount')}
                  className={`w-full flex items-center gap-3 pl-3 pr-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition-all select-none cursor-pointer ${
                    adminActiveTab === 'discount'
                      ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-l-2 border-[#D4AF37] rounded-r-lg'
                      : 'text-white/60 hover:text-[#D4AF37] hover:bg-white/5'
                  }`}
                >
                  <Percent className={`w-4 h-4 ${adminActiveTab === 'discount' ? 'text-[#D4AF37]' : 'text-neutral-400'}`} />
                  Kalkulator Diskon
                </button>

                <button
                  onClick={() => setAdminActiveTab('ads')}
                  className={`w-full flex items-center gap-3 pl-3 pr-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition-all select-none cursor-pointer ${
                    adminActiveTab === 'ads'
                      ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-l-2 border-[#D4AF37] rounded-r-lg'
                      : 'text-white/60 hover:text-[#D4AF37] hover:bg-white/5'
                  }`}
                >
                  <Megaphone className={`w-4 h-4 ${adminActiveTab === 'ads' ? 'text-[#D4AF37]' : 'text-neutral-400'}`} />
                  Marketplace Ads
                </button>

                <button
                  onClick={() => setAdminActiveTab('cashflow')}
                  className={`w-full flex items-center gap-3 pl-3 pr-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition-all select-none cursor-pointer ${
                    adminActiveTab === 'cashflow'
                      ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-l-2 border-[#D4AF37] rounded-r-lg'
                      : 'text-white/60 hover:text-[#D4AF37] hover:bg-white/5'
                  }`}
                >
                  <CircleDollarSign className={`w-4 h-4 ${adminActiveTab === 'cashflow' ? 'text-[#D4AF37]' : 'text-neutral-400'}`} />
                  Cashflow Kas
                </button>

                <button
                  onClick={() => setAdminActiveTab('custom_orders')}
                  className={`w-full flex items-center gap-3 pl-3 pr-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition-all select-none cursor-pointer ${
                    adminActiveTab === 'custom_orders'
                      ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-l-2 border-[#D4AF37] rounded-r-lg'
                      : 'text-white/60 hover:text-[#D4AF37] hover:bg-white/5'
                  }`}
                >
                  <AppWindow className={`w-4 h-4 ${adminActiveTab === 'custom_orders' ? 'text-[#D4AF37]' : 'text-neutral-400'}`} />
                  Antrean Custom AI
                </button>
              </nav>
            </div>

            {/* Sidebar bottom user info */}
            <div className="p-4 border-t border-white/5 space-y-3">
              <div className="p-3 bg-[#111111] border border-white/5 rounded-xl space-y-1 text-xs">
                <span className="text-[10px] text-white/40 block">Operator Aktif:</span>
                <strong className="text-white/90">admin (Zans Owner)</strong>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setViewMode('visitor')}
                  className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-[10px] uppercase font-bold text-center cursor-pointer transition-colors"
                >
                  Ke Web 🖥️
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full py-2 bg-red-950/20 hover:bg-red-900/40 text-red-400 border border-red-900/15 rounded-xl text-[10px] uppercase font-bold text-center cursor-pointer transition-colors"
                >
                  Logout 🚪
                </button>
              </div>
            </div>
          </aside>

          {/* Right Main content space */}
          <div className="flex-1 flex flex-col justify-between overflow-x-hidden">
            
            {/* Minimalist Top control bar */}
            <header className="bg-[#0A0A0A]/50 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-1.5 text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800 rounded-lg cursor-pointer"
                >
                  <Menu className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1.5 text-xs text-neutral-400 font-sans">
                  <span>Zans Decor Admin</span>
                  <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
                  <span className="text-[#D4AF37] font-serif capitalize font-semibold">{adminActiveTab}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-[#D4AF37] animate-pulse" />
                <span className="text-[10px] text-white/40 font-mono">DATABASE PERSISTED</span>
              </div>
            </header>

            {/* Admin Render Screens switcher */}
            <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
              
              {/* DASHBOARD PAGE */}
              {adminActiveTab === 'dashboard' && (
                <AnalyticsModule stats={stats} logs={logs} ads={ads} />
              )}

              {/* PRODUCTS PAGE */}
              {adminActiveTab === 'products' && (
                <ProductsModule
                  products={products}
                  onAddProduct={handleAddProduct}
                  onEditProduct={handleEditProduct}
                  onDeleteProduct={handleDeleteProduct}
                  onRefresh={fetchAllData}
                />
              )}

              {/* ORDERS PAGE */}
              {adminActiveTab === 'orders' && (
                <OrdersModule
                  sales={sales}
                  products={products}
                  onAddSale={handleAddSale}
                  onDeleteSale={handleDeleteSale}
                />
              )}

              {/* HPP CALCULATOR */}
              {adminActiveTab === 'hpp' && (
                <div className="bg-neutral-900/40 border border-neutral-850 p-6 rounded-2xl">
                  <HppCalculator />
                </div>
              )}

              {/* DISCOUNT CALCULATOR */}
              {adminActiveTab === 'discount' && (
                <div className="bg-neutral-900/40 border border-neutral-850 p-6 rounded-2xl">
                  <DiscountCalculator />
                </div>
              )}

              {/* MARKETPLACE ADS */}
              {adminActiveTab === 'ads' && (
                <MarketplaceAds
                  ads={ads}
                  onAddAd={handleAddAd}
                  onDeleteAd={handleDeleteAd}
                />
              )}

              {/* CASHFLOW RECORD CORES */}
              {adminActiveTab === 'cashflow' && (
                <CashflowModule
                  cashflow={cashflow}
                  onAddCashflow={handleAddCashflow}
                />
              )}

              {/* CUSTOM ORDERS LIST (Antrean custom gorden AI) */}
              {adminActiveTab === 'custom_orders' && (
                <div className="space-y-6 font-sans">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-white">Antrean Desain Custom Gorden AI</h2>
                    <p className="text-xs text-neutral-400 font-sans mt-0.5">
                      Daftar masuk customer yang telah merancang desain gorden virtual menggunakan visualizer AI.
                    </p>
                  </div>

                  <div className="bg-[#111111] rounded-2xl border border-white/5 p-6 overflow-x-auto shadow-lg">
                    <table className="w-full text-left text-xs text-neutral-300">
                      <thead>
                        <tr className="border-b border-white/5 text-neutral-400 uppercase tracking-widest text-[9px] bg-black font-bold">
                          <th className="py-2.5 px-3">Nama Pemesan</th>
                          <th className="py-2.5 px-3">WhatsApp</th>
                          <th className="py-2.5 px-3">Ukuran Set</th>
                          <th className="py-2.5 px-3">Spesifikasi Permintaan Custom / Gambar</th>
                          <th className="py-2.5 px-3 text-center">Aksi Hapus</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {customOrders.length > 0 ? (
                          customOrders.map((co) => (
                            <tr key={co.id} className="hover:bg-white/[1.5%] transition-colors">
                              <td className="py-3.5 px-3 font-bold text-white font-serif">{co.nama_customer}</td>
                              <td className="py-3.5 px-3 font-semibold text-[#D4AF37]">
                                <a href={`https://wa.me/${co.whatsapp}`} target="_blank" className="hover:underline flex items-center gap-1 font-mono">
                                  {co.whatsapp} ↗
                                </a>
                              </td>
                              <td className="py-3.5 px-3 text-neutral-300 font-mono">{co.ukuran}</td>
                              <td className="py-3.5 px-3 text-neutral-400 max-w-sm font-sans whitespace-pre-line leading-relaxed">
                                {co.request}
                              </td>
                              <td className="py-3.5 px-3 text-center">
                                <button
                                  onClick={async () => {
                                    if (confirm("Hapus antrean order ini?")) {
                                      await handleDeleteCustomOrder(co.id);
                                    }
                                  }}
                                  className="p-1.5 bg-black border border-white/5 hover:border-red-500/30 text-red-400 hover:text-red-305 rounded-xl transition-colors cursor-pointer"
                                  title="Hapus Record"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="text-center py-12 text-neutral-500 font-sans">
                              Antrean pemesanan custom kosong.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </main>

            {/* Bottom Footer block */}
            <footer className="bg-[#0A0A0A] py-4 px-6 border-t border-white/5 text-[10px] text-[#F5F5F5]/30 tracking-wider uppercase flex flex-col sm:flex-row items-center justify-between gap-2">
              <div className="flex flex-wrap justify-center gap-4">
                <span>Status: <span className="text-emerald-400">Server Online</span></span>
                <span>DB: PERSISTED ACTIVE</span>
                <span>Active Portal: Zans Decor Premium</span>
              </div>
              <div>
                © 2026 ZANS DECOR PREMIUM INTERIOR &bull; COMPILING SUCCESSFUL
              </div>
            </footer>
          </div>
        </div>
      )}

      {/* MASTER SECURE AUTHENTICATION MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] rounded-2xl border border-[#D4AF37]/30 p-8 max-w-sm w-full space-y-5 shadow-2xl relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute right-4 top-4 text-neutral-500 hover:text-white cursor-pointer"
            >
              ✕
            </button>

            <div className="text-center space-y-1.5 pt-2">
              <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 rounded-2xl w-fit mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-serif font-bold uppercase tracking-widest text-[#D4AF37]">Log Masuk Owner Zans Decor</h3>
              <p className="text-[10px] text-neutral-400 font-sans">Akses dibatasi hanya untuk pemegang otoritas finansial bisnis.</p>
            </div>

            <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
              {authError && (
                <div className="bg-red-950/20 border border-red-900/40 rounded-lg p-2.5 text-center text-red-500 text-[10px] font-bold">
                  {authError}
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#D4AF37] tracking-wider mb-1">Username Admin</label>
                <input
                  type="text"
                  required
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded-lg p-2.5 text-white text-xs text-center focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/30"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#D4AF37] tracking-wider mb-1">Kunci Keamanan PIN</label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••"
                  className="w-full bg-[#111111] border border-white/10 rounded-lg p-2.5 text-white text-xs text-center focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/30"
                />
                <span className="block text-[9px] text-neutral-500 mt-1.5 italic text-center">Username default: <strong>admin</strong> | PIN default: <strong>admin</strong></span>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-[#D4AF37] hover:bg-[#B8962D] text-black font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer uppercase tracking-widest text-center shadow-[0_0_15px_rgba(212,175,55,0.2)]"
                >
                  Otorisasi Portal 🔒
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
