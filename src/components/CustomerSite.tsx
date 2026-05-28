/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Product, Testimonial, CustomOrder } from "../types";
import { Sparkles, ShoppingCart, Shield, ArrowRight, Compass, MessageSquareCode, Check, Send, AlertCircle, RefreshCw, Star, ArrowLeft, Image, Play, Volume2 } from "lucide-react";

interface CustomerSiteProps {
  products: Product[];
  testimonials: Testimonial[];
  onSubmitCustomOrder: (order: Partial<CustomOrder>) => Promise<any>;
  onPostTestimonial: (test: Partial<Testimonial>) => Promise<any>;
  onSwitchToAdmin: () => void;
  isAdminLoggedIn: boolean;
}

export default function CustomerSite({
  products,
  testimonials,
  onSubmitCustomOrder,
  onPostTestimonial,
  onSwitchToAdmin,
  isAdminLoggedIn
}: CustomerSiteProps) {
  // Navigation section
  const [activeTab, setActiveTab] = useState<'home' | 'product' | 'custom' | 'testi'>('home');

  // Customer forms
  const [customerName, setCustomerName] = useState<string>("");
  const [customerWA, setCustomerWA] = useState<string>("");
  const [windowWidth, setWindowWidth] = useState<number>(150);
  const [windowHeight, setWindowHeight] = useState<number>(220);
  const [curtainPrompt, setCurtainPrompt] = useState<string>("Kemegahan gorden beludru satin warna putih gading dengan ring emas ditiup angin sepoi-sepoi");
  const [selectedStyle, setSelectedStyle] = useState<string>("luxury premium cinematic look");
  const [resolution, setResolution] = useState<string>("1K");
  const [aspectRatio, setAspectRatio] = useState<string>("16:9");

  // AI Generation States
  const [generating, setGenerating] = useState<boolean>(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string>("");
  const [generationNote, setGenerationNote] = useState<string>("");
  const [engineType, setEngineType] = useState<string>("");

  // Video Generation Simulation
  const [generatingVideo, setGeneratingVideo] = useState<boolean>(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string>("");
  const [includeMusic, setIncludeMusic] = useState<boolean>(true);

  // Form states
  const [successOrder, setSuccessOrder] = useState<boolean>(false);
  const [errorOrder, setErrorOrder] = useState<string>("");

  // Detailed Product Modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Quick Testi form
  const [reviewerName, setReviewerName] = useState<string>("");
  const [reviewText, setReviewText] = useState<string>("");
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [testiCategory, setTestiCategory] = useState<string>("Blackout");
  const [submittingTesti, setSubmittingTesti] = useState<boolean>(false);
  const [testiSuccess, setTestiSuccess] = useState<boolean>(false);

  // Price estimate helper: IDR 125,000 per meter rate for fabric, 50,000 sewing, 30,000 brackets
  const fabricMeters = Math.ceil(((windowWidth || 100) / 100) * 2.5 * ((windowHeight || 100) / 100)); // double fullness
  const priceEstimatePrice = fabricMeters * 125000 + 75000;

  // Image Prompt suggestions helper
  const promptSuggestions = [
    "Gorden minimalis warna charcoal dengan vitrase putih transparan ditiup angin di sore hari",
    "Gorden beludru biru dongker mewah hiasan tassel rumbai emas berkilau di istana megah",
    "Gorden linen emerald green asri dengan pencahayaan fajar dramatis memantul di lantai marmer",
    "Modern roman shade abu-abu muda lipatan presisi di apartemen minimalis studio kontemporer"
  ];

  const handleGenerateAI = async () => {
    if (!curtainPrompt) return;
    setGenerating(true);
    setGeneratedImageUrl("");
    setGeneratedVideoUrl("");
    try {
      const resp = await fetch("/api/gemini/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: curtainPrompt,
          style: selectedStyle,
          resolution,
          aspectRatio
        })
      });
      const data = await resp.json();
      if (data.success) {
        setGeneratedImageUrl(data.imageUrl);
        setGenerationNote(data.note || "");
        setEngineType(data.renderedVia || "");
      } else {
        alert("Gagal memanggil modul gambar: " + data.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateVideoAI = async () => {
    if (!curtainPrompt) return;
    setGeneratingVideo(true);
    setGeneratedVideoUrl("");
    setGeneratedImageUrl("");
    try {
      const resp = await fetch("/api/gemini/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: curtainPrompt,
          music: includeMusic ? "Classic Premium Waltz" : "Silent"
        })
      });
      const data = await resp.json();
      if (data.success) {
        setGeneratedVideoUrl(data.videoUrl);
      } else {
        alert("Gagal memanggil modul video: " + data.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingVideo(false);
    }
  };

  const handleSendCustomOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerWA) {
      setErrorOrder("Nama dan nomor WhatsApp wajib diisi!");
      return;
    }
    setErrorOrder("");
    setSuccessOrder(false);

    const descRequest = `Simulasi Custom: Lebar ${windowWidth}cm, Tinggi ${windowHeight}cm. Desain Visual: ${curtainPrompt}. Estimasi Harga: Rp ${priceEstimatePrice.toLocaleString("id-ID")}`;

    try {
      await onSubmitCustomOrder({
        nama_customer: customerName,
        whatsapp: customerWA,
        ukuran: `L ${windowWidth}cm x T ${windowHeight}cm`,
        request: descRequest
      });
      setSuccessOrder(true);
      // Construct direct WhatsApp link
      const waText = encodeURIComponent(
        `Halo Zans Decor, saya ingin memesan Gorden Custom.\n\n*Nama:* ${customerName}\n*Whatsapp:* ${customerWA}\n*Ukuran Jendela:* L ${windowWidth}cm x t ${windowHeight}cm\n*Desain Dream Gorden:* ${curtainPrompt}\n*Estimasi Harga:* Rp ${priceEstimatePrice.toLocaleString("id-ID")}\n\nMohon dibantu tindak lanjut pembuatannya ya, terima kasih!`
      );
      // Wait a moment and launch WA
      setTimeout(() => {
        window.open(`https://wa.me/${customerWA.replace(/\D/g, "") || "6285155388850"}?text=${waText}`);
      }, 1500);
    } catch (err: any) {
      setErrorOrder("Gagal mengirim pesanan");
    }
  };

  const handlePostTestimonialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName || !reviewText) return;
    setSubmittingTesti(true);
    setTestiSuccess(false);

    try {
      await onPostTestimonial({
        nama: reviewerName,
        komentar: reviewText,
        rating: reviewRating,
        kategori: testiCategory
      });
      setReviewerName("");
      setReviewText("");
      setTestiSuccess(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingTesti(false);
    }
  };

  return (
    <div id="customer-landing" className="min-h-screen bg-[#050505] text-[#F5F5F5] flex flex-col justify-between selection:bg-[#D4AF37] selection:text-black leading-normal scroll-smooth">
      
      {/* 1. Header Bar Navigation */}
      <header className="sticky top-0 z-40 bg-[#0A0A0A]/85 backdrop-blur-md border-b border-white/5 px-4 py-3 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#D4AF37] text-black rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.35)] font-serif font-bold tracking-wider">
              Z
            </div>
            <div>
              <span className="block font-serif font-bold text-lg tracking-widest text-[#D4AF37] leading-none">ZANS DECOR</span>
              <span className="block text-[9px] uppercase tracking-[0.2em] font-medium text-white/50 mt-1">Premium Interior</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-[10px] uppercase tracking-widest font-bold text-white/60">
            <button onClick={() => setActiveTab('home')} className={`hover:text-[#D4AF37] transition-all cursor-pointer ${activeTab === 'home' ? 'text-[#D4AF37] border-b-2 border-[#D4AF37] pb-1' : ''}`}>Beranda</button>
            <button onClick={() => setActiveTab('product')} className={`hover:text-[#D4AF37] transition-all cursor-pointer ${activeTab === 'product' ? 'text-[#D4AF37] border-b-2 border-[#D4AF37] pb-1' : ''}`}>Koleksi Produk</button>
            <button onClick={() => setActiveTab('custom')} className={`hover:text-[#D4AF37] transition-all cursor-pointer ${activeTab === 'custom' ? 'text-[#D4AF37] border-b-2 border-[#D4AF37] pb-1' : ''}`}>Custom Gorden AI</button>
            <button onClick={() => setActiveTab('testi')} className={`hover:text-[#D4AF37] transition-all cursor-pointer ${activeTab === 'testi' ? 'text-[#D4AF37] border-b-2 border-[#D4AF37] pb-1' : ''}`}>Testimoni</button>
          </nav>

          <div className="flex items-center gap-3">
            <button
               onClick={onSwitchToAdmin}
               className="text-white border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              {isAdminLoggedIn ? "Masuk Portal Admin ↗" : "Sign In Admin"}
            </button>
          </div>
        </div>
      </header>

      {/* 2. TAB CONTENT: HOME */}
      {activeTab === 'home' && (
        <main className="flex-1">
          {/* Hero Section */}
          <section className="relative px-4 py-20 sm:py-32 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#D4AF37]/10 via-[#050505] to-[#050505] border-b border-white/5 text-center">
            <div className="max-w-4xl mx-auto space-y-6">
              <span className="inline-block px-3 py-1 bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded-full text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest">
                Interior Luxury Standard
              </span>
              <h1 className="text-4xl sm:text-6xl font-serif font-bold text-white tracking-tight leading-tight uppercase">
                Ubah Ruangan Menjadi <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-white to-[#D4AF37]">Istana Megah & Elegan</span>
              </h1>
              <p className="text-sm sm:text-md text-neutral-400 max-w-xl mx-auto leading-relaxed font-sans">
                Zans Decor menyajikan tirai gorden premium berkualitas jahitan butik berpresisi tinggi. Dibuat eksklusif untuk estetika mewah hunian impian Anda.
              </p>

              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
                <button
                  onClick={() => setActiveTab('custom')}
                  className="w-full sm:w-auto px-6 py-3 bg-[#D4AF37] text-black hover:bg-[#B8962D] font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_25px_rgba(212,175,55,0.25)] transition-all uppercase tracking-wider"
                >
                  Rancang Gorden AI Anda <Sparkles className="w-4 h-4 animate-spin-slow" />
                </button>

                <a
                  href="https://shopee.co.id/zansdecor"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="w-full sm:w-auto px-6 py-3 border border-white/10 hover:border-white/20 bg-white/5 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all uppercase tracking-wider hover:bg-white/10"
                >
                  Beli via Shopee <ShoppingCart className="w-4 h-4 text-[#D4AF37]" />
                </a>
              </div>
            </div>
          </section>

          {/* Core Values banner */}
          <section className="py-16 px-4 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-[#111111] rounded-2xl border border-white/5 space-y-4">
              <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl w-fit">
                <Shield className="w-6 h-6" />
              </div>
              <h4 className="text-md font-serif font-bold text-white">Bahan Premium Terpilih</h4>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                Kain blackout anti ultra-violet yang tebal dan halus meredam sinar terik matahari hingga 99% sekaligus memperindah interior ruangan.
              </p>
            </div>

            <div className="p-6 bg-[#111111] rounded-2xl border border-white/5 space-y-4">
              <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl w-fit">
                <Compass className="w-6 h-6" />
              </div>
              <h4 className="text-md font-serif font-bold text-white">Presisi Jendela Khusus</h4>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                Layanan custom gorden yang memastikan ukuran presisi jatuh mengalun anggun, diukur dan dikoordinasikan langsung via layanan purna jual mumpuni.
              </p>
            </div>

            <div className="p-6 bg-[#111111] rounded-2xl border border-white/5 space-y-4">
              <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl w-fit">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="text-md font-serif font-bold text-white">Rancang Gambar via AI</h4>
              <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                Kreator virtual pertama yang didukung oleh Gemini AI, memungkinkan Anda menggambar sketsa interior gorden ideal sebelum diproduksi.
              </p>
            </div>
          </section>

          {/* Promo Section */}
          <section className="bg-gradient-to-r from-[#D4AF37]/15 via-[#111111] to-[#0A0A0A] px-4 py-12 max-w-7xl mx-auto rounded-3xl border border-[#D4AF37]/25 flex flex-col md:flex-row items-center justify-between gap-6 mb-16">
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest bg-[#D4AF37]/15 px-3 py-1 rounded-full uppercase">KAMPANYE AKHIR TAHUN</span>
              <h3 className="text-2xl font-serif font-bold text-white">Diskon Spesial Hingga 25% + Hadiah Ring Gold</h3>
              <p className="text-xs text-neutral-400 leading-normal max-w-lg font-sans">
                Dapatkan bonus tirai vitrase lace putih premium serta aksesoris instalasi ring minimalis gratis untuk pemesanan custom gorden kamar tidur utama di atas 5 unit.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('custom')}
              className="px-6 py-2.5 bg-[#D4AF37] hover:bg-[#B8962D] text-black font-bold rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer select-none shadow-lg"
            >
              Simulasikan Diskon Sekarang <ArrowRight className="w-4 h-4" />
            </button>
          </section>

          {/* Highlight Featured Products */}
          <section className="py-8 px-4 max-w-7xl mx-auto space-y-8">
            <div className="text-center md:text-left">
              <h2 className="text-xl sm:text-2xl font-serif font-semibold text-white uppercase tracking-wider">Koleksi Terlaris Zans Decor</h2>
              <p className="text-xs text-neutral-400 font-sans">Pilih dari bermacam-macam tipe gorden istimewa hiasan elite.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {products.slice(0, 3).map((p) => (
                <div key={p.id} className="bg-[#111111] rounded-2xl border border-white/5 p-5 space-y-3 flex flex-col justify-between hover:border-[#D4AF37]/30 transition-all duration-300 shadow-md">
                  <div className="space-y-3">
                    <div className="h-44 bg-[#0A0A0A] rounded-xl overflow-hidden relative border border-white/5">
                      <img src={p.gambar} alt={p.nama_produk} className="w-full h-full object-cover" />
                    </div>
                    <span className="inline-block bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded px-2.5 py-0.5 text-[9px] font-bold text-[#D4AF37] uppercase tracking-widest">
                      {p.kategori}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-100 line-clamp-1">{p.nama_produk}</h3>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <span className="text-[#D4AF37] font-serif font-bold text-sm">Rp {p.harga_jual.toLocaleString("id-ID")}</span>
                    <button
                      onClick={() => setSelectedProduct(p)}
                      className="px-3 py-1.5 bg-[#0A0A0A] border border-white/10 hover:border-[#D4AF37]/30 rounded-lg text-xs font-semibold text-white/90 hover:text-white cursor-pointer transition-colors"
                    >
                      Buka Detail
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Testimonies Row */}
          <section className="py-20 px-4 bg-[#0A0A0A]/30 border-t border-white/5">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest">Testimoni Nyata</span>
                <h3 className="text-2xl font-serif font-bold text-white leading-tight">Apa Kata Klien Setia Zans Decor?</h3>
                <p className="text-xs text-neutral-400 font-sans">
                  Kepuasan customer adalah prioritas sejati kami. Zans Decor telah melayani ribuan keluarga Indonesia mewujudkan estetika kamar impian.
                </p>
                <button
                  onClick={() => setActiveTab('testi')}
                  className="text-xs font-bold text-[#D4AF37] flex items-center gap-1 hover:underline cursor-pointer"
                >
                  Tulis Pengalaman Anda <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {testimonials.slice(0, 2).map((t) => (
                  <div key={t.id} className="p-5 rounded-2xl bg-[#111111] border border-white/5 space-y-3">
                    <div className="flex items-center gap-1 text-[#D4AF37]">
                      {[...Array(t.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                      ))}
                    </div>
                    <p className="text-xs text-neutral-300 italic">"{t.komentar}"</p>
                    <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                      <strong className="text-xs text-neutral-100">{t.nama}</strong>
                      <span className="text-[10px] text-neutral-500">{t.tanggal}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* 3. TAB CONTENT: KOLEKSI PRODUK */}
      {activeTab === 'product' && (
        <main className="flex-grow max-w-7xl mx-auto px-4 py-12 w-full space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-serif font-bold text-white uppercase tracking-wider">Katalog Produk Premium</h1>
            <p className="text-xs text-neutral-400 max-w-md mx-auto leading-normal">
              Temukan koleksi gorden tebal bertaraf hotel bintang lima, vitrase lace Eropa, dan tirai roman shade linen berkualitas prima.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <div key={p.id} className="bg-[#111111] rounded-2xl border border-white/5 p-4 flex flex-col justify-between hover:border-[#D4AF37]/30 transition-all duration-300">
                <div className="space-y-3">
                  <div className="h-44 bg-[#0a0a09] rounded-xl overflow-hidden relative border border-white/5">
                    <img src={p.gambar} alt={p.nama_produk} className="w-full h-full object-cover" />
                    <span className="absolute left-2.5 top-2.5 text-[9px] uppercase tracking-widest bg-black text-[#D4AF37] border border-[#D4AF37]/30 px-2 py-0.5 rounded-md font-bold">
                      {p.kategori}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-neutral-100 font-bold text-sm leading-snug line-clamp-2">{p.nama_produk}</h3>
                    <div className="text-[10px] text-neutral-500 mt-1 font-mono">Stok: {p.stok} meter terdaftar</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-4">
                  <span className="text-[#D4AF37] font-serif font-bold text-sm">Rp {p.harga_jual.toLocaleString("id-ID")}</span>
                  <button
                    onClick={() => setSelectedProduct(p)}
                    className="px-3 py-1.5 bg-[#0A0A0A] text-white rounded-lg border border-white/10 text-xs font-semibold cursor-pointer hover:bg-white/5 transition-colors"
                  >
                    Rincian
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* 4. TAB CONTENT: CUSTOM GORDEN DENGAN AI GENERATOR INTEGRATED */}
      {activeTab === 'custom' && (
        <main className="flex-grow max-w-7xl mx-auto px-4 py-12 w-full space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="inline-block px-3 py-1 bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded-full text-[10px] font-mono font-bold text-[#D4AF37] uppercase tracking-widest animate-pulse">
              Dukungan Gemini AI Live Engine Ready
            </span>
            <h1 className="text-3xl font-serif font-bold text-white uppercase tracking-wider">Dream Curtain Visualizer</h1>
            <p className="text-xs text-neutral-400 max-w-md mx-auto leading-normal font-sans">
              Masukkan deskripsi gorden idaman Anda. Model AI Gemini kami akan menggambar sketsa representasi interior gorden secara langsung!
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input parameters panel */}
            <div className="lg:col-span-5 bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-6 shadow-md">
              <h3 className="text-md font-serif font-bold text-[#D4AF37] uppercase border-b border-white/5 pb-2 flex items-center gap-1.5">
                <MessageSquareCode className="w-5 h-5 text-[#D4AF37]" />
                Rangka & Detail Gorden
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Lebar Jendela (cm)</label>
                  <input
                    type="number"
                    value={windowWidth}
                    onChange={(e) => setWindowWidth(Math.max(10, parseInt(e.target.value) || 120))}
                    className="w-full bg-[#0A0A0A] border border-white/10 p-2.5 text-white text-xs rounded-lg text-center focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Tinggi Jendela (cm)</label>
                  <input
                    type="number"
                    value={windowHeight}
                    onChange={(e) => setWindowHeight(Math.max(10, parseInt(e.target.value) || 220))}
                    className="w-full bg-[#0A0A0A] border border-white/10 p-2.5 text-white text-xs rounded-lg text-center focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              {/* Aspect and style modifiers */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Mime Style</label>
                  <select
                    value={selectedStyle}
                    onChange={(e) => setSelectedStyle(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-white/10 text-xs text-white p-2.5 rounded-lg focus:border-[#D4AF37] focus:outline-none"
                  >
                    <option value="luxury premium room visual 4K">Luxury Premium Room</option>
                    <option value="minimalist cozy white interior focus">Minimalist Cozy</option>
                    <option value="cinematic golden hour photography extreme detail">Cinematic Golden Hour</option>
                    <option value="traditional classic palace drape drapery style">Traditional Royal Palace</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Rasio Output Gambar</label>
                  <select
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-white/10 text-xs text-white p-2.5 rounded-lg focus:border-[#D4AF37] focus:outline-none"
                  >
                    <option value="16:9">Landscape 16:9</option>
                    <option value="9:16">Portrait 9:16</option>
                    <option value="1:1">Standard Square 1:1</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex justify-between items-center bg-transparent">
                  <span>Deskripsi Prompt Sketsa Gorden Anda</span>
                  <span className="text-[9px] text-[#D4AF37] font-normal font-mono">Mendukung Bahasa Indonesia</span>
                </label>
                <textarea
                  value={curtainPrompt}
                  onChange={(e) => setCurtainPrompt(e.target.value)}
                  placeholder="Contoh: Gorden velvet warna navy dengan hiasan tali tassel emas di kamar tidur..."
                  rows={3}
                  className="w-full bg-[#0A0A0A] border border-white/10 p-2.5 rounded-lg text-white text-xs font-medium focus:border-[#D4AF37] placeholder-neutral-700 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/30"
                />

                {/* Suggestions generator tags */}
                <div className="space-y-1.5 mt-2">
                  <span className="block text-[9px] text-neutral-500 uppercase font-bold tracking-widest">Coba Templat Kreatif:</span>
                  <div className="flex flex-col gap-1.5">
                    {promptSuggestions.map((ps, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurtainPrompt(ps)}
                        className="text-[9px] text-left text-neutral-400 hover:text-[#D4AF37] bg-black hover:bg-neutral-900 border border-white/5 p-1.5 rounded transition-all truncate block cursor-pointer"
                      >
                        💡 {ps}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handleGenerateAI}
                  disabled={generating || generatingVideo}
                  className="bg-[#D4AF37] hover:bg-[#B8962D] active:translate-y-px text-black font-bold text-xs py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer w-full uppercase select-none font-sans shadow-[0_4px_15px_rgba(212,175,55,0.2)] disabled:opacity-50"
                >
                  <Image className="w-3.5 h-3.5 shrink-0" /> {generating ? "Menggambar..." : "Hasilkan Gambar"}
                </button>

                <button
                  onClick={handleGenerateVideoAI}
                  disabled={generatingVideo || generating}
                  className="border border-white/10 hover:border-white/20 hover:bg-white/5 bg-[#0A0A0A] text-white font-bold text-xs py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer w-full uppercase select-none font-sans disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" /> {generatingVideo ? "Memasukkan..." : "Hasilkan Video"}
                </button>
              </div>

              {/* Live Quotation Projection */}
              <div className="p-4 bg-[#111111] border border-[#D4AF37]/25 rounded-xl space-y-2">
                <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-widest font-serif">Kalkulasi Anggaran Layanan Gorden</h4>
                <div className="text-[11px] text-neutral-400 space-y-1 leading-normal font-sans">
                  <div className="flex justify-between">
                    <span>Pemakaian Bahan Gorden (+Keliman)</span>
                    <span className="text-neutral-200">{fabricMeters} Meter</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Harga Jasa Jahit & Rangka Set</span>
                    <span className="text-neutral-200">Termasuk</span>
                  </div>
                  <div className="flex justify-between border-t border-white/5 pt-1.5 mt-1">
                    <span className="font-bold text-[#D4AF37]">Estimasi Penawaran Zans Decor</span>
                    <span className="font-extrabold text-[#D4AF37] text-xs">Rp {priceEstimatePrice.toLocaleString("id-ID")}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Live visual screen output column */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Image Frame Canvas Screen */}
              <div className="bg-[#050505] border border-white/5 rounded-2xl overflow-hidden aspect-video flex flex-col justify-between p-4 relative min-h-[300px] shadow-inner">
                {generating || generatingVideo ? (
                  <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center gap-3 z-20">
                    <RefreshCw className="w-8 h-8 text-[#D4AF37] animate-spin" />
                    <span className="text-xs text-neutral-300 font-bold uppercase tracking-widest animate-pulse font-serif">
                      {generating ? "Gemini sedang menenun citra visual kain..." : "Sedang memeras render video cinematic loop..."}
                    </span>
                    <span className="text-[9px] text-neutral-500 block italic font-mono">Dibutuhkan beberapa saat. Harap menunggu.</span>
                  </div>
                ) : null}

                {/* Main Render Image / Video frame inside wrapper */}
                <div className="flex-1 flex items-center justify-center">
                  {generatedVideoUrl ? (
                    <div className="w-full h-full relative group">
                      <video
                        src={generatedVideoUrl}
                        controls
                        autoPlay
                        loop
                        playsInline
                        className="w-full h-full object-cover rounded-lg border border-white/5"
                      />
                      <div className="absolute bottom-4 right-4 bg-black/80 px-2.5 py-1.5 rounded-md border border-[#D4AF37]/20 text-[10px] text-[#D4AF37] font-bold flex items-center gap-1.5">
                        <Volume2 className="w-3.5 h-3.5 animate-bounce" /> Background Musik
                      </div>
                    </div>
                  ) : generatedImageUrl ? (
                    <div className="w-full h-full relative">
                      <img
                        src={generatedImageUrl}
                        alt="Gorden AI"
                        className="w-full h-full object-contain rounded-lg border border-white/5"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        onClick={() => {
                          const link = document.createElement("a");
                          link.href = generatedImageUrl;
                          link.download = `zansdecor_ai_layout.png`;
                          link.click();
                        }}
                        className="absolute bottom-3 right-3 bg-black/90 hover:bg-neutral-900 text-white text-[10px] font-bold py-1.5 px-3 rounded-lg border border-white/15 transition-all flex items-center gap-1 cursor-pointer"
                      >
                        Unduh Visual 📥
                      </button>
                    </div>
                  ) : (
                    <div className="text-center p-8 space-y-3">
                      <Image className="w-12 h-12 text-[#D4AF37]/50 mx-auto" />
                      <span className="block text-xs font-bold text-[#D4AF37] uppercase tracking-widest font-mono">Layar Visual Gorden Zans Decor</span>
                      <p className="text-[10px] text-neutral-400 max-w-xs leading-normal mx-auto font-sans">
                        Deskripsikan imajinasi Anda di panel sebelah kiri lalu klik tombol "Hasilkan Gambar" untuk melukis ilustrasi desain gorden kamar impian Anda secara dinamis.
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer overlay frame description */}
                {(generatedImageUrl || generatedVideoUrl) && (
                  <div className="border-t border-white/5 pt-3 mt-4 text-xs font-mono">
                    <div className="flex justify-between items-center text-neutral-400">
                      <span>Mesin Render: <strong className="text-[#D4AF37]">{engineType || 'Zans Render 1.0 (Gemini Engine)'}</strong></span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(curtainPrompt);
                          alert("Prompt gorden berhasil disalin ke clipboard!");
                        }}
                        className="text-[#D4AF37] text-[10px] uppercase font-bold hover:underline cursor-pointer"
                      >
                        Salin Deskripsi Prompt 📋
                      </button>
                    </div>
                    {generationNote && (
                      <p className="text-[10px] text-yellow-500/80 mt-1 italic leading-normal">
                        * {generationNote}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Order intake submitting block below the canvas */}
              <div className="bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-4 shadow-md">
                <h3 className="text-xs tracking-wider uppercase font-bold text-[#D4AF37] font-serif">Hubungi WhatsApp Desainer Zans Decor</h3>
                
                <form onSubmit={handleSendCustomOrderSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-neutral-400 font-bold mb-1">Nama Lengkap Anda</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Contoh: Ibu Rina Amalia"
                      className="w-full bg-[#0A0A0A] border border-white/10 p-2.5 text-white text-xs rounded-lg focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-neutral-400 font-bold mb-1">WhatsApp Anda</label>
                    <input
                      type="tel"
                      required
                      value={customerWA}
                      onChange={(e) => setCustomerWA(e.target.value)}
                      placeholder="Contoh: 0812XXXXXXXX"
                      className="w-full bg-[#0A0A0A] border border-white/10 p-2.5 text-white text-xs rounded-lg focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  {errorOrder && (
                    <div className="md:col-span-2 text-red-400 text-xs flex items-center gap-1 font-mono">
                      <AlertCircle className="w-3.5 h-3.5" /> {errorOrder}
                    </div>
                  )}

                  {successOrder && (
                    <div className="md:col-span-2 text-emerald-400 text-xs flex items-center gap-1.5 font-bold font-mono">
                      <Check className="w-4 h-4 text-emerald-400 animate-pulse" /> Form terkirim! Sistem mengalihkan Anda ke WhatsApp desainer Zans Decor...
                    </div>
                  )}

                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg hover:shadow-emerald-600/10 shrink-0"
                    >
                      Kirim Pesanan Ke WhatsApp & database <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* 5. TAB CONTENT: WRITE REVIEWS & TESTIMONIALS */}
      {activeTab === 'testi' && (
        <main className="flex-grow max-w-7xl mx-auto px-4 py-12 w-full space-y-10 animate-fade-in">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-serif font-bold text-white uppercase tracking-wider">Ekspresikan Penilaian Anda</h1>
            <p className="text-xs text-neutral-400 max-w-sm mx-auto font-sans">Masukan Anda membantu kami mempertahankan ketebalan kain gorden elit.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Form column */}
            <div className="lg:col-span-5 bg-[#111111] rounded-2xl border border-white/5 p-6 space-y-5 h-fit shadow-lg">
              <h3 className="text-md font-serif font-bold text-[#D4AF37] border-b border-white/5 pb-2 flex items-center gap-1.5">
                Tulis Kepuasan Pelanggan
              </h3>

              <form onSubmit={handlePostTestimonialSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-neutral-400 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Contoh: Nicholas Saputra"
                    className="w-full bg-[#0A0A0A] border border-white/10 p-2.5 text-white text-xs rounded-lg focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-neutral-400 mb-1 font-sans">Kategori Gorden</label>
                    <select
                      value={testiCategory}
                      onChange={(e) => setTestiCategory(e.target.value)}
                      className="w-full bg-[#0A0A0A] border border-white/10 text-xs text-neutral-300 p-2.5 rounded-lg focus:border-[#D4AF37] focus:outline-none"
                    >
                      <option value="Blackout">Blackout</option>
                      <option value="Silk Velvet">Silk Velvet</option>
                      <option value="Vitrase">Vitrase</option>
                      <option value="Roman Shade">Roman Shade</option>
                      <option value="Custom Gorden">Custom Gorden</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold tracking-wider text-[#D4AF37] mb-1 font-sans">Beri Bintang</label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(parseInt(e.target.value))}
                      className="w-full bg-[#0A0A0A] border border-white/10 text-xs text-[#D4AF37] p-2.5 rounded-lg font-bold font-mono focus:border-[#D4AF37] focus:outline-none"
                    >
                      <option value="5">★★★★★ (5 Bintang)</option>
                      <option value="4">★★★★☆ (4 Bintang)</option>
                      <option value="3">★★★☆☆ (3 Bintang)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-neutral-400 mb-1">Komentar Penilaian</label>
                  <textarea
                    required
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Tuliskan kepuasan Anda tentang hasil jahitan gorden Zans Decor..."
                    rows={4}
                    className="w-full bg-[#0A0A0A] border border-white/10 p-2.5 rounded-lg text-white text-xs placeholder-neutral-700 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/30 resize-none"
                  />
                </div>

                {testiSuccess && (
                  <div className="text-emerald-400 text-xs flex items-center gap-1 font-semibold font-mono">
                    <Check className="w-4 h-4" /> Testimoni berhasil diterbitkan ke halaman utama! Terima kasih.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingTesti || !reviewText}
                  className="w-full bg-[#D4AF37] hover:bg-[#B8962D] text-black font-bold text-xs py-2.5 rounded-xl uppercase tracking-widest transition-all cursor-pointer select-none disabled:opacity-50"
                >
                  {submittingTesti ? "Mengirimkan..." : "Posting Penilaian"}
                </button>
              </form>
            </div>

            {/* Existing feedback column */}
            <div className="lg:col-span-7 space-y-4 max-h-[500px] overflow-y-auto pr-1">
              <h3 className="text-md font-serif font-semibold text-white mb-4">Ulasan Komunitas Zans Decor</h3>
              {testimonials.map((t) => (
                <div key={t.id} className="p-5 rounded-2xl bg-[#111111] border border-white/5 space-y-3 shadow-md">
                   <div className="flex items-center justify-between">
                    <strong className="text-xs text-white/95">{t.nama}</strong>
                    <span className="text-[10px] text-neutral-500 font-mono">{t.tanggal}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5 text-[#D4AF37]">
                      {[...Array(t.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                      ))}
                    </div>
                    <span className="text-[9px] uppercase tracking-wider font-bold bg-black border border-white/5 rounded px-2 py-0.5 text-neutral-400">
                      {t.kategori}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300 italic">"{t.komentar}"</p>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* 6. BOTTOM DETAILED PRODUCT MODAL COMPONENT */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] rounded-2xl border border-[#D4AF37]/35 max-w-lg w-full overflow-hidden shadow-2xl relative">
            <div className="h-56 bg-black overflow-hidden relative border-b border-white/5">
              <img src={selectedProduct.gambar} alt={selectedProduct.nama_produk} className="w-full h-full object-cover" />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute right-3.5 top-3.5 bg-black/80 hover:bg-neutral-950 text-white font-bold p-2 leading-none rounded-full cursor-pointer border border-white/15"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold tracking-widest text-[#D4AF37] bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded px-2.5 py-0.5 w-fit block">
                  {selectedProduct.kategori}
                </span>
                <h3 className="text-lg font-serif font-bold text-white leading-snug">{selectedProduct.nama_produk}</h3>
              </div>

              <div className="flex items-center justify-between py-2 border-y border-white/5">
                <span className="text-xs text-neutral-400">Harga Satuan Normal</span>
                <span className="text-xl font-serif font-bold text-[#D4AF37]">Rp {selectedProduct.harga_jual.toLocaleString("id-ID")}</span>
              </div>

              <div className="space-y-1.5">
                <h5 className="text-[10px] uppercase font-bold text-[#D4AF37] tracking-wider">Garansi Keunggulan Zans Decor:</h5>
                <ul className="text-xs text-neutral-400 space-y-1 font-sans list-disc list-inside">
                  <li>Bahan gorden premium anti luntur dan meredam hawa panas jendela.</li>
                  <li>Jahitan butik dobel rapi berkualitas kerajinan tangan lokal berpengalaman.</li>
                  <li>Serta ring minimalis awet anti karat ditarik geser bebas seret.</li>
                  <li>Tersedia pengadaan survei lokasi dan pengukuran presisi gratis wilayah Jabodetabek.</li>
                </ul>
              </div>

              <div className="pt-4 flex justify-between gap-3 border-t border-white/5">
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="px-4 py-2 bg-[#0A0A0A] border border-white/10 hover:border-white/20 rounded-xl text-neutral-400 text-xs font-semibold cursor-pointer text-center flex-1"
                >
                  Kembali
                </button>

                <a
                  href={`https://wa.me/6285155388850?text=Halo%20Zans%20Decor,%20saya%20tertarik%20dengan%20produk%20Gorden:%20*${encodeURIComponent(selectedProduct.nama_produk)}*%20seharga%20Rp%20${selectedProduct.harga_jual.toLocaleString()}`}
                  target="_blank"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl text-center uppercase tracking-wider flex-1 flex items-center justify-center gap-1.5"
                >
                  Tanya Desainer WA <Send className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Footer Premium area */}
      <footer className="bg-[#0A0A0A] border-t border-white/5 py-12 px-4 text-center text-xs text-neutral-400 font-sans mt-16">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-center gap-1 opacity-95">
            <span className="font-serif font-bold tracking-widest text-[#D4AF37] text-sm">ZANS DECOR</span>
            <span className="text-white/60 text-[11px] font-sans font-medium uppercase tracking-[0.1em]">- Premium Curtains & Luxury Interior Studio</span>
          </div>
          <p className="max-w-lg mx-auto leading-normal text-neutral-400 text-[11px]">
            Showroom pusat: Jl. Kemang Timur No. 42B, Mampang Prapatan, Jakarta Selatan. Melayani pengerjaan pesanan gorden hotel, rumah utama, dan apartemen di seluruh Nusantara.
          </p>
          <div className="pt-4 border-t border-white/5 text-[10px] text-white/20 font-mono">
            &copy; 2026 Zans Decor. All Rights Reserved. Crafted with Premium Modern SaaS Dashboard Fallback.
          </div>
        </div>
      </footer>
    </div>
  );
}
