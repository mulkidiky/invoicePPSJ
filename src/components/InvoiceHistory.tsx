/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  History, 
  Search, 
  Printer, 
  Trash2, 
  Eye, 
  Download, 
  Calendar, 
  Tag, 
  X,
  FileSpreadsheet
} from 'lucide-react';
import { Invoice, PesantrenSettings } from '../types';
import { formatRupiah } from '../data/defaults';

interface InvoiceHistoryProps {
  invoices: Invoice[];
  onDeleteInvoice: (id: string) => void;
  setSelectedInvoiceForPrint: (invoice: Invoice | null) => void;
  settings: PesantrenSettings;
}

export default function InvoiceHistory({ 
  invoices, 
  onDeleteInvoice, 
  setSelectedInvoiceForPrint,
  settings 
}: InvoiceHistoryProps) {

  const [search, setSearch] = useState('');
  const [selectedMonthFilter, setSelectedMonthFilter] = useState('');
  const [selectedInvoiceForModal, setSelectedInvoiceForModal] = useState<Invoice | null>(null);

  // Compile all unique months in existence throughout history
  const uniqueMonthsInHistory = useMemo(() => {
    const monthsSet = new Set<string>();
    invoices.forEach(inv => {
      inv.months.forEach(m => monthsSet.add(m));
    });
    return Array.from(monthsSet).sort();
  }, [invoices]);

  // Filtered list
  const filteredInvoices = useMemo(() => {
    return [...invoices]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter(inv => {
        const matchesSearch = 
          inv.santriName.toLowerCase().includes(search.toLowerCase()) || 
          inv.invoiceNumber.toLowerCase().includes(search.toLowerCase());

        const matchesMonth = !selectedMonthFilter || inv.months.includes(selectedMonthFilter);

        return matchesSearch && matchesMonth;
      });
  }, [invoices, search, selectedMonthFilter]);

  // Total collected from filtered entries
  const filteredTotalValue = useMemo(() => {
    return filteredInvoices.reduce((sum, inv) => sum + inv.total, 0);
  }, [filteredInvoices]);

  // CSV export handler (Excel friendly offline tab separator)
  const handleExportCSV = () => {
    if (filteredInvoices.length === 0) {
      alert('Tidak ada iuran untuk diekspor!');
      return;
    }

    const headers = ['Nomor Nota', 'Tanggal', 'Nama Santri', 'Kelas', 'Kamar', 'Bulan Pembayaran', 'Subtotal', 'Potongan', 'Total Bayar', 'Penerima'];
    const rows = filteredInvoices.map(inv => [
      inv.invoiceNumber,
      inv.date,
      inv.santriName,
      inv.santriKelas,
      inv.santriKamar,
      inv.months.join('; '),
      inv.subtotal,
      inv.discount,
      inv.total,
      inv.receiverName
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Syahriyah_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Filtering Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm items-center">
        {/* Search focus */}
        <div className="md:col-span-6 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama santri, NIS, atau nomor nota..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-emerald-600 rounded-lg outline-none transition-colors"
          />
        </div>

        {/* Month index filter */}
        <div className="md:col-span-3 flex items-center space-x-2">
          <Tag className="w-4.5 h-4.5 text-slate-400 shrink-0" />
          <select
            value={selectedMonthFilter}
            onChange={(e) => setSelectedMonthFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 hover:bg-slate-105 border border-slate-200 rounded-lg focus:border-emerald-600 outline-none bg-white font-sans text-slate-700"
          >
            <option value="">Semua Bulan Tagihan</option>
            {uniqueMonthsInHistory.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* Reporting Export button */}
        <div className="md:col-span-3 flex justify-end">
          <button
            onClick={handleExportCSV}
            className="w-full sm:w-auto px-4 py-2 bg-emerald-800 hover:bg-emerald-750 text-white font-bold rounded-lg text-sm transition-all flex items-center justify-center gap-1.5 focus:outline-none shadow"
          >
            <FileSpreadsheet className="w-4.5 h-4.5" />
            <span>Ekspor LAPORAN (.csv)</span>
          </button>
        </div>
      </div>

      {/* Aggregate Banner */}
      <div className="bg-emerald-50/20 border border-emerald-100 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-800">
        <div className="flex items-center space-x-3 text-emerald-900">
          <History className="w-5 h-5 text-emerald-850" />
          <p className="text-xs sm:text-sm font-medium font-sans">
            Menampilkan <strong className="text-emerald-950 font-bold">{filteredInvoices.length}</strong> transaksi kuitansi dari rekapitulasi aktif.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-400 font-sans font-bold uppercase tracking-wider text-[10px]">Total Penerimaan Terfilter:</span>
          <p className="text-base sm:text-lg font-bold font-mono text-emerald-850">{formatRupiah(filteredTotalValue)}</p>
        </div>
      </div>

      {/* Main Ledger Table */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold font-sans text-[11px] uppercase tracking-wider">
                <th className="p-4 py-3 font-sans">Nomor Nota</th>
                <th className="p-4 py-3 font-sans">Santri Details</th>
                <th className="p-4 py-3 font-sans hidden md:table-cell">Bulan Pembayaran</th>
                <th className="p-4 py-3 font-sans">Tgl Bayar</th>
                <th className="p-4 py-3 text-right font-sans">Total</th>
                <th className="p-4 py-3 text-center font-sans">Aksi Operasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/30 transition-colors animate-in fade-in duration-75">
                    {/* Invoice ID */}
                    <td className="p-4 font-mono font-bold text-emerald-850">{inv.invoiceNumber}</td>
                    
                    {/* Santri name & details */}
                    <td className="p-4">
                      <div>
                        <span className="font-bold text-neutral-800 text-sm sm:text-base">{inv.santriName}</span>
                        <div className="text-[11px] text-neutral-500 mt-0.5 font-sans">
                          Kelas: <strong className="text-neutral-700">{inv.santriKelas}</strong> ({inv.santriKamar})
                        </div>
                      </div>
                    </td>

                    {/* Paid Months list */}
                    <td className="p-4 text-xs text-neutral-600 hidden md:table-cell font-medium max-w-[200px] truncate">
                      {inv.months.join(', ')}
                    </td>

                    {/* Date */}
                    <td className="p-4 text-xs text-neutral-600">
                      {new Date(inv.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </td>

                    {/* Amount */}
                    <td className="p-4 text-right font-mono font-bold text-neutral-850">
                      {formatRupiah(inv.total)}
                    </td>

                    {/* Operation buttons */}
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        {/* Detail Modal */}
                        <button
                          onClick={() => setSelectedInvoiceForModal(inv)}
                          className="p-1.5 text-neutral-500 hover:text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded transition-colors"
                          title="Lihat Rincian Kwitansi"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        
                        {/* Instant print */}
                        <button
                          onClick={() => {
                            setSelectedInvoiceForPrint(inv);
                            setTimeout(() => {
                              window.print();
                            }, 150);
                          }}
                          className="p-1.5 text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded border border-emerald-150 transition-colors"
                          title="Cetak Kuitansi"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        {/* Reverse option */}
                        <button
                          onClick={() => {
                            if (confirm(`Apakah Anda yakin ingin membatalkan/menghapus kwitansi "${inv.invoiceNumber}" atas nama ${inv.santriName}?\nTindakan ini tidak dapat dibatalkan.`)) {
                              onDeleteInvoice(inv.id);
                            }
                          }}
                          className="p-1.5 text-rose-600 hover:text-rose-750 bg-rose-50 hover:bg-rose-100 rounded border border-rose-150 transition-colors"
                          title="Batalkan/Hapus Transaksi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-neutral-400 font-sans">
                    Tidak menemukan lampiran kwitansi lama.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Modal Overlay */}
      {selectedInvoiceForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header banner */}
            <div className="bg-emerald-900 text-white p-4 flex items-center justify-between border-b border-emerald-800">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center p-0.5 shadow-sm overflow-hidden shrink-0">
                  <img
                    src="/src/assets/images/pesantren_logo_1780474783692.png"
                    alt="Logo"
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base font-sans">Detail Kwitansi Syahriyah</h3>
                  <p className="text-xs text-emerald-200 font-mono font-medium">{selectedInvoiceForModal.invoiceNumber}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedInvoiceForModal(null)}
                className="text-emerald-100 hover:text-white transition-colors focus:ring-1 focus:ring-white rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              
              {/* Pesantren snapshot info */}
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100 text-xs sm:text-sm">
                <div>
                  <span className="text-slate-400 font-sans block text-[10px] uppercase font-bold tracking-wider">Identitas Santri</span>
                  <span className="font-extrabold text-slate-800 block text-base leading-tight mt-0.5">{selectedInvoiceForModal.santriName}</span>
                  <span className="text-slate-500 font-sans text-xs mt-1 block">
                    Kelas: {selectedInvoiceForModal.santriKelas} ({selectedInvoiceForModal.santriKamar})
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 font-sans block text-[10px] uppercase font-bold tracking-wider">Metode Pembayaran</span>
                  <span className="font-extrabold text-emerald-800 mt-0.5 block text-sm">Tunai Lunas</span>
                  <span className="text-slate-500 text-xs mt-1 block">Tgl: {new Date(selectedInvoiceForModal.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
              </div>

              {/* Items Table inside dialog */}
              <div className="space-y-2">
                <span className="text-slate-400 font-sans block text-[10px] uppercase font-bold tracking-wider">Pos Pembayaran (Iuran)</span>
                <div className="border border-slate-200 rounded-xl overflow-hidden text-xs sm:text-sm">
                  <div className="bg-slate-50 p-2 px-3 font-bold text-slate-500 font-sans flex justify-between uppercase tracking-wider text-[10px]">
                    <span>Jenis Iuran</span>
                    <span>Subtotal</span>
                  </div>
                  <div className="divide-y divide-slate-100 bg-white">
                    {selectedInvoiceForModal.items.map((item, index) => (
                      <div key={index} className="p-2.5 px-3 flex justify-between">
                        <span className="text-slate-700 font-medium">{item.name}</span>
                        <span className="font-mono font-bold text-slate-808">{formatRupiah(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Incomes & Subtotals ledger */}
              <div className="bg-slate-55 p-4 rounded-xl space-y-2 border border-slate-200 select-none">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-slate-500">Masa Syahriyah:</span>
                  <span className="font-bold text-slate-800 text-right">{selectedInvoiceForModal.months.join(', ')}</span>
                </div>

                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-slate-500">Subtotal Iuran kotor:</span>
                  <span className="font-semibold text-slate-700 font-mono">{formatRupiah(selectedInvoiceForModal.subtotal)}</span>
                </div>

                {selectedInvoiceForModal.discount > 0 && (
                  <div className="flex justify-between text-xs sm:text-sm text-rose-700">
                    <span>Diskon / Potongan Khusus:</span>
                    <span className="font-semibold font-mono">-{formatRupiah(selectedInvoiceForModal.discount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm sm:text-base border-t border-dashed border-slate-200 pt-2 font-bold select-all">
                  <span className="text-emerald-950 font-sans">Total Bersih:</span>
                  <span className="font-mono text-emerald-900 text-lg">{formatRupiah(selectedInvoiceForModal.total)}</span>
                </div>

                <div className="flex justify-between text-xs text-slate-400 pt-1.5">
                  <span>Dibayarkan: {formatRupiah(selectedInvoiceForModal.cashPaid)}</span>
                  <span>Kembalian: {formatRupiah(selectedInvoiceForModal.cashChange)}</span>
                </div>
              </div>

              {/* Notes */}
              {selectedInvoiceForModal.notes && (
                <div className="bg-amber-500/5 border border-amber-505 rounded-xl p-3 text-xs sm:text-sm">
                  <strong className="text-amber-950 block mb-0.5 font-bold">Keterangan:</strong>
                  <span className="text-slate-600 font-sans leading-relaxed">{selectedInvoiceForModal.notes}</span>
                </div>
              )}

              {/* Signature section */}
              <div className="flex justify-between items-center text-xs text-slate-400 pt-2 border-t border-slate-100">
                <span>Daftar Disimpan: {new Date(selectedInvoiceForModal.createdAt).toLocaleDateString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB</span>
                <span>Penerima: <strong className="text-slate-700 font-sans">{selectedInvoiceForModal.receiverName}</strong></span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end space-x-2">
              <button
                onClick={() => setSelectedInvoiceForModal(null)}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setSelectedInvoiceForPrint(selectedInvoiceForModal);
                  setSelectedInvoiceForModal(null);
                  setTimeout(() => {
                    window.print();
                  }, 150);
                }}
                className="px-4 py-2 text-xs font-extrabold text-white bg-emerald-800 hover:bg-emerald-750 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                Cetak Nota Ini
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
