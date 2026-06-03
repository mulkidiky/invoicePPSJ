/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Settings, 
  Save, 
  Trash2, 
  Plus, 
  Info, 
  BookOpen, 
  RotateCcw, 
  Printer, 
  Coins, 
  Users, 
  HelpCircle 
} from 'lucide-react';
import { PesantrenSettings, FeeItem } from '../types';
import { formatRupiah } from '../data/defaults';

interface SettingsComponentsProps {
  settings: PesantrenSettings;
  onUpdateSettings: (newSettings: PesantrenSettings) => void;
  onResetDatabase: () => void;
}

export default function SettingsComponents({ 
  settings, 
  onUpdateSettings,
  onResetDatabase 
}: SettingsComponentsProps) {

  // Native config states
  const [pesantrenName, setPesantrenName] = useState(settings.pesantrenName);
  const [subName, setSubName] = useState(settings.subName);
  const [address, setAddress] = useState(settings.address);
  const [subAddress, setSubAddress] = useState(settings.subAddress);
  const [phone, setPhone] = useState(settings.phone);
  const [treasurerName, setTreasurerName] = useState(settings.treasurerName);
  const [receiptPaperSize, setReceiptPaperSize] = useState<'A5' | 'Thermal80mm'>(settings.receiptPaperSize);

  // Active configurations arrays
  const [feesList, setFeesList] = useState<FeeItem[]>(settings.defaultFees);
  const [classesList, setClassesList] = useState<string[]>(settings.classes);
  const [kamarsList, setKamarsList] = useState<string[]>(settings.kamars);

  // Input states for adding lines
  const [newFeeName, setNewFeeName] = useState('');
  const [newFeeAmount, setNewFeeAmount] = useState('');
  const [newClassName, setNewClassName] = useState('');
  const [newKamarName, setNewKamarName] = useState('');

  // Handle Save
  const handleSaveMainConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      pesantrenName,
      subName,
      address,
      subAddress,
      phone,
      treasurerName,
      receiptPaperSize,
      defaultFees: feesList,
      classes: classesList,
      kamars: kamarsList
    });
    alert('Pengaturan utama pondok pesantren berhasil diperbarui!');
  };

  // Fees List Add / Remove
  const handleAddFeeItem = () => {
    if (!newFeeName || !newFeeAmount) {
      alert('Tulis nama iuran baru dan nominal nominalnya.');
      return;
    }
    const val = parseInt(newFeeAmount) || 0;
    const item: FeeItem = {
      id: `fee_${Date.now()}`,
      name: newFeeName,
      amount: val
    };
    const updated = [...feesList, item];
    setFeesList(updated);
    setNewFeeName('');
    setNewFeeAmount('');

    onUpdateSettings({ ...settings, defaultFees: updated });
  };

  const handleRemoveFeeItem = (id: string) => {
    const updated = feesList.filter(f => f.id !== id);
    setFeesList(updated);
    onUpdateSettings({ ...settings, defaultFees: updated });
  };

  // Classes Add / Remove
  const handleAddClass = () => {
    if (!newClassName) return;
    if (classesList.includes(newClassName)) {
      alert('Nama kelas ini sudah ada.');
      return;
    }
    const updated = [...classesList, newClassName];
    setClassesList(updated);
    setNewClassName('');
    onUpdateSettings({ ...settings, classes: updated });
  };

  const handleRemoveClass = (val: string) => {
    const updated = classesList.filter(c => c !== val);
    setClassesList(updated);
    onUpdateSettings({ ...settings, classes: updated });
  };

  // Rooms/Kamars Add / Remove
  const handleAddKamar = () => {
    if (!newKamarName) return;
    if (kamarsList.includes(newKamarName)) {
      alert('Nama kamar/asrama ini sudah terdaftar.');
      return;
    }
    const updated = [...kamarsList, newKamarName];
    setKamarsList(updated);
    setNewKamarName('');
    onUpdateSettings({ ...settings, kamars: updated });
  };

  const handleRemoveKamar = (val: string) => {
    const updated = kamarsList.filter(k => k !== val);
    setKamarsList(updated);
    onUpdateSettings({ ...settings, kamars: updated });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* 1. KOP SURAT & GENERAL INFO */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5">
        <div className="flex items-center space-x-2 pb-3 mb-5 border-b border-slate-100">
          <BookOpen className="w-5 h-5 text-emerald-850" />
          <h2 className="font-bold text-base text-slate-800 font-sans">1. Pengaturan Identitas Kop Kwitansi</h2>
        </div>

        <form onSubmit={handleSaveMainConfig} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-sans">Nama Lembaga PonPes</label>
              <input
                type="text"
                required
                value={pesantrenName}
                onChange={(e) => setPesantrenName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
                placeholder="Contoh: PONDOK PESANTREN SALAFIYAH SYAFI'IYAH"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-sans">Yayasan / Sub-Judul Kop</label>
              <input
                type="text"
                required
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
                placeholder="Contoh: YAYASAN SAKAL JATISONO DEMAK"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-505 uppercase tracking-wider mb-1 font-sans">Alamat Jalan Lembaga</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
                placeholder="Contoh: Jl. KH. Syafi'i No. 04, Gajah"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-sans">Daerah & Kabupaten Kota</label>
              <input
                type="text"
                required
                value={subAddress}
                onChange={(e) => setSubAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
                placeholder="Contoh: Jatisono, Demak, Jawa Tengah"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-sans">No. Telepon / HP Kantor</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
                placeholder="Contoh: 0812-xxxx-xxxx"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-sans">Default Bendahara</label>
              <input
                type="text"
                required
                value={treasurerName}
                onChange={(e) => setTreasurerName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
                placeholder="Ust. Syaroni, S.Pd"
              />
            </div>

            {/* Layout printer configurations choice */}
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-sans">Ukuran Kertas Nota Default</label>
              <select
                value={receiptPaperSize}
                onChange={(e) => setReceiptPaperSize(e.target.value as any)}
                className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none bg-white font-sans text-slate-700"
              >
                <option value="A5">Kwitansi A5 Landscape (Buku Resmi)</option>
                <option value="Thermal80mm">Thermal Kasir (Lebar Kertas 80mm)</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-750 text-white font-bold rounded-lg text-sm transition-all flex items-center gap-1.5 shadow"
            >
              <Save className="w-4 h-4" />
              Simpan Identitas Kop
            </button>
          </div>
        </form>
      </div>

      {/* 2. DEFAULT FEE ITEMS MANAGEMENTS */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5">
        <div className="flex items-center space-x-2 pb-3 mb-5 border-b border-slate-100">
          <Coins className="w-5 h-5 text-emerald-850" />
          <h2 className="font-bold text-base text-slate-800 font-sans">2. Daftar Nominal Iuran Bulanan Pondok</h2>
        </div>

        <div className="space-y-4">
          {/* Active fee list list */}
          <div className="border border-slate-205 rounded-xl overflow-hidden divide-y divide-slate-100">
            {feesList.map((fee) => (
              <div key={fee.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                <div>
                  <h4 className="font-bold text-sm text-slate-808 font-sans">{fee.name}</h4>
                  <p className="text-xs text-slate-550 font-bold font-mono mt-0.5">{formatRupiah(fee.amount)} / Bulan</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveFeeItem(fee.id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded transition-colors"
                  title="Hapus iuran"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Quick Creator */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3.5">
            <h4 className="text-xs font-bold text-slate-600 uppercase font-sans tracking-wide">
              + Daftarkan Jenis Iuran Syahriyah Baru
            </h4>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Nama iuran (cth: Uang Buku Madrasah, Kas Kebersihan)"
                value={newFeeName}
                onChange={(e) => setNewFeeName(e.target.value)}
                className="flex-1 px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg bg-white outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Nominal Bulanan (Rp)"
                  value={newFeeAmount}
                  onChange={(e) => setNewFeeAmount(e.target.value)}
                  className="w-36 px-3 py-2 text-sm font-mono border border-slate-200 focus:border-emerald-600 rounded-lg bg-white outline-none text-right"
                />
                <button
                  type="button"
                  onClick={handleAddFeeItem}
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-750 text-white font-bold rounded-lg text-xs transition-colors shrink-0 flex items-center gap-1 focus:outline-none shadow"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Iuran
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. STRUCTURAL META DATA (CLASSES AND DORM ROOMS) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Madrasah Classes */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-slate-100">
              <Users className="w-5 h-5 text-emerald-850" />
              <h2 className="font-bold text-base text-slate-800 font-sans">3a. Daftar Jenjang Kelas Madrasah</h2>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto mb-4 border border-slate-200 rounded-lg divide-y divide-slate-100 p-2 text-xs sm:text-sm">
              {classesList.map(c => (
                <div key={c} className="p-2 flex items-center justify-between hover:bg-slate-50/50">
                  <span className="font-semibold text-slate-700">{c}</span>
                  <button
                    onClick={() => handleRemoveClass(c)}
                    className="p-1 hover:bg-rose-50 text-rose-600 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-1.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            <input
              type="text"
              placeholder="Nama kelas baru..."
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 focus:border-emerald-600 rounded bg-white outline-none"
            />
            <button
              onClick={handleAddClass}
              className="px-3 bg-emerald-800 hover:bg-emerald-750 text-white rounded text-xs font-bold transition-colors"
            >
              Tambah
            </button>
          </div>
        </div>

        {/* Dorm Rooms */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-slate-100">
              <Printer className="w-5 h-5 text-emerald-850" />
              <h2 className="font-bold text-base text-slate-808 font-sans">3b. Pengaturan Komplek / Kamar</h2>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto mb-4 border border-slate-200 rounded-lg divide-y divide-slate-100 p-2 text-xs sm:text-sm">
              {kamarsList.map(k => (
                <div key={k} className="p-2 flex items-center justify-between hover:bg-slate-50/50">
                  <span className="font-semibold text-slate-700">{k}</span>
                  <button
                    onClick={() => handleRemoveKamar(k)}
                    className="p-1 hover:bg-rose-50 text-rose-600 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-1.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            <input
              type="text"
              placeholder="Nama kuartal/asrama baru..."
              value={newKamarName}
              onChange={(e) => setNewKamarName(e.target.value)}
              className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 focus:border-emerald-600 rounded bg-white outline-none"
            />
            <button
              onClick={handleAddKamar}
              className="px-3 bg-emerald-800 hover:bg-emerald-750 text-white rounded text-xs font-bold transition-colors"
            >
              Tambah
            </button>
          </div>
        </div>
      </div>

      {/* 4. DANGER ZONE (RESET APP DATABASE) */}
      <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-6">
        <h3 className="text-sm font-bold text-rose-900 font-sans flex items-center gap-1.5 uppercase tracking-wide">
          <RotateCcw className="w-4.5 h-4.5 text-rose-600" />
          Zona Bahaya: Reset Seluruh Aplikasi
        </h3>
        <p className="text-xs text-rose-700 font-sans mt-1 leading-relaxed">
          Menyetel ulang sistem akan menghapus seluruh data siswa (santri), menghapus riwayat kwitansi/nota transaksi syahriyah dari local storage komputer ini, dan mengembalikan setelan kop ke setelan pondok pesantren bawaan pabrik. Pastikan Anda telah mengunduh / mengekspor cadangan laporan sebelum melakukannya.
        </p>
        <div className="mt-4 flex">
          <button
            onClick={() => {
              if (confirm('APAKAH ANDA SANGAT YAKIN?\nTindakan ini AKAN MENGHAPUS SEMUA DATA SANTRI DAN RIWAYAT KWITANSI dari memori local storage secara permanen.')) {
                onResetDatabase();
              }
            }}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm cursor-pointer"
          >
            Sapu & Reset Semua Data Aplikasi
          </button>
        </div>
      </div>
    </div>
  );
}
