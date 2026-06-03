/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Receipt, 
  User, 
  Calendar, 
  Plus, 
  Minus, 
  DollarSign, 
  CornerDownRight, 
  FileText, 
  Check, 
  ChevronDown, 
  AlertCircle,
  Clock,
  Printer
} from 'lucide-react';
import { Santri, Invoice, FeeItem, InvoiceItem, PesantrenSettings } from '../types';
import { ACADEMIC_MONTHS, formatRupiah, formatTerbilang } from '../data/defaults';

interface InvoiceFormProps {
  santri: Santri[];
  settings: PesantrenSettings;
  onSaveInvoice: (invoice: Invoice) => void;
  lastInvoiceNumber: string;
}

export default function InvoiceForm({ 
  santri, 
  settings, 
  onSaveInvoice,
  lastInvoiceNumber 
}: InvoiceFormProps) {

  // Auto-fill states
  const [selectedSantriId, setSelectedSantriId] = useState('');
  const [santriSearch, setSantriSearch] = useState('');
  const [isSantriDropdownOpen, setIsSantriDropdownOpen] = useState(false);
  const [paymentDate, setPaymentDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  
  // Multi-month checklist
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [monthInputMode, setMonthInputMode] = useState<'click' | 'type'>('click');
  const [monthsInputText, setMonthsInputText] = useState('');
  
  // Custom fees structure
  const [activeFees, setActiveFees] = useState<({ feeItemId: string; name: string; amount: number; checked: boolean })[]>([]);
  const [customItemName, setCustomItemName] = useState('');
  const [customItemAmount, setCustomItemAmount] = useState('');

  // Discount / potangan
  const [discountAmount, setDiscountAmount] = useState(0);

  // Cash payment
  const [cashPaid, setCashPaid] = useState('');
  const [notes, setNotes] = useState('');
  const [treasurer, setTreasurer] = useState(settings.treasurerName);

  // Error validations
  const [errorText, setErrorText] = useState('');

  // Initialize active fees from default pesantren settings
  useEffect(() => {
    if (settings.defaultFees) {
      setActiveFees(
        settings.defaultFees.map(fee => ({
          feeItemId: fee.id,
          name: fee.name,
          amount: fee.amount,
          checked: true // Checked by default
        }))
      );
    }
  }, [settings]);

  // List of active santri filtered by search
  const filteredSantriForSearch = useMemo(() => {
    return santri.filter(s => 
      s.statusActive && (
        s.nama.toLowerCase().includes(santriSearch.toLowerCase())
      )
    );
  }, [santri, santriSearch]);

  // Select a santri
  const selectedSantri = useMemo(() => {
    return santri.find(s => s.id === selectedSantriId) || null;
  }, [santri, selectedSantriId]);

  // Auto-generate invoice number based on current date
  const generatedInvoiceNumber = useMemo(() => {
    const d = new Date(paymentDate);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    // Read clean counter
    const currentCounter = settings.lastInvoiceNumberCounter + 1;
    const formattedCounter = String(currentCounter).padStart(4, '0');
    return `KWT-${year}-${month}-${formattedCounter}`;
  }, [paymentDate, settings.lastInvoiceNumberCounter]);

  // Handle santri search input selection
  const handleSelectSantri = (s: Santri) => {
    setSelectedSantriId(s.id);
    setSantriSearch(s.nama);
    setIsSantriDropdownOpen(false);
  };

  // Toggle dynamic iuran fees check status
  const handleToggleFee = (idx: number) => {
    const updated = [...activeFees];
    updated[idx].checked = !updated[idx].checked;
    setActiveFees(updated);
  };

  // Update payment amount for an item
  const handleFeeAmountChange = (idx: number, newVal: string) => {
    const parsed = parseInt(newVal) || 0;
    const updated = [...activeFees];
    updated[idx].amount = parsed;
    setActiveFees(updated);
  };

  // Update name for a fee item
  const handleFeeNameChange = (idx: number, newVal: string) => {
    const updated = [...activeFees];
    updated[idx].name = newVal;
    setActiveFees(updated);
  };

  // Toggle multi month selection
  const handleToggleMonth = (month: string) => {
    let nextMonths: string[];
    if (selectedMonths.includes(month)) {
      nextMonths = selectedMonths.filter(m => m !== month);
    } else {
      nextMonths = [...selectedMonths, month];
    }
    setSelectedMonths(nextMonths);
    setMonthsInputText(nextMonths.join(', '));
  };

  const selectCurrentMonthOnly = () => {
    const d = new Date(paymentDate);
    const indonesianMonths = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const monthLabel = `${indonesianMonths[d.getMonth()]} ${d.getFullYear()}`;
    // Find matching label in academic months
    const match = ACADEMIC_MONTHS.find(m => m.toLowerCase() === monthLabel.toLowerCase());
    if (match) {
      setSelectedMonths([match]);
      setMonthsInputText(match);
    } else {
      // Fallback
      setSelectedMonths([ACADEMIC_MONTHS[10]]); // May / June 2026 fallback
      setMonthsInputText(ACADEMIC_MONTHS[10]);
    }
  };

  const handleMonthsTextChange = (val: string) => {
    setMonthsInputText(val);
    const parsed = val.split(',').map(m => m.trim()).filter(Boolean);
    setSelectedMonths(parsed);
  };

  // Insert supplementary one-off payments
  const handleAddCustomFeeItem = () => {
    if (!customItemName || !customItemAmount) {
      alert('Tulis nama iuran tambahan dan jumlah nominalnya.');
      return;
    }
    const val = parseInt(customItemAmount) || 0;
    if (val <= 0) {
      alert('Nominal iuran tambahan harus lebih dari Rp 0.');
      return;
    }

    const newItem = {
      feeItemId: `custom_${Date.now()}`,
      name: customItemName,
      amount: val,
      checked: true
    };

    setActiveFees([...activeFees, newItem]);
    setCustomItemName('');
    setCustomItemAmount('');
  };

  // Remove custom fee item
  const handleRemoveCustomFeeItem = (idx: number) => {
    const updated = activeFees.filter((_, i) => i !== idx);
    setActiveFees(updated);
  };

  // FINANCIAL AGGREGATIONS
  // Single-month basis checked fees
  const singleMonthBasisTotal = useMemo(() => {
    return activeFees
      .filter(f => f.checked)
      .reduce((sum, f) => sum + f.amount, 0);
  }, [activeFees]);

  // Overall combined bill (singleMonthBasisTotal * selectedMonths.length)
  const invoiceSubtotal = useMemo(() => {
    const multiplier = selectedMonths.length > 0 ? selectedMonths.length : 1;
    return singleMonthBasisTotal * multiplier;
  }, [singleMonthBasisTotal, selectedMonths]);

  const invoiceTotal = useMemo(() => {
    const res = invoiceSubtotal - discountAmount;
    return res > 0 ? res : 0;
  }, [invoiceSubtotal, discountAmount]);

  const cashChangeValue = useMemo(() => {
    const paid = parseInt(cashPaid) || 0;
    if (paid === 0 || paid < invoiceTotal) return 0;
    return paid - invoiceTotal;
  }, [cashPaid, invoiceTotal]);

  const generatedTerbilang = useMemo(() => {
    return formatTerbilang(invoiceTotal);
  }, [invoiceTotal]);

  // FORM SUBMISSION
  const handleSubmitInvoice = (e: React.FormEvent, triggerPrint = false) => {
    e.preventDefault();
    setErrorText('');

    if (!selectedSantriId) {
      setErrorText('Silakan pilih santri terlebih dahulu.');
      return;
    }
    if (selectedMonths.length === 0) {
      setErrorText('Harap pilih minimal 1 bulan syahriyah yang dibayarkan.');
      return;
    }
    
    const checkedItems = activeFees.filter(f => f.checked);
    if (checkedItems.length === 0) {
      setErrorText('Pilih minimal satu pos pembayaran (Iuran) untuk dicatat.');
      return;
    }

    // Prepare Invoice items multiplied by months
    const multiplier = selectedMonths.length;
    const finalItems: InvoiceItem[] = checkedItems.map(item => ({
      feeItemId: item.feeItemId,
      name: item.name + (multiplier > 1 ? ` (${multiplier} Bulan)` : ''),
      amount: item.amount * multiplier
    }));

    // Compile into final invoice snapshot
    const finalInvoice: Invoice = {
      id: `inv_${Date.now()}`,
      invoiceNumber: generatedInvoiceNumber,
      date: paymentDate,
      santriId: selectedSantriId,
      santriName: selectedSantri?.nama || 'Santri Terhapus',
      santriNis: selectedSantri?.nis || '-',
      santriKelas: selectedSantri?.kelas || '-',
      santriKamar: selectedSantri?.kamar || '-',
      months: selectedMonths,
      items: finalItems,
      subtotal: invoiceSubtotal,
      discount: discountAmount,
      total: invoiceTotal,
      cashPaid: parseInt(cashPaid) || invoiceTotal,
      cashChange: cashChangeValue,
      terbilang: generatedTerbilang,
      notes: notes || `Pembayaran syahriyah bulan ${selectedMonths.join(', ')}`,
      receiverName: treasurer,
      createdAt: new Date().toISOString()
    };

    onSaveInvoice(finalInvoice);

    // Reset clean fields
    setSelectedSantriId('');
    setSantriSearch('');
    setSelectedMonths([]);
    setDiscountAmount(0);
    setCashPaid('');
    setNotes('');
    
    // Re-initialize standard fees check status
    setActiveFees(
      settings.defaultFees.map(fee => ({
        feeItemId: fee.id,
        name: fee.name,
        amount: fee.amount,
        checked: true
      }))
    );

    if (triggerPrint) {
      // Trigger instant thermal or standard hardware printout
      setTimeout(() => {
        window.print();
      }, 100);
    } else {
      alert(`Kwitansi ${generatedInvoiceNumber} berhasil disimpan di data riwayat!`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT FORM HANDLERS (8 Columns) */}
      <form onSubmit={(e) => handleSubmitInvoice(e, false)} className="lg:col-span-8 space-y-6">
        
        {/* Step 1: Santri selection drop down */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
            <User className="w-5 h-5 text-emerald-850" />
            <h3 className="font-bold text-sm text-slate-800 font-sans">
              1. Pilih Santri Pembayar
            </h3>
          </div>

          <div className="relative">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">
              Cari & Pilih Santri Aktif
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Tulis nama santri..."
                value={santriSearch}
                onChange={(e) => {
                  setSantriSearch(e.target.value);
                  setIsSantriDropdownOpen(true);
                }}
                onFocus={() => setIsSantriDropdownOpen(true)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setIsSantriDropdownOpen(!isSantriDropdownOpen)}
                className="px-3 border border-slate-200 bg-slate-55 hover:bg-slate-100 text-slate-600 rounded-lg focus:border-emerald-600 transition-colors"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Dropdown menu */}
            {isSantriDropdownOpen && (
              <div className="absolute z-30 left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-slate-200 shadow-lg rounded-lg divide-y divide-slate-100">
                {filteredSantriForSearch.length > 0 ? (
                  filteredSantriForSearch.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => handleSelectSantri(s)}
                      className="p-3 hover:bg-emerald-50/50 cursor-pointer flex items-center justify-between text-slate-805 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate">{s.nama}</p>
                        <p className="text-[11px] text-slate-500 font-sans">{s.kelas} ({s.kamar})</p>
                      </div>
                      <span className="text-[10px] uppercase tracking-wider font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-600 shrink-0 font-sans">{s.alamat}</span>
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-center text-xs text-slate-400 font-sans">
                    Tidak menemukan nama santri aktif. Daftarkan di tab "Data Santri" terlebih dahulu.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Selected Santri Snapshot Metadata Cards */}
          {selectedSantri && (
            <div className="bg-emerald-50/20 border border-emerald-100 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-sans font-bold">Nama Santri</p>
                <p className="text-sm font-bold text-slate-800 truncate">{selectedSantri.nama}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-sans font-bold">Jenjang Kelas</p>
                <p className="text-sm font-semibold text-emerald-850 truncate">{selectedSantri.kelas}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-sans font-bold">Kamar / Diniyyah</p>
                <p className="text-sm font-semibold text-slate-800 truncate">{selectedSantri.kamar}</p>
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Months selections */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-2 border-b border-slate-100 gap-3">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-emerald-800" />
              <h3 className="font-bold text-sm text-neutral-800 font-sans">
                2. Pilih/Ketik Bulan Syahriyah yang Dibayarkan
              </h3>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              {/* Mode Toggle Switch */}
              <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setMonthInputMode('click')}
                  className={`px-3 py-1 text-xs font-bold rounded transition-all ${
                    monthInputMode === 'click'
                      ? 'bg-emerald-800 text-white shadow'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Pilih Daftar
                </button>
                <button
                  type="button"
                  onClick={() => setMonthInputMode('type')}
                  className={`px-3 py-1 text-xs font-bold rounded transition-all ${
                    monthInputMode === 'type'
                      ? 'bg-emerald-800 text-white shadow'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Ketik Manual
                </button>
              </div>

              <button
                type="button"
                onClick={selectCurrentMonthOnly}
                className="px-2.5 py-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-705 border border-slate-200 rounded transition-colors"
              >
                Pilih Bulan Ini
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedMonths([]);
                  setMonthsInputText('');
                }}
                className="px-2.5 py-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-705 border border-slate-200 rounded transition-colors"
              >
                Reset Pilihan
              </button>
            </div>
          </div>

          {monthInputMode === 'click' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {ACADEMIC_MONTHS.map((month) => {
                const isChecked = selectedMonths.includes(month);
                return (
                  <button
                    type="button"
                    key={month}
                    onClick={() => handleToggleMonth(month)}
                    className={`
                      p-2 px-3 text-xs font-medium rounded-lg text-left border transition-all flex items-center justify-between group focus:outline-none focus:ring-1 focus:ring-emerald-400
                      ${isChecked 
                        ? 'bg-emerald-850 text-white border-emerald-855 shadow-sm font-bold' 
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-750 border-slate-200'
                      }
                    `}
                  >
                    <span className="truncate">{month}</span>
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                      isChecked 
                        ? 'bg-amber-500 border-amber-500 text-emerald-950 font-bold' 
                        : 'bg-white border-slate-350'
                    }`}>
                      {isChecked && <Check className="w-3 h-3 stroke-[3px]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-500">
                Ketik bulan syahriyah yang dibayarkan (pisahkan dengan koma):
              </label>
              <input
                type="text"
                value={monthsInputText}
                onChange={(e) => handleMonthsTextChange(e.target.value)}
                className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold font-sans border border-slate-200 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 rounded-lg outline-none bg-white transition-all text-slate-800 shadow-inner placeholder:font-normal placeholder:text-slate-400"
                placeholder="Contoh: September '25, Oktober '25"
              />
              <p className="text-[11px] text-slate-450 leading-relaxed font-mono">
                💡 Anda dapat mengetik bebas (misal: <strong className="text-emerald-700">Juni '26</strong> atau <strong className="text-emerald-700">Juni 2026</strong>). Pisahkan dengan karakter koma (<kbd className="font-mono bg-slate-100 px-1 border rounded text-slate-600">,</kbd>) jika ingin membayar beberapa bulan sekaligus.
              </p>
            </div>
          )}

          {selectedMonths.length > 0 && (
            <p className="text-xs text-emerald-800 font-sans font-medium flex items-center gap-1.5 pt-1 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
              <Clock className="w-4 h-4 text-emerald-700" />
              Menghitung total tagihan untuk <strong>{selectedMonths.length} bulan</strong> sekaligus.
            </p>
          )}
        </div>

        {/* Step 3: Breakdown of payment bills */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
            <Receipt className="w-5 h-5 text-emerald-850" />
            <h3 className="font-bold text-sm text-slate-800 font-sans">
              3. Rincian Iuran & Nominal Pembayaran
            </h3>
          </div>

          {/* Checklist of various default fee categories */}
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {activeFees.map((fee, idx) => (
              <div 
                key={fee.feeItemId}
                className={`p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between transition-colors gap-3 ${
                  fee.checked ? 'bg-slate-50/50' : 'bg-white opacity-60'
                }`}
              >
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <input
                    type="checkbox"
                    id={`fee-${fee.feeItemId}`}
                    checked={fee.checked}
                    onChange={() => handleToggleFee(idx)}
                    className="w-4.5 h-4.5 text-emerald-850 focus:ring-emerald-700 border-slate-300 rounded shrink-0"
                  />
                  <input
                    type="text"
                    disabled={!fee.checked}
                    value={fee.name}
                    onChange={(e) => handleFeeNameChange(idx, e.target.value)}
                    className="flex-1 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-emerald-600 focus:bg-white px-1 py-0.5 text-xs sm:text-sm font-bold text-slate-800 font-sans outline-none transition-all disabled:opacity-50"
                    placeholder="Nama pos/iuran"
                  />
                </div>

                <div className="flex items-center space-x-2 pl-7.5 sm:pl-0 shrink-0">
                  <span className="text-xs text-slate-400 font-semibold">Rp</span>
                  <input
                    type="number"
                    disabled={!fee.checked}
                    value={fee.amount === 0 ? '' : fee.amount}
                    onChange={(e) => handleFeeAmountChange(idx, e.target.value)}
                    className="w-28 sm:w-36 px-2 py-1 text-xs sm:text-sm font-bold font-mono border border-slate-200 focus:border-emerald-600 rounded bg-white text-right outline-none transition-colors disabled:opacity-50"
                    placeholder="Nominal"
                  />
                  
                  {/* Remove helper for custom added lines */}
                  {fee.feeItemId.startsWith('custom_') && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomFeeItem(idx)}
                      className="p-1 px-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded border border-rose-200 hover:border-rose-300 transition-colors"
                      title="Hapus iuran kustom ini"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick builder to add arbitrary custom single payments */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-205 space-y-3">
            <h4 className="text-xs font-bold text-slate-750 uppercase font-sans">
              + Tambah Iuran Tambahan Maktab / Kitab / Lain-lain
            </h4>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Nama iuran (cth: Kas Kerapihan, Peci dll)"
                value={customItemName}
                onChange={(e) => setCustomItemName(e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 focus:border-emerald-600 rounded bg-white outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Nominal (Rupiah)"
                  value={customItemAmount}
                  onChange={(e) => setCustomItemAmount(e.target.value)}
                  className="w-28 sm:w-36 px-2.5 py-1.5 text-xs font-mono font-bold border border-slate-200 focus:border-emerald-600 rounded bg-white outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomFeeItem}
                  className="px-3 py-1.5 bg-emerald-850 hover:bg-emerald-800 text-white font-bold rounded text-xs transition-colors shrink-0 flex items-center gap-1 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah
                </button>
              </div>
            </div>
            <p className="text-[10px] text-neutral-400 font-sans italic">Item di atas hanya ditambahkan sementara khusus transaksi struk ini.</p>
          </div>
        </div>

        {/* Step 4: Metadata validation */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-100">
            <FileText className="w-5 h-5 text-emerald-805" />
            <h3 className="font-bold text-sm text-slate-800 font-sans">
              4. Atribut Kwitansi
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">Tanggal Bayar</label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">No. Nota Otomatis</label>
              <input
                type="text"
                disabled
                value={generatedInvoiceNumber}
                className="w-full px-3 py-2 text-sm border border-slate-200 bg-slate-50 text-slate-500 rounded-lg font-mono font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">Bendahara Penerima</label>
              <input
                type="text"
                required
                placeholder="Nama Penerima"
                value={treasurer}
                onChange={(e) => setTreasurer(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-sans">Catatan Tambahan (Keterangan)</label>
            <textarea
              placeholder="Misal: Kurang Rp 10.000, lunas bulan juli, dll..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 text-sm border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
            />
          </div>
        </div>
      </form>

      {/* RIGHT SIDEBAR GATHERING SUMMARY (4 Columns) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white border-2 border-emerald-800 rounded-2xl p-5 shadow-lg flex flex-col space-y-5 sticky top-6">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-emerald-950 font-sans tracking-tight">RINGKASAN PEMBAYARAN</h3>
            <span className="text-[10px] bg-emerald-150 border border-emerald-250 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">LUNAS</span>
          </div>

          {/* Quick receipt values screen */}
          <div className="space-y-3.5">
            {/* Santri name display */}
            <div className="flex justify-between items-start text-xs border-b border-dashed border-slate-200 pb-2.5">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Santri:</span>
              <span className="font-bold text-slate-800 text-right truncate pl-4">
                {selectedSantri ? selectedSantri.nama : 'Silakan pilih santri'}
              </span>
            </div>

            {/* Months summary count */}
            <div className="flex justify-between items-start text-xs border-b border-dashed border-slate-200 pb-2.5">
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Bulan Dibayar:</span>
              <span className="font-bold text-emerald-800 text-right truncate max-w-[150px] font-serif italic text-sm">
                {selectedMonths.length > 0 ? selectedMonths.join(', ') : 'Belum memilih'}
              </span>
            </div>

            {/* Subtotal iuran */}
            <div className="flex justify-between text-xs pt-1">
              <span className="text-slate-500 font-medium">Subtotal Iuran:</span>
              <span className="font-mono text-slate-800 font-bold">{formatRupiah(invoiceSubtotal)}</span>
            </div>

            {/* Potongan/Discount */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs items-center">
                <span className="text-slate-500 font-medium">Potongan/Diskon (Rp):</span>
                <input
                  type="number"
                  value={discountAmount === 0 ? '' : discountAmount}
                  onChange={(e) => setDiscountAmount(parseInt(e.target.value) || 0)}
                  className="w-24 px-1.5 py-0.5 font-mono text-right font-bold text-xs border border-slate-200 rounded text-rose-700 outline-none focus:border-red-500 bg-slate-50"
                  placeholder="Potongan"
                />
              </div>
            </div>

            {/* Net Total Amount Row */}
            <div className="bg-emerald-900 text-emerald-50 rounded-xl p-4 space-y-1.5 shadow-inner">
              <p className="text-[10px] text-emerald-300 font-bold tracking-wider uppercase font-sans">TOTAL NOMINAL YANG DIBAYAR</p>
              <p className="text-xl sm:text-2xl font-extrabold font-mono text-amber-300">
                {formatRupiah(invoiceTotal)}
              </p>
            </div>

            {/* Indonesian text translator */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] leading-relaxed text-slate-500 italic">
              <strong className="text-slate-700 block font-sans not-italic text-[10px] uppercase font-bold tracking-wider mb-0.5">TERBILANG:</strong>
              "{generatedTerbilang}"
            </div>

            {/* Cash Paid input */}
            <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wide font-sans">Bayar Tunai (Rp)</label>
                <input
                  type="number"
                  placeholder="Contoh: 200000"
                  value={cashPaid}
                  onChange={(e) => setCashPaid(e.target.value)}
                  className="w-32 px-2.5 py-1 font-mono font-bold text-right text-xs bg-white border border-slate-200 focus:border-emerald-600 rounded outline-none"
                />
              </div>
              <div className="flex justify-between items-center text-xs pt-1.5 border-t border-slate-200/80">
                <span className="text-slate-500">Kembalian:</span>
                <span className="font-mono font-extrabold text-emerald-800 text-sm">
                  {formatRupiah(cashChangeValue)}
                </span>
              </div>
            </div>
          </div>

          {/* Validation errors */}
          {errorText && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <p className="font-sans font-medium">{errorText}</p>
            </div>
          )}

          {/* Checkout buttons submit state */}
          <div className="space-y-2 pt-2">
            <button
              onClick={(e) => handleSubmitInvoice(e, true)}
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-750 text-white font-extrabold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 focus:outline-none shadow"
            >
              <Printer className="w-4 h-4" />
              Simpan & Cetak Nota
            </button>
            <button
              type="submit"
              onClick={(e) => handleSubmitInvoice(e, false)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-bold rounded-xl text-xs transition-all focus:outline-none border border-slate-250"
            >
              Simpan Transaksi Saja
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
