/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { Product } from "../types";
import { Plus, Edit2, Trash2, Search, Filter, AlertCircle, FileText, Download, Image, Upload, X } from "lucide-react";

interface ProductsModuleProps {
  products: Product[];
  onAddProduct: (prod: Partial<Product>) => Promise<void>;
  onEditProduct: (id: string, prod: Partial<Product>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onRefresh?: () => Promise<void>;
}

export default function ProductsModule({ products, onAddProduct, onEditProduct, onDeleteProduct, onRefresh }: ProductsModuleProps) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");

  // Selection/Modals state
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string>("");

  // Product Form states
  const [namaProduk, setNamaProduk] = useState<string>("");
  const [kategori, setKategori] = useState<string>("Blackout");
  const [hargaModal, setHargaModal] = useState<number>(200000);
  const [hargaJual, setHargaJual] = useState<number>(400000);
  const [stok, setStok] = useState<number>(10);
  const [gambarUrl, setGambarUrl] = useState<string>("");

  // Upload/Import states
  const [fileUploading, setFileUploading] = useState<boolean>(false);
  const [openImportModal, setOpenImportModal] = useState<boolean>(false);
  const [parsedProducts, setParsedProducts] = useState<any[]>([]);
  const [importing, setImporting] = useState<boolean>(false);
  const [importError, setImportError] = useState<string>("");
  const [importSuccess, setImportSuccess] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const csvFileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  const categories = ["Semua", "Blackout", "Silk Velvet", "Vitrase", "Roman Shade", "Aksesoris/Lainnya"];

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.nama_produk.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === "Semua" || p.kategori === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Paginated chunk
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedId("");
    setNamaProduk("");
    setKategori("Blackout");
    setHargaModal(200000);
    setHargaJual(400000);
    setStok(10);
    setGambarUrl("");
    setError("");
    setOpenModal(true);
  };

  const handleOpenEdit = (prod: Product) => {
    setIsEditing(true);
    setSelectedId(prod.id);
    setNamaProduk(prod.nama_produk);
    setKategori(prod.kategori);
    setHargaModal(prod.harga_modal);
    setHargaJual(prod.harga_jual);
    setStok(prod.stok);
    setGambarUrl(prod.gambar);
    setError("");
    setOpenModal(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaProduk) {
      setError("Nama produk harus diisi!");
      return;
    }
    setLoading(true);

    try {
      const payload = {
        nama_produk: namaProduk,
        kategori,
        harga_modal: hargaModal,
        harga_jual: hargaJual,
        stok,
        gambar: gambarUrl || "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80"
      };

      if (isEditing) {
        await onEditProduct(selectedId, payload);
      } else {
        await onAddProduct(payload);
      }
      setOpenModal(false);
    } catch (err: any) {
      setError("Gagal memproses pengiriman produk.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus produk gorden "${name}"? Tindakan ini tidak bisa dibatalkan.`)) {
      try {
        await onDeleteProduct(id);
      } catch (err) {
        alert("Gagal menghapus produk");
      }
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    setFileUploading(true);
    setError("");

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;
        try {
          const resp = await fetch("/api/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileName: file.name,
              fileData: base64Data
            })
          });
          const data = await resp.json();
          if (resp.ok && data.success && data.url) {
            setGambarUrl(data.url);
          } else {
            setError(data.message || "Gagal mengunggah file gambar");
          }
        } catch (uploadErr) {
          setError("Gagal menghubungi server untuk mengunggah gambar.");
        } finally {
          setFileUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setError("Gagal memproses file lokal: " + err.message);
      setFileUploading(false);
    }
  };

  const handleCSVJSONSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError("");
    setImportSuccess("");
    setParsedProducts([]);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const text = evt.target?.result as string;
        if (!text) throw new Error("File kosong");

        if (file.name.endsWith(".json")) {
          const jsonArr = JSON.parse(text);
          if (!Array.isArray(jsonArr)) {
            throw new Error("Format JSON harus berupa Array dari objek produk.");
          }
          const formatted = jsonArr.map((item: any) => ({
            nama_produk: item.nama_produk || item.nama || "",
            kategori: item.kategori || "Blackout",
            harga_modal: parseFloat(item.harga_modal) || parseFloat(item.hpp) || 0,
            harga_jual: parseFloat(item.harga_jual) || parseFloat(item.harga) || 0,
            stok: parseInt(item.stok) || parseInt(item.stok_kain) || 0,
            gambar: item.gambar || item.gambarUrl || ""
          })).filter((p: any) => p.nama_produk);
          
          if (formatted.length === 0) {
            throw new Error("Tidak menemukan data produk gorden yang valid di file JSON.");
          }
          setParsedProducts(formatted);
        } else if (file.name.endsWith(".csv")) {
          const lines = text.split(/\r?\n/);
          if (lines.length < 2) {
            throw new Error("File CSV tidak memiliki data.");
          }
          
          const headerLine = lines[0].toLowerCase();
          const headers = headerLine.split(",").map((h: string) => h.trim().replace(/^"|"$/g, ''));
          
          const formatted = lines.slice(1).map((line) => {
            if (!line.trim()) return null;
            
            const values: string[] = [];
            let current = "";
            let inQuotes = false;
            for (let i = 0; i < line.length; i++) {
              const char = line[i];
              if (char === '"') {
                inQuotes = !inQuotes;
              } else if (char === "," && !inQuotes) {
                values.push(current.trim());
                current = "";
              } else {
                current += char;
              }
            }
            values.push(current.trim());

            if (values.length < 2) return null;

            const nameIdx = headers.indexOf("nama_produk") !== -1 ? headers.indexOf("nama_produk") : headers.indexOf("nama") !== -1 ? headers.indexOf("nama") : 0;
            const catIdx = headers.indexOf("kategori") !== -1 ? headers.indexOf("kategori") : 1;
            const modalIdx = headers.indexOf("harga_modal") !== -1 ? headers.indexOf("harga_modal") : headers.indexOf("hpp") !== -1 ? headers.indexOf("hpp") : 2;
            const sellIdx = headers.indexOf("harga_jual") !== -1 ? headers.indexOf("harga_jual") : headers.indexOf("harga") !== -1 ? headers.indexOf("harga") : 3;
            const stockIdx = headers.indexOf("stok") !== -1 ? headers.indexOf("stok") : 4;
            const imgIdx = headers.indexOf("gambar") !== -1 ? headers.indexOf("gambar") : 5;

            const nameVal = values[nameIdx]?.replace(/^"|"$/g, "") || "";
            const catVal = values[catIdx]?.replace(/^"|"$/g, "") || "Blackout";
            const modalVal = parseFloat(values[modalIdx]) || 0;
            const sellVal = parseFloat(values[sellIdx]) || 0;
            const stockVal = parseInt(values[stockIdx]) || 0;
            const imgVal = values[imgIdx]?.replace(/^"|"$/g, "") || "";

            if (!nameVal) return null;
            return {
              nama_produk: nameVal,
              kategori: catVal,
              harga_modal: modalVal,
              harga_jual: sellVal,
              stok: stockVal,
              gambar: imgVal
            };
          }).filter(Boolean);

          if (formatted.length === 0) {
            throw new Error("Tidak menemukan baris data gorden yang valid di file CSV.");
          }
          setParsedProducts(formatted);
        } else {
          throw new Error("Format berkas tidak didukung. Harap pilih file .csv atau .json!");
        }
      } catch (err: any) {
        setImportError("Kesalahan membaca berkas: " + err.message);
      }
    };
    reader.readAsText(file);
  };

  const executeBulkImport = async () => {
    if (parsedProducts.length === 0) return;
    setImporting(true);
    setImportError("");
    setImportSuccess("");

    try {
      const resp = await fetch("/api/products/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: parsedProducts })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        setImportSuccess(`Sukses! Berhasil mengimpor ${data.count} gorden ke database.`);
        setParsedProducts([]);
        
        setTimeout(async () => {
          setOpenImportModal(false);
          setImportSuccess("");
          if (onRefresh) {
            await onRefresh();
          } else {
            window.location.reload();
          }
        }, 1200);
      } else {
        setImportError(data.message || "Gagal mengimpor produk secara massal.");
      }
    } catch (err: any) {
      setImportError("Koneksi gagal saat menyinkronkan data impor.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div id="products-management-page" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight text-white">Katalog Gorden & Stok</h1>
          <p className="text-sm text-neutral-400">
            Kelola data produk gorden mewah, perbarui stok kain, tentukan harga dasar HPP, dan ekspor instan.
          </p>
        </div>

        <div className="flex gap-2.5 font-sans flex-wrap">
          <button
            type="button"
            onClick={() => {
              setImportError("");
              setImportSuccess("");
              setParsedProducts([]);
              setOpenImportModal(true);
            }}
            className="text-white border border-[#D4AF37]/20 hover:border-[#D4AF37]/50 bg-[#0A0A0A] hover:bg-[#111] transition-all font-semibold rounded-xl text-xs py-2 px-3 flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Upload className="w-4 h-4 text-[#D4AF37]" /> Import Bulk (CSV/JSON)
          </button>

          <button
            onClick={() => window.open("/api/reports/csv/products")}
            className="text-white border border-white/10 hover:border-[#D4AF37]/50 bg-[#0A0A0A] hover:bg-neutral-900 transition-all font-semibold rounded-xl text-xs py-2 px-3 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#D4AF37]" /> Export CSV
          </button>

          <button
            onClick={handleOpenAdd}
            className="bg-[#D4AF37] hover:bg-[#B8962D] text-black text-xs font-bold py-2 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all col-span-1 shadow-md"
          >
            <Plus className="w-4 h-4 stroke-2 text-black" /> Tambah Gorden
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#111111] rounded-2xl border border-white/5 p-4 flex flex-col sm:flex-row gap-3 shadow-md">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari nama gorden pilihan Anda..."
            className="w-full bg-[#0A0A0A] border border-white/10 focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/30 rounded-lg py-1.5 pl-10 pr-3 text-white text-xs placeholder-neutral-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 sm:gap-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              className={`text-[10px] uppercase tracking-wider font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#D4AF37]/10 border-[#D4AF37]/35 text-[#D4AF37]"
                  : "bg-black border-white/5 hover:border-white/10 hover:text-white text-neutral-400"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products list grid */}
      {paginatedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {paginatedProducts.map((p) => (
            <div
              key={p.id}
              className="bg-[#111111] hover:border-[#D4AF37]/30 transition-all duration-300 rounded-2xl border border-white/5 p-4 flex flex-col justify-between group overflow-hidden shadow-md"
            >
              <div className="space-y-3">
                {/* Images */}
                <div className="w-full h-40 bg-black rounded-xl overflow-hidden relative border border-white/5">
                  <img
                    src={p.gambar || "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80"}
                    alt={p.nama_produk}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute left-2.5 top-2.5 text-[10px] uppercase tracking-wider font-extrabold bg-[#050505]/95 text-[#D4AF37] px-2.5 py-1 rounded-md border border-[#D4AF37]/25 shadow-md">
                    {p.kategori}
                  </span>

                  {p.stok < 5 && (
                    <span className="absolute right-2.5 top-2.5 text-[9px] font-extrabold bg-red-950 text-red-300 border border-red-800/40 px-2 py-0.5 rounded animate-pulse">
                      STOK TIPIS
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-neutral-100 font-serif font-bold group-hover:text-[#D4AF37] transition-colors line-clamp-2 min-h-[2.5rem] text-sm">
                    {p.nama_produk}
                  </h3>
                  <div className="flex items-center gap-1 mt-1 text-[9px] text-neutral-500 font-mono">
                    <span>ID: {p.id}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-white/5">
                  <div>
                    <span className="block text-[8px] uppercase tracking-wider text-neutral-500 font-bold mb-0.5 font-mono">Harga HPP</span>
                    <span className="text-xs font-semibold text-neutral-400">Rp {p.harga_modal.toLocaleString("id-ID")}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] uppercase tracking-wider text-[#D4AF37] font-bold mb-0.5 font-mono">Harga Jual</span>
                    <span className="text-xs font-serif font-bold text-[#D4AF37]">Rp {p.harga_jual.toLocaleString("id-ID")}</span>
                  </div>
                </div>
              </div>

              {/* Action feet */}
              <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-4">
                <span className="text-xs text-neutral-400 font-mono">
                  Stok: <strong className={`font-semibold ${p.stok < 5 ? 'text-red-400' : 'text-neutral-100'}`}>{p.stok} Mtr/Set</strong>
                </span>

                <div className="flex gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(p)}
                    className="p-1.5 bg-[#0A0A0A] hover:bg-neutral-900 text-neutral-400 hover:text-white rounded-lg border border-white/10 transition-colors cursor-pointer"
                    title="Ubah Produk"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDelete(p.id, p.nama_produk)}
                    className="p-1.5 bg-red-950/20 hover:bg-red-900/30 text-red-400 hover:text-red-300 rounded-lg border border-red-900/20 transition-colors cursor-pointer"
                    title="Hapus Produk"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#111111] border border-white/5 text-center py-16 rounded-2xl flex flex-col items-center justify-center gap-2 shadow-md font-sans">
          <AlertCircle className="w-8 h-8 text-[#D4AF37]" />
          <h4 className="text-sm font-serif font-bold text-neutral-300">Gorden Tidak Ditemukan</h4>
          <p className="text-xs text-neutral-500 max-w-sm">
            Tidak ada produk gorden yang sesuai kata kunci pencarian atau penyaringan kategori Anda.
          </p>
        </div>
      )}

      {/* Pagination controls footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 pt-4 font-sans">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            className="px-4 py-1.5 bg-black border border-white/10 hover:border-[#D4AF37]/50 text-neutral-300 text-xs rounded-lg disabled:opacity-40 cursor-pointer transition-all"
          >
            &larr; Kembali
          </button>
          <span className="text-xs text-neutral-400 px-3 py-1 bg-[#111111] border border-white/5 rounded-md font-mono">
            Halaman {currentPage} dari {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            className="px-4 py-1.5 bg-black border border-white/10 hover:border-[#D4AF37]/50 text-neutral-300 text-xs rounded-lg disabled:opacity-40 cursor-pointer transition-all"
          >
            Lanjut &rarr;
          </button>
        </div>
      )}

      {/* CRUD Add/Edit Product Modal Dialog */}
      {openModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
          <div className="bg-[#050505] rounded-2xl border border-[#D4AF37]/25 max-w-md w-full overflow-hidden shadow-2xl relative">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-sm font-serif font-bold text-white uppercase tracking-wider">
                {isEditing ? "Ubah Data Gorden" : "Tambah Gorden Premium Baru"}
              </h3>
              <button
                onClick={() => setOpenModal(false)}
                className="text-neutral-500 hover:text-white transition-colors p-1 cursor-pointer font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-950/20 border border-red-900/40 rounded-lg p-3 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> {error}
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-neutral-400 mb-1">Nama Produk Gorden</label>
                <input
                  type="text"
                  required
                  value={namaProduk}
                  onChange={(e) => setNamaProduk(e.target.value)}
                  placeholder="Contoh: Gorden Blackout Satin Gold V2"
                  className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/20 placeholder-neutral-650"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-neutral-400 mb-1">Kategori</label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
                  >
                    <option value="Blackout">Blackout</option>
                    <option value="Silk Velvet">Silk Velvet</option>
                    <option value="Vitrase">Vitrase</option>
                    <option value="Roman Shade">Roman Shade</option>
                    <option value="Aksesoris/Lainnya">Aksesoris/Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-neutral-400 mb-1">Stok Kain (set/mtr)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stok}
                    onChange={(e) => setStok(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-xs focus:border-[#D4AF37] focus:onfocus_mode focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-neutral-400 mb-1">Harga Modal HPP (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={hargaModal}
                    onChange={(e) => setHargaModal(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none font-semibold text-neutral-300"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-neutral-400 mb-1">Harga Jual Normal (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={hargaJual}
                    onChange={(e) => setHargaJual(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none font-bold text-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-neutral-400 mb-1">Gambar Wallpaper Gorden</label>
                
                {gambarUrl && (
                  <div className="mb-2.5 relative w-full h-24 bg-[#0a0a0a] rounded-xl border border-white/5 overflow-hidden flex items-center justify-center">
                    <img 
                      src={gambarUrl} 
                      alt="Preview" 
                      className="h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={() => setGambarUrl("")}
                      className="absolute top-1 right-1 bg-black/60 hover:bg-black/95 text-white rounded-full p-1 cursor-pointer transition-colors"
                      title="Hapus gambar"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex gap-2">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={gambarUrl}
                      onChange={(e) => setGambarUrl(e.target.value)}
                      placeholder="URL Unsplash atau link JPEG..."
                      className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-xs focus:border-[#D4AF37] focus:outline-none placeholder-neutral-650"
                    />
                  </div>
                  
                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={fileUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="h-full bg-black border border-white/10 hover:border-[#D4AF37]/50 disabled:opacity-50 text-neutral-300 font-bold px-3 py-2.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {fileUploading ? "Mengunggah..." : "Pilih File"}
                    </button>
                  </div>
                </div>

                <p className="text-[10px] text-neutral-500 mt-1.5 flex items-center gap-1">
                  <Image className="w-3.5 h-3.5 text-neutral-500" /> 
                  Bisa paste link gambar atau klik 'Pilih File' untuk mengunggah dari local device.
                </p>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="px-4 py-2 border border-white/10 text-neutral-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-[#D4AF37] hover:bg-[#B8962D] text-black rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-md"
                >
                  {loading ? "Menyimpan..." : isEditing ? "Perbarui Gorden" : "Posting Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Bulk CSV/JSON Modal */}
      {openImportModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
          <div className="bg-[#050505] rounded-2xl border border-[#D4AF37]/25 max-w-2xl w-full overflow-hidden shadow-2xl relative">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-sm font-serif font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#D4AF37]" /> Import Gorden Dari File Local (.csv / .json)
              </h3>
              <button
                onClick={() => setOpenImportModal(false)}
                className="text-neutral-500 hover:text-white transition-colors p-1 cursor-pointer font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {importError && (
                <div id="import-error-alert" className="bg-red-950/20 border border-red-900/40 rounded-lg p-3 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {importError}
                </div>
              )}

              {importSuccess && (
                <div id="import-success-alert" className="bg-[#0f3c1f]/40 border border-emerald-950/60 rounded-lg p-3 text-emerald-300 text-xs flex items-center gap-2">
                  <span className="text-emerald-400">✓</span> {importSuccess}
                </div>
              )}

              {/* Format Guide */}
              <div className="bg-[#111] border border-white/5 rounded-xl p-3.5 space-y-2 text-xs">
                <span className="font-bold text-[#D4AF37] block">Petunjuk Format File:</span>
                <p className="text-neutral-400 text-[11px] leading-relaxed">
                  Gunakan struktur kolom di bawah ini dalam draf berkas Anda:
                </p>
                <div className="bg-black/40 rounded p-2 text-[10px] font-mono whitespace-pre overflow-x-auto text-neutral-300 border border-white/5">
                  {"# Format CSV:\n"}
                  {"nama_produk,kategori,harga_modal,harga_jual,stok,gambar\n"}
                  {"Gorden Blackout Gold,Blackout,150000,300000,15,https://...\n\n"}
                  {"# Format JSON:\n"}
                  {"[\n"}
                  {"  {\n"}
                  {"    \"nama_produk\": \"Gorden Velvet Royal\",\n"}
                  {"    \"kategori\": \"Silk Velvet\",\n"}
                  {"    \"harga_modal\": 200000,\n"}
                  {"    \"harga_jual\": 450000,\n"}
                  {"    \"stok\": 10,\n"}
                  {"    \"gambar\": \"\"\n"}
                  {"  }\n"}
                  {"]"}
                </div>
              </div>

              {/* Selector Zone */}
              <div className="space-y-2">
                <label className="block text-[10px] uppercase font-bold tracking-wider text-neutral-400">Pilih Berkas Lokal</label>
                <input
                  type="file"
                  ref={csvFileInputRef}
                  accept=".csv, .json"
                  onChange={handleCSVJSONSelect}
                  className="hidden"
                />
                
                <div 
                  onClick={() => csvFileInputRef.current?.click()}
                  className="border-2 border-dashed border-white/10 hover:border-[#D4AF37]/40 rounded-xl p-6 text-center cursor-pointer bg-black/20 hover:bg-black/40 transition-all space-y-2"
                >
                  <Upload className="w-8 h-8 text-[#D4AF37] mx-auto opacity-75" />
                  <p className="text-xs text-neutral-300 font-semibold">Klik untuk memilih file dari komputer Anda</p>
                  <p className="text-[10px] text-neutral-500">Mendukung berkas berekstensi .csv atau .json</p>
                </div>
              </div>

              {/* Parsed List Preview */}
              {parsedProducts.length > 0 && (
                <div className="space-y-2.5">
                  <span className="font-bold text-white text-xs block">Preview Data Gorden Terdeteksi ({parsedProducts.length} item):</span>
                  <div className="border border-white/5 bg-black/20 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                    <table className="w-full text-left text-xs text-neutral-300 font-sans">
                      <thead>
                        <tr className="bg-neutral-900 text-neutral-400 text-[10px] uppercase font-bold-none border-b border-white/5">
                          <th className="p-2.5">Nama Produk</th>
                          <th className="p-2.5">Kategori</th>
                          <th className="p-2.5 text-right">HPP</th>
                          <th className="p-2.5 text-right">Jual</th>
                          <th className="p-2.5 text-right">Stok</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {parsedProducts.map((p, idx) => (
                          <tr key={idx} className="hover:bg-white/5">
                            <td className="p-2.5 truncate max-w-[180px] font-medium text-white">{p.nama_produk}</td>
                            <td className="p-2.5">{p.kategori}</td>
                            <td className="p-2.5 text-right text-neutral-400 font-mono">Rp {p.harga_modal.toLocaleString()}</td>
                            <td className="p-2.5 text-right text-[#D4AF37] font-semibold font-mono">Rp {p.harga_jual.toLocaleString()}</td>
                            <td className="p-2.5 text-right font-mono">{p.stok} mtr</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setOpenImportModal(false);
                    setParsedProducts([]);
                  }}
                  className="px-4 py-2 border border-white/10 text-neutral-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={importing || parsedProducts.length === 0}
                  onClick={executeBulkImport}
                  className="px-5 py-2 bg-[#D4AF37] hover:bg-[#B8962D] disabled:opacity-40 text-black rounded-xl text-xs font-bold cursor-pointer transition-all shadow-md flex items-center gap-1.5"
                >
                  {importing ? "Mengimpor..." : `Impor ${parsedProducts.length} Gorden`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
