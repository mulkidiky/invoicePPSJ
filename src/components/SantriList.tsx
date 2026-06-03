/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  UserPlus, 
  X, 
  Filter, 
  CheckCircle, 
  XCircle, 
  MapPin, 
  Home
} from 'lucide-react';
import { Santri, PesantrenSettings } from '../types';

interface SantriListProps {
  santri: Santri[];
  onAddSantri: (newSantri: Omit<Santri, 'id' | 'createdAt'>) => void;
  onUpdateSantri: (updatedSantri: Santri) => void;
  onDeleteSantri: (id: string) => void;
  settings: PesantrenSettings;
}

export default function SantriList({ 
  santri, 
  onAddSantri, 
  onUpdateSantri, 
  onDeleteSantri,
  settings 
}: SantriListProps) {

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSantri, setEditingSantri] = useState<Santri | null>(null);

  // Form State
  const [formNama, setFormNama] = useState('');
  const [formKelas, setFormKelas] = useState(settings.classes[0] || '');
  const [formKamar, setFormKamar] = useState(settings.kamars[0] || '');
  const [formAlamat, setFormAlamat] = useState('');
  const [formStatusActive, setFormStatusActive] = useState(true);

  // Reset Form
  const resetForm = () => {
    setFormNama('');
    setFormKelas(settings.classes[0] || '');
    setFormKamar(settings.kamars[0] || '');
    setFormAlamat('');
    setFormStatusActive(true);
    setEditingSantri(null);
  };

  // Handle Edit Action
  const startEdit = (singleSantri: Santri) => {
    setEditingSantri(singleSantri);
    setFormNama(singleSantri.nama);
    setFormKelas(singleSantri.kelas);
    setFormKamar(singleSantri.kamar);
    setFormAlamat(singleSantri.alamat);
    setFormStatusActive(singleSantri.statusActive);
    setIsFormOpen(true);
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNama) {
      alert('Nama Santri wajib diisi.');
      return;
    }

    if (editingSantri) {
      onUpdateSantri({
        ...editingSantri,
        nama: formNama,
        kelas: formKelas,
        kamar: formKamar,
        alamat: formAlamat,
        statusActive: formStatusActive
      });
    } else {
      onAddSantri({
        nama: formNama,
        kelas: formKelas,
        kamar: formKamar,
        alamat: formAlamat,
        statusActive: formStatusActive
      });
    }

    resetForm();
    setIsFormOpen(false);
  };

  // Filtered List
  const filteredSantri = useMemo(() => {
    return santri.filter(s => {
      const matchesSearch = 
        s.nama.toLowerCase().includes(search.toLowerCase()) || 
        s.alamat.toLowerCase().includes(search.toLowerCase());
        
      const matchesClass = !classFilter || s.kelas === classFilter;
      
      return matchesSearch && matchesClass;
    });
  }, [santri, search, classFilter]);

  return (
    <div className="space-y-6">
      {/* Search and Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex-1 flex flex-col sm:flex-row gap-3">
          {/* Search filter */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari santri berdasarkan nama atau asal daerah..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
            />
          </div>

          {/* Class filter dropdown */}
          <div className="flex items-center space-x-2 shrink-0">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-slate-50 hover:bg-slate-105 border border-slate-200 rounded-lg focus:border-emerald-600 outline-none"
            >
              <option value="">Semua Jenjang Kelas</option>
              {settings.classes.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Create Santri Button */}
        <button
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
          className="px-4 py-2 bg-emerald-800 hover:bg-emerald-750 text-white font-semibold rounded-lg text-sm transition-colors flex items-center justify-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Santri
        </button>
      </div>

      {/* CRUD Form overlay Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="bg-emerald-900 border-b border-emerald-800 p-4 flex items-center justify-between text-white">
              <h3 className="font-bold text-base font-sans">
                {editingSantri ? 'Ubah Data Santri' : 'Daftarkan Santri Baru'}
              </h3>
              <button 
                onClick={() => {
                  setIsFormOpen(false);
                  resetForm();
                }}
                className="text-emerald-100 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Input Form Fields */}
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">Nama Lengkap Santri</label>
                <input
                  type="text"
                  required
                  placeholder="Nama Lengkap sesuai KK/Berkas"
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">Jenjang Kelas</label>
                  <select
                    value={formKelas}
                    onChange={(e) => setFormKelas(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors bg-white"
                  >
                    {settings.classes.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">Asrama / Kamar</label>
                  <select
                    value={formKamar}
                    onChange={(e) => setFormKamar(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors bg-white"
                  >
                    {settings.kamars.map(k => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">Alamat Rumah (Asal Daerah)</label>
                <input
                  type="text"
                  placeholder="Contoh: Jatisono, Kec. Gajah, Demak"
                  value={formAlamat}
                  onChange={(e) => setFormAlamat(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="form-status"
                  checked={formStatusActive}
                  onChange={(e) => setFormStatusActive(e.target.checked)}
                  className="w-4 h-4 text-emerald-800 border-slate-300 focus:ring-emerald-700 rounded"
                />
                <label htmlFor="form-status" className="text-xs font-sans text-slate-650">Santri saat ini masih Aktif Mondok</label>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-750 rounded-lg shadow-sm transition-colors"
                >
                  Simpan Santri
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Directory Content */}
      <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Users className="w-4.5 h-4.5 text-emerald-850" />
            <h3 className="font-bold text-sm text-slate-800 font-sans">Daftar Santri Terdaftar ({filteredSantri.length} Santri)</h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">Semua Data Disimpan Lokal</span>
        </div>

        {filteredSantri.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {filteredSantri.map((s) => (
              <div 
                key={s.id} 
                className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/50 transition-colors gap-4"
              >
                <div className="flex items-start space-x-4">
                  {/* Avatar box */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border ${
                    s.statusActive 
                      ? 'bg-emerald-50 text-emerald-850 border-emerald-100' 
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}>
                    {s.nama.charAt(0).toUpperCase()}
                  </div>
                  
                  {/* Student details */}
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                      <h4 className="font-bold text-sm sm:text-base text-slate-800 truncate leading-snug">{s.nama}</h4>
                      {s.statusActive ? (
                        <span className="inline-flex items-center space-x-0.5 px-2.5 py-0.5 text-[9px] font-sans font-bold bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-full">
                          <CheckCircle className="w-2.5 h-2.5" />
                          <span>Aktif</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-0.5 px-2.5 py-0.5 text-[9px] font-sans font-bold bg-slate-100 border border-slate-200 text-slate-500 rounded-full">
                          <XCircle className="w-2.5 h-2.5" />
                          <span>Nonaktif</span>
                        </span>
                      )}
                    </div>
                    
                    {/* Meta coordinates */}
                    <div className="flex flex-wrap items-center text-xs text-slate-500 font-sans mt-1 gap-x-3 gap-y-1">
                      <span className="font-semibold text-emerald-805">{s.kelas}</span>
                      <span className="text-slate-200">•</span>
                      <span className="flex items-center gap-0.5 text-slate-500">
                        <Home className="w-3.5 h-3.5 text-slate-400" />
                        {s.kamar}
                      </span>
                    </div>

                    {s.alamat && (
                      <div className="flex items-center gap-0.5 text-xs text-slate-500 font-sans mt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>Asal: {s.alamat}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Operations */}
                <div className="flex items-center space-x-2 pl-14 sm:pl-0">
                  <button
                    onClick={() => startEdit(s)}
                    className="p-1 px-2.5 text-xs text-slate-650 hover:text-emerald-850 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-lg transition-colors flex items-center gap-1 font-bold focus:outline-none"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Ubah</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Apakah Anda yakin ingin menghapus data santri "${s.nama}"? Semua data kuitansi yang pernah dibuat akan tetap tersimpan.`)) {
                        onDeleteSantri(s.id);
                      }
                    }}
                    className="p-1 px-2.5 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 hover:border-rose-300 rounded-lg transition-colors flex items-center gap-1 font-bold focus:outline-none"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400 font-sans">
            <Users className="w-12 h-12 mx-auto text-slate-350 mb-3" />
            <p className="text-sm">Tidak ada santri yang cocok dengan kriteria pencarian.</p>
            <button
              onClick={() => {
                setSearch('');
                setClassFilter('');
              }}
              className="mt-2 text-xs text-emerald-850 font-bold hover:underline"
            >
              Reset Filter Pencarian
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
