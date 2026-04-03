/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Calendar, 
  User, 
  School, 
  Printer, 
  List, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  ChevronRight,
  Search,
  FileText,
  ExternalLink,
  Settings,
  Plus,
  Trash2,
  Save
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { KAZANIMLAR_2_SINIF, Kazanim } from './data/kazanimlar';
import { WEEKLY_KAZANIMLAR_2_SINIF } from './data/weekly_plans';

// --- CONSTANTS ---
const SINIFLAR = ["1. Sınıf", "2. Sınıf", "3. Sınıf", "4. Sınıf"];
const HAFTALAR = Array.from({ length: 38 }, (_, i) => `${i + 1}. Hafta`);
const GUNLER = ["PAZARTESİ", "SALI", "ÇARŞAMBA", "PERŞEMBE", "CUMA"];

const DERS_SAATLERI: Record<string, Record<string, number>> = {
  "1. Sınıf": {
    "TÜRKÇE": 10,
    "MATEMATİK": 5,
    "HAYAT BİLGİSİ": 4,
    "GÖRSEL SANATLAR": 1,
    "MÜZİK": 1,
    "BEDEN EĞİTİMİ VE OYUN": 5,
    "SERBEST ETKİNLİKLER": 4,
  },
  "2. Sınıf": {
    "TÜRKÇE": 10,
    "MATEMATİK": 5,
    "HAYAT BİLGİSİ": 4,
    "İNGİLİZCE": 2,
    "GÖRSEL SANATLAR": 1,
    "MÜZİK": 1,
    "BEDEN EĞİTİMİ VE OYUN": 5,
    "SERBEST ETKİNLİKLER": 2,
  },
  "3. Sınıf": {
    "TÜRKÇE": 8,
    "MATEMATİK": 5,
    "HAYAT BİLGİSİ": 3,
    "FEN BİLİMLERİ": 3,
    "İNGİLİZCE": 2,
    "GÖRSEL SANATLAR": 1,
    "MÜZİK": 1,
    "BEDEN EĞİTİMİ VE OYUN": 5,
    "SERBEST ETKİNLİKLER": 2,
  },
  "4. Sınıf": {
    "TÜRKÇE": 8,
    "MATEMATİK": 5,
    "FEN BİLİMLERİ": 3,
    "SOSYAL BİLGİLER": 3,
    "İNGİLİZCE": 2,
    "DİN KÜLTÜRÜ": 2,
    "GÖRSEL SANATLAR": 1,
    "MÜZİK": 1,
    "BEDEN EĞİTİMİ VE OYUN": 2,
    "TRAFİK GÜVENLİĞİ": 1,
    "İNSAN HAKLARI": 2,
  }
};

const DERSLER_LISTESI = [
  "MATEMATİK", 
  "HAYAT BİLGİSİ", 
  "TÜRKÇE", 
  "MÜZİK", 
  "GÖRSEL SANATLAR", 
  "BEDEN EĞİTİMİ VE OYUN", 
  "SERBEST ETKİNLİKLER", 
  "İNGİLİZCE",
  "FEN BİLİMLERİ",
  "SOSYAL BİLGİLER",
  "DİN KÜLTÜRÜ",
  "TRAFİK GÜVENLİĞİ",
  "İNSAN HAKLARI"
];

type Schedule = Record<string, string[]>; // gun -> [ders1, ders2, ...]

export default function App() {
  const [activeTab, setActiveTab] = useState<"haftalik" | "kazanim" | "program">("haftalik");
  
  // Tab 1 State
  const [formData, setFormData] = useState({
    sinif: "2. Sınıf",
    hafta: "13. Hafta",
    ogretmen: "EMRAH PEKŞEN",
    sinifAdi: "A",
    okul: "O.Ç OKULU",
    baslangic: "08-12-2025",
    bitis: "12-12-2025"
  });
  const [error, setError] = useState("");

  // Ders Programı State (Default empty)
  const [program, setProgram] = useState<Schedule>(() => {
    const saved = localStorage.getItem('ders_programi');
    if (saved) return JSON.parse(saved);
    return GUNLER.reduce((acc, gun) => ({ ...acc, [gun]: Array(6).fill("") }), {});
  });

  // Haftalık Seçilen Kazanımlar State
  const [selectedKazanimlar, setSelectedKazanimlar] = useState<Record<string, Kazanim[]>>(() => {
    // gun -> [kazanim1, kazanim2, ...]
    return GUNLER.reduce((acc, gun) => ({ ...acc, [gun]: Array(6).fill({ kod: "", aciklama: "" }) }), {});
  });

  // Auto-populate kazanımlar based on week and program
  useEffect(() => {
    if (formData.sinif === "2. Sınıf") {
      const weekNumber = parseInt(formData.hafta.split(".")[0]);
      const weekPlan = WEEKLY_KAZANIMLAR_2_SINIF[weekNumber];
      
      if (weekPlan) {
        const newSelected: Record<string, Kazanim[]> = {};
        GUNLER.forEach(gun => {
          const dayLessons = program[gun];
          const gunKazanimlar = dayLessons.map((ders) => {
            if (ders && weekPlan[ders]) {
              const codes = weekPlan[ders];
              const descriptions = codes.map(code => {
                const k = KAZANIMLAR_2_SINIF[ders]?.find(item => item.kod === code);
                return k ? k.aciklama : code;
              });
              
              return {
                kod: codes.join(", "),
                aciklama: descriptions.join(" / ")
              };
            }
            return { kod: "", aciklama: "" };
          });
          newSelected[gun] = gunKazanimlar;
        });
        setSelectedKazanimlar(newSelected);
      }
    }
  }, [formData.hafta, formData.sinif, program]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleProgramChange = (gun: string, index: number, value: string) => {
    const currentCounts = GUNLER.reduce((acc, g) => {
      program[g].forEach(d => {
        if (d) acc[d] = (acc[d] || 0) + 1;
      });
      return acc;
    }, {} as Record<string, number>);

    const oldValue = program[gun][index];
    const targetLimit = DERS_SAATLERI[formData.sinif]?.[value] || 0;

    if (value !== "" && value !== oldValue) {
      const currentCount = currentCounts[value] || 0;
      if (targetLimit > 0 && currentCount >= targetLimit) {
        setError(`${value} dersi için haftalık limit (${targetLimit}) dolmuştur!`);
        return;
      }
    }

    setError("");
    const newProgram = { ...program };
    newProgram[gun][index] = value;
    setProgram(newProgram);
    localStorage.setItem('ders_programi', JSON.stringify(newProgram));
  };

  const handleKazanimSelect = (gun: string, index: number, kazanim: Kazanim) => {
    const newSelected = { ...selectedKazanimlar };
    newSelected[gun][index] = kazanim;
    setSelectedKazanimlar(newSelected);
  };

  const handlePrint = () => {
    if (!formData.sinif || !formData.hafta || !formData.ogretmen) {
      setError("Lütfen Sınıf, Hafta ve Öğretmen Adı alanlarını doldurunuz!");
      return;
    }

    // Check lesson counts
    const currentCounts = GUNLER.reduce((acc, g) => {
      program[g].forEach(d => {
        if (d) acc[d] = (acc[d] || 0) + 1;
      });
      return acc;
    }, {} as Record<string, number>);

    const limits = DERS_SAATLERI[formData.sinif] || {};
    const missingDersler: string[] = [];
    const extraDersler: string[] = [];

    Object.entries(limits).forEach(([ders, limit]) => {
      const current = currentCounts[ders] || 0;
      if (current < limit) missingDersler.push(`${ders} (${limit - current} eksik)`);
      if (current > limit) extraDersler.push(`${ders} (${current - limit} fazla)`);
    });

    if (missingDersler.length > 0 || extraDersler.length > 0) {
      let msg = "Ders programı çizelgeye uygun değil!\n";
      if (missingDersler.length > 0) msg += "Eksik dersler: " + missingDersler.join(", ") + "\n";
      if (extraDersler.length > 0) msg += "Fazla dersler: " + extraDersler.join(", ");
      setError(msg);
      return;
    }

    window.print();
  };

  const getDayDate = (startDateStr: string, dayIndex: number) => {
    if (!startDateStr) return "";
    try {
      const parts = startDateStr.split("-");
      if (parts.length !== 3) return "";
      const [d, m, y] = parts.map(Number);
      const date = new Date(y, m - 1, d);
      date.setDate(date.getDate() + dayIndex);
      return date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) {
      return "";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-100">
      {/* Header - Hidden in print */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 print-hidden">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <BookOpen className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">Akıllı Sınıf Defteri</h1>
              <p className="text-xs text-slate-500 font-medium">2025-2026 Eğitim-Öğretim Yılı</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => window.open(window.location.href, '_blank')}
              className="hidden sm:flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors px-3 py-2 rounded-lg hover:bg-slate-100"
              title="Yeni Sekmede Aç"
            >
              <ExternalLink size={18} />
              <span className="hidden lg:inline">Yeni Sekmede Aç</span>
            </button>
            <div className="hidden md:flex items-center gap-2 text-sm text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
              <User size={14} />
              <span>{formData.ogretmen || "Öğretmen"}</span>
            </div>
            <button 
              onClick={handlePrint}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-all shadow-sm hover:shadow-md active:scale-95"
            >
              <Printer size={18} />
              <span className="hidden sm:inline">PDF Yazdır</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Tab Navigation - Hidden in print */}
        <div className="flex p-1 bg-slate-200/50 rounded-xl w-fit mb-8 print-hidden overflow-x-auto max-w-full">
          <button 
            onClick={() => setActiveTab("haftalik")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === "haftalik" 
                ? "bg-white text-indigo-600 shadow-sm" 
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Calendar size={18} />
            Haftalık Çizelge
          </button>
          <button 
            onClick={() => setActiveTab("program")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === "program" 
                ? "bg-white text-indigo-600 shadow-sm" 
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Settings size={18} />
            Ders Programı
          </button>
          <button 
            onClick={() => setActiveTab("kazanim")}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
              activeTab === "kazanim" 
                ? "bg-white text-indigo-600 shadow-sm" 
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Search size={18} />
            Kazanım Havuzu
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "haftalik" ? (
            <motion.div 
              key="haftalik"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Form Section - Hidden in print */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 print-hidden">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <FileText className="text-indigo-600" size={20} />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">Çizelge Bilgileri</h2>
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-center gap-3"
                  >
                    <AlertCircle size={20} />
                    <p className="font-medium">{error}</p>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-4 lg:col-span-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700">Sınıf</label>
                        <select 
                          name="sinif" 
                          value={formData.sinif} 
                          onChange={handleFormChange}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                        >
                          <option value="">Sınıf Seçiniz</option>
                          {SINIFLAR.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700">Şube</label>
                        <input 
                          type="text" 
                          name="sinifAdi" 
                          value={formData.sinifAdi} 
                          onChange={handleFormChange}
                          placeholder="Örn: A"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700">Hafta</label>
                        <select 
                          name="hafta" 
                          value={formData.hafta} 
                          onChange={handleFormChange}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                        >
                          <option value="">Hafta Seçiniz</option>
                          {HAFTALAR.map(h => <option key={h} value={h}>{h}</option>)}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <label className="text-sm font-semibold text-slate-700">Başlangıç</label>
                          <input 
                            type="text" 
                            name="baslangic" 
                            value={formData.baslangic} 
                            onChange={handleFormChange}
                            placeholder="GG-AA-YYYY"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-sm font-semibold text-slate-700">Bitiş</label>
                          <input 
                            type="text" 
                            name="bitis" 
                            value={formData.bitis} 
                            onChange={handleFormChange}
                            placeholder="GG-AA-YYYY"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Öğretmen</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          name="ogretmen" 
                          value={formData.ogretmen} 
                          onChange={handleFormChange}
                          placeholder="Ad Soyad"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Okul</label>
                      <div className="relative">
                        <School className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          name="okul" 
                          value={formData.okul} 
                          onChange={handleFormChange}
                          placeholder="Okul Adı"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preview Area */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden print:border-none print:shadow-none print:rounded-none">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between print-hidden">
                  <h3 className="font-bold text-slate-700 flex items-center gap-2">
                    <Printer size={16} />
                    Baskı Önizleme
                  </h3>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <CheckCircle size={14} className="text-green-500" />
                    A4 Yatay Format
                  </div>
                </div>

                <div className="p-8 md:p-12 print:p-0 overflow-x-auto">
                  <div className="min-w-[1000px] print:min-w-0 print-container">
                    {/* Print Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="font-bold text-sm border-2 border-black px-3 py-1">
                        Hafta No: {formData.hafta.replace('. Hafta', '')}
                      </div>
                      <div className="text-center flex-1 px-10">
                        <h2 className="text-lg font-bold uppercase">
                          {formData.okul} {formData.sinif.replace('. Sınıf', '')}/{formData.sinifAdi} SINIFI
                        </h2>
                        <p className="text-sm font-bold mt-1">HAFTALIK DERS KAZANIM ÇİZELGESİ</p>
                      </div>
                      <div className="w-32"></div>
                    </div>

                    {/* Main Table */}
                    <table className="w-full border-collapse border-2 border-black text-[11px] leading-tight mb-4 table-fixed">
                      <thead>
                        <tr className="bg-slate-50 print:bg-transparent">
                          <th className="border-2 border-black p-2 w-[8%] font-bold text-center">DERS SAATİ</th>
                          {GUNLER.map((gun, idx) => (
                            <th key={gun} className="border-2 border-black p-2 w-[18.4%] text-center font-bold uppercase">
                              <div>{gun}</div>
                              <div className="text-[10px] font-normal mt-0.5">{getDayDate(formData.baslangic, idx)}</div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[0, 1, 2, 3, 4, 5].map((lessonIdx) => {
                          return (
                            <tr key={lessonIdx}>
                              <td className="border-2 border-black p-2 font-bold text-center align-middle bg-slate-50 print:bg-transparent whitespace-nowrap">
                                {lessonIdx + 1}. Ders
                              </td>
                              {GUNLER.map((gun) => {
                                const dersAdi = program[gun][lessonIdx];
                                const kazanim = selectedKazanimlar[gun][lessonIdx];
                                
                                return (
                                  <td key={gun} className="border-2 border-black p-1.5 align-top min-h-[100px] h-auto group relative break-words overflow-hidden">
                                    {/* Edit Trigger (Hidden in print) */}
                                    <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity print-hidden z-10">
                                      <select 
                                        className="text-[8px] bg-white border border-slate-200 rounded p-0.5 outline-none cursor-pointer shadow-sm"
                                        onChange={(e) => {
                                          const subject = dersAdi;
                                          const kazanimList = KAZANIMLAR_2_SINIF[subject] || [];
                                          const selected = kazanimList.find(k => k.kod === e.target.value);
                                          if (selected) handleKazanimSelect(gun, lessonIdx, selected);
                                        }}
                                        value={kazanim?.kod || ""}
                                      >
                                        <option value="">Kazanım Değiştir</option>
                                        {(KAZANIMLAR_2_SINIF[dersAdi] || []).map(k => (
                                          <option key={k.kod} value={k.kod}>{k.kod}</option>
                                        ))}
                                      </select>
                                    </div>

                                    <div className="flex flex-col h-full">
                                      <div className="font-bold border-b border-black/10 print:border-black/20 pb-0.5 mb-1 text-[10px] uppercase flex justify-between items-center">
                                        <span className="truncate mr-1">{dersAdi || "-"}</span>
                                        <span className="text-[8px] font-normal text-slate-400 print:hidden shrink-0">{kazanim?.kod}</span>
                                      </div>
                                      <div className="text-slate-700 print:text-black leading-tight text-[9px] break-words">
                                        {kazanim?.aciklama || (dersAdi ? "Kazanım seçilmedi..." : "")}
                                      </div>
                                    </div>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {/* Footer Info */}
                    <div className="grid grid-cols-3 gap-8 items-end mt-4 px-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs">BAŞLANGIÇ:</span>
                          <span className="text-sm">{formData.baslangic}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs">BİTİŞ:</span>
                          <span className="text-sm">{formData.bitis}</span>
                        </div>
                      </div>
                      
                      <div className="text-center">
                        <p className="text-xs italic text-slate-500 print:hidden">Bu çizelge Akıllı Sınıf Defteri tarafından oluşturulmuştur.</p>
                      </div>

                      <div className="text-center space-y-1">
                        <div className="font-bold text-sm underline underline-offset-4">{formData.ogretmen}</div>
                        <div className="text-xs font-bold">{formData.sinif.replace('. Sınıf', '')}/{formData.sinifAdi} Sınıf Öğretmeni</div>
                        <div className="pt-8 text-xs font-bold opacity-30">İmza</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeTab === "program" ? (
            <motion.div 
              key="program"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                  <Settings size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Haftalık Ders Programı</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="text-xs text-slate-500 font-medium bg-slate-100 px-3 py-1.5 rounded-full flex items-center gap-2">
                  <Save size={14} />
                  Otomatik Kaydedilir
                </div>
                {formData.sinif && (
                  <div className="text-xs text-indigo-600 font-bold bg-indigo-50 px-3 py-1.5 rounded-full flex items-center gap-2">
                    <School size={14} />
                    {formData.sinif} Müfredatı Aktif
                  </div>
                )}
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-center gap-3"
              >
                <AlertCircle size={20} />
                <p className="font-medium whitespace-pre-line">{error}</p>
              </motion.div>
            )}

            {/* Lesson Count Summary */}
            {formData.sinif && (
              <div className="mb-8 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Clock size={14} />
                  Ders Saati Kontrolü
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {Object.entries(DERS_SAATLERI[formData.sinif] || {}).map(([ders, limit]) => {
                    const current = GUNLER.reduce((acc, g) => acc + program[g].filter(d => d === ders).length, 0);
                    const isOk = current === limit;
                    const isExceeded = current > limit;
                    
                    return (
                      <div key={ders} className={`p-2 rounded-lg border transition-all ${
                        isOk ? 'bg-green-50 border-green-100' : 
                        isExceeded ? 'bg-red-50 border-red-100' : 'bg-white border-slate-200'
                      }`}>
                        <div className="text-[10px] font-bold text-slate-500 truncate mb-1" title={ders}>{ders}</div>
                        <div className="flex items-center justify-between">
                          <span className={`text-sm font-bold ${isOk ? 'text-green-600' : isExceeded ? 'text-red-600' : 'text-slate-700'}`}>
                            {current} / {limit}
                          </span>
                          {isOk && <CheckCircle size={12} className="text-green-500" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="p-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-20">Saat</th>
                        {GUNLER.map(gun => (
                          <th key={gun} className="p-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                            {gun}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[0, 1, 2, 3, 4, 5].map((lessonIdx) => (
                        <tr key={lessonIdx} className="group hover:bg-slate-50/50 transition-colors">
                          <td className="p-3 font-bold text-slate-400 text-sm">{lessonIdx + 1}. Ders</td>
                          {GUNLER.map(gun => (
                            <td key={gun} className="p-2">
                              <select 
                                value={program[gun][lessonIdx]}
                                onChange={(e) => handleProgramChange(gun, lessonIdx, e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer"
                              >
                                <option value="">Ders Seçin</option>
                                {DERSLER_LISTESI.map(ders => (
                                  <option key={ders} value={ders}>{ders}</option>
                                ))}
                              </select>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="mt-8 p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-3">
                  <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={18} />
                  <div className="text-sm text-amber-800">
                    <p className="font-bold mb-1">Nasıl Çalışır?</p>
                    <p>Burada girdiğiniz ders programı, "Haftalık Çizelge" sekmesindeki tabloyu otomatik olarak şekillendirir. Dersleri bir kez girmeniz yeterlidir.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="kazanim"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                    <Search size={20} />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">Kazanım Havuzu (2. Sınıf)</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {Object.entries(KAZANIMLAR_2_SINIF).map(([ders, list]) => (
                    <div key={ders} className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h3 className="font-bold text-indigo-600 text-sm">{ders}</h3>
                        <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-500 font-bold">{list.length} Kazanım</span>
                      </div>
                      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {list.map(k => (
                          <div key={k.kod} className="p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-indigo-200 transition-colors group">
                            <div className="text-[10px] font-bold text-indigo-500 mb-1">{k.kod}</div>
                            <div className="text-[11px] text-slate-700 leading-relaxed">{k.aciklama}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer - Hidden in print */}
      <footer className="mt-20 border-t border-slate-200 py-8 print-hidden">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-slate-500">© 2025 Akıllı Sınıf Defteri - Tüm Hakları Saklıdır.</p>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
}
