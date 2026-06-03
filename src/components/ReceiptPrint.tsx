/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Printer, X, FileText } from 'lucide-react';
import { Invoice, PesantrenSettings } from '../types';
import { formatRupiah } from '../data/defaults';

interface ReceiptPrintProps {
  invoice: Invoice | null;
  settings: PesantrenSettings;
  onClose: () => void;
}

export default function ReceiptPrint({ invoice, settings, onClose }: ReceiptPrintProps) {
  const [paperSize, setPaperSize] = useState<'A5' | 'Thermal80mm'>(settings.receiptPaperSize);

  if (!invoice) return null;

  const handleTriggerPrint = () => {
    window.print();
  };

  // Helper to format month strings nicely like: "September '25"
  const formatMonthShort = (monthStr: string) => {
    return monthStr
      .replace(/\s20(\d{2})/, " '$1")
      .replace(/\s(\d{2})$/, " '$1")
      .replace(/\s26$/, " '26")
      .trim();
  };

  // Helper to format numbers with dot as thousands separator (500.000)
  const formatDotNumber = (num: number): string => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
  };

  // Helper to format date in Indonesian locale (e.g., "02 Juni 2026")
  const formatReceiptDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const day = String(d.getDate()).padStart(2, '0');
      const month = months[d.getMonth()];
      const year = d.getFullYear();
      return `${day} ${month} ${year}`;
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-900/90 flex flex-col p-4 md:p-8 print:static print:bg-white print:overflow-visible print:p-0">
      
      {/* Floating non-printable toolbar */}
      <div className="max-w-4xl w-full mx-auto bg-neutral-800 text-white p-4 rounded-t-2xl shadow-lg border-b border-neutral-700 flex items-center justify-between print:hidden">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-800 text-white rounded-lg">
            <FileText className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base font-sans">Pratinjau Cetak Nota Syahriyah</h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-xs text-neutral-400 font-sans">Pilih Kertas:</span>
              <div className="flex bg-neutral-700 p-0.5 rounded-lg border border-neutral-600">
                <button
                  type="button"
                  onClick={() => setPaperSize('A5')}
                  className={`px-2 py-0.5 text-[10px] font-bold rounded transition-colors ${paperSize === 'A5' ? 'bg-amber-500 text-neutral-900 shadow' : 'text-neutral-300 hover:text-white'}`}
                >
                  A5 Landscape
                </button>
                <button
                  type="button"
                  onClick={() => setPaperSize('Thermal80mm')}
                  className={`px-2 py-0.5 text-[10px] font-bold rounded transition-colors ${paperSize === 'Thermal80mm' ? 'bg-amber-500 text-neutral-900 shadow' : 'text-neutral-300 hover:text-white'}`}
                >
                  Thermal POS
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleTriggerPrint}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow focus:outline-none"
          >
            <Printer className="w-4 h-4 text-white" />
            Cetak Sekarang
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-neutral-700 rounded-lg text-neutral-300 hover:text-white transition-colors"
            title="Keluar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-4xl w-full mx-auto bg-white p-6 md:p-8 rounded-b-2xl shadow-xl flex-1 print:shadow-none print:p-0 print:m-0 print:bg-white print:rounded-none">

        {/* PRINT PAPER SELECTOR LAYOUT */}
        {paperSize === 'A5' ? (
          /* ==================== LAYOUT A5 LANDSCAPE (Buku Kwitansi Resmi) ==================== */
          <div className="w-full text-neutral-800 select-all font-sans relative text-xs border-2 border-neutral-800 p-6 rounded-xl bg-white max-w-[850px] mx-auto print:border-neutral-800 print:p-4 print:rounded-none">
            
            {/* Background watermarked logo */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] select-none pointer-events-none p-24">
              <img
                src="/src/assets/images/pesantren_logo_1780474783692.png"
                alt="Watermark Logo"
                className="max-h-60 max-w-60 object-contain filter grayscale invert"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex divide-x-2 divide-dashed divide-neutral-450 gap-6">
              
              {/* STUB/ARSIP (LEFT COLUMN - HANYA UNTUK ARSIP PESANTREN) */}
              <div className="w-1/4 pr-4 space-y-3 shrink-0 print:w-[25%]">
                <div className="border-b border-neutral-300 pb-1.5 flex items-center space-x-1.5">
                  <div className="w-6 h-6 shrink-0">
                    <img
                      src="/src/assets/images/pesantren_logo_1780474783692.png"
                      alt="Logo PP Salafiyah Syafi'iyah"
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <span className="font-bold block text-[10px] text-emerald-800 leading-tight">ARSIP PONDOK</span>
                    <span className="block text-[8px] text-neutral-500 font-mono tracking-wide">No: {invoice.invoiceNumber}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[9px] text-neutral-500">Santri:</span>
                    <span className="font-bold text-neutral-800 max-w-[100px] truncate">{invoice.santriName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[9px] text-neutral-500">Unit:</span>
                    <span className="font-semibold text-neutral-700 truncate max-w-[100px]">{invoice.santriKelas}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[9px] text-neutral-500">Kamar:</span>
                    <span className="font-semibold text-neutral-700 truncate max-w-[100px]">{invoice.santriKamar}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-150 space-y-1">
                  <span className="block text-[8px] text-neutral-400 font-semibold uppercase tracking-wider">Iuran Bulan:</span>
                  <p className="font-medium text-neutral-800 leading-tight text-[10px] max-w-[140px] truncate">{invoice.months.join(', ')}</p>
                </div>

                <div className="pt-2.5 border-t border-neutral-150 text-right">
                  <span className="text-[9px] text-neutral-500 block">Total Diterima</span>
                  <span className="font-mono font-bold text-neutral-850 text-sm">{formatRupiah(invoice.total)}</span>
                </div>

                <div className="pt-3 text-center">
                  <div className="text-[9px] text-neutral-400 font-mono">Ttd Penerima,</div>
                  <div className="h-6" />
                  <div className="font-bold text-[10px] hover:underline text-neutral-700 leading-none truncate">{invoice.receiverName}</div>
                </div>
              </div>

              {/* MAIN RECIPIENT VOUCHER (RIGHT COLUMN - UNTUK SANTRI / WALI MURID) */}
              <div className="flex-1 pl-6 space-y-4 print:w-[75%]">
                
                {/* Official Kop Surat header */}
                <div className="flex items-center justify-between border-b-2 border-neutral-850 pb-2.5">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 shrink-0 bg-white rounded-full p-0.5 shadow-sm border border-neutral-200">
                      <img
                        src="/src/assets/images/pesantren_logo_1780474783692.png"
                        alt="Logo PP Salafiyah Syafi'iyah"
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold tracking-tight text-emerald-900 uppercase font-sans">
                        {settings.pesantrenName}
                      </h3>
                      {settings.subName && (
                        <p className="text-[9px] font-bold text-amber-600 font-sans leading-none tracking-wide mt-0.5">
                          {settings.subName}
                        </p>
                      )}
                      <p className="text-[8px] text-neutral-500 font-sans leading-tight mt-0.5">
                        {settings.address} {settings.subAddress} • HP: {settings.phone}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 border-2 border-emerald-900 font-extrabold text-xs text-emerald-900 rounded font-sans tracking-wide uppercase select-none">
                      Kwitansi Resmi
                    </span>
                    <p className="text-[9px] font-mono font-semibold text-neutral-600 mt-1">No: {invoice.invoiceNumber}</p>
                  </div>
                </div>

                {/* Voucher Content Matrix */}
                <div className="space-y-2 text-xs sm:text-xs">
                  {/* Paid by */}
                  <div className="flex items-start">
                    <span className="w-28 text-neutral-500 shrink-0 font-sans">Sudah terima dari :</span>
                    <div className="flex-1 border-b border-dashed border-neutral-350 pb-0.5">
                      <strong className="text-neutral-850 font-bold uppercase">{invoice.santriName}</strong>
                      <span className="text-[10px] text-neutral-500 font-sans font-medium"> (Kelas: {invoice.santriKelas} • Kamar: {invoice.santriKamar})</span>
                    </div>
                  </div>

                  {/* Terbilang translation section */}
                  <div className="flex items-start">
                    <span className="w-28 text-neutral-500 shrink-0 font-sans">Banyaknya uang :</span>
                    <div className="flex-1 border-b border-dashed border-neutral-350 pb-0.5 bg-neutral-50 text-neutral-900 font-serif italic text-[11px] px-2 font-medium">
                      "{invoice.terbilang}"
                    </div>
                  </div>

                  {/* Purpose list */}
                  <div className="flex items-start">
                    <span className="w-28 text-neutral-500 shrink-0 font-sans">Untuk pembayaran :</span>
                    <div className="flex-1 border-b border-dashed border-neutral-350 pb-0.5">
                      Pembayaran Syahriyah Iuran Bulanan Pondok Pesantren masa iuran: <strong className="text-neutral-800">{invoice.months.join(', ')}</strong>
                      {invoice.notes && <span className="text-neutral-500 font-sans text-xs"> ({invoice.notes})</span>}
                    </div>
                  </div>
                </div>

                {/* Itemized Table Breakdown */}
                <div className="border border-neutral-300 rounded overflow-hidden mt-3 text-[10px] select-all">
                  <div className="bg-neutral-50 p-1 px-3 font-semibold text-neutral-500 flex justify-between border-b border-neutral-250">
                    <span className="font-sans">Rincian Iuran Keuangan</span>
                    <span className="font-sans">Jumlah Nominal</span>
                  </div>
                  <div className="divide-y divide-neutral-150 bg-white">
                    {invoice.items.map((item, index) => (
                      <div key={index} className="p-1.5 px-3 flex justify-between">
                        <span className="text-neutral-600 truncate font-semibold">{item.name}</span>
                        <span className="font-mono font-semibold text-neutral-800">{formatRupiah(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer aggregate blocks - totals and signatures */}
                <div className="flex justify-between items-end pt-3">
                  {/* Ledger total display */}
                  <div className="bg-emerald-950 text-emerald-50 rounded p-3 select-all">
                    <span className="text-[8px] font-sans font-bold tracking-wider uppercase text-emerald-300">TOTAL NETTO</span>
                    <p className="text-base font-bold font-mono text-amber-400">
                      {formatRupiah(invoice.total)}
                    </p>
                  </div>

                  {/* Signatures block */}
                  <div className="text-center w-52 text-[11px] relative">
                    <p className="text-neutral-600 font-sans">
                      Demak, {new Date(invoice.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                    <p className="text-neutral-500 font-sans mt-0.5">Bendahara Madrasah/Pondok,</p>
                    
                    {/* Placeholder Circle Blue stamp stamp */}
                    <div className="absolute right-4 bottom-1 w-20 h-20 rounded-full border-2 border-dashed border-sky-400/30 flex items-center justify-center pointer-events-none select-none">
                      <span className="text-[8px] font-mono text-sky-400/40 font-bold uppercase rotate-12 text-center leading-tight">PPYAS<br/>LUNAS</span>
                    </div>

                    <div className="h-10" />
                    <p className="font-bold underline text-neutral-850 truncate">{invoice.receiverName}</p>
                    <span className="text-[9px] text-neutral-400 block font-mono">No. Nota: {invoice.invoiceNumber}</span>
                  </div>
                </div>

              </div>

            </div>
          </div>
        ) : (
          /* ==================== LAYOUT THERMAL POS (PIXEL-PERFECT FROM THE IMAGE) ==================== */
          <div className="w-full text-black select-all font-mono text-xs max-w-[310px] mx-auto p-4 bg-white border border-neutral-300 border-dashed rounded-lg shadow-sm print:border-none print:shadow-none print:p-0 print:m-0 print:max-w-full">
            
            {/* Centered green circular logo */}
            <div className="flex justify-center mb-4">
              <img
                src="/src/assets/images/pesantren_logo_1780474783692.png"
                alt="Logo PP Salafiyah Syafi'iyah"
                className="w-16 h-16 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Left-aligned bold heading text exactly as in original image */}
            <div className="text-left font-mono font-bold text-neutral-900 leading-tight mb-4 text-[13px]">
              <p>Pondok Pesantren</p>
              <p>Salafiyah Syafi'iyah</p>
              <p>Jatisono</p>
            </div>

            {/* Divider line style like standard POS */}
            <div className="border-t border-dashed border-neutral-800 my-3"></div>

            {/* No. Nota & Tanggal on separate columns */}
            <div className="flex justify-between font-mono text-[11px] text-neutral-900 font-bold mb-2">
              <span>{invoice.invoiceNumber.startsWith('#') ? invoice.invoiceNumber : `#${invoice.invoiceNumber}`}</span>
              <span>{formatReceiptDate(invoice.date)}</span>
            </div>

            {/* Santri name with high display prominence */}
            <div className="font-mono font-bold text-[15px] text-neutral-900 mb-3 tracking-wide">
              {invoice.santriName}
            </div>

            {/* Divider line */}
            <div className="border-t border-dashed border-neutral-800 my-3"></div>

            {/* Items display block with dynamic multiplication for months */}
            <div className="space-y-4 font-mono text-xs text-neutral-900">
              {invoice.items.map((item, idx) => {
                const isMonthlyFee = item.feeItemId === 'fee_pondok' || 
                  item.name.toLowerCase().includes('pondok') || 
                  item.name.toLowerCase().includes('makan') ||
                  item.name.toLowerCase().includes('syahriyah');
                
                const hasMonthsList = invoice.months && invoice.months.length > 0;

                if (isMonthlyFee && hasMonthsList) {
                  const monthsCount = invoice.months.length;
                  const unitPrice = Math.round(item.amount / monthsCount);
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between items-baseline font-bold font-mono">
                        <span className="text-[13px] tracking-tight">Syahriyah</span>
                        <span className="text-[13px] font-bold">{monthsCount} x {formatDotNumber(unitPrice)}</span>
                      </div>
                      <div className="text-[12px] text-neutral-900 leading-tight flex flex-col font-mono">
                        {invoice.months.map((month, mIdx) => (
                          <span key={mIdx}>
                            {formatMonthShort(month)}{mIdx < monthsCount - 1 ? ',' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={idx} className="flex justify-between items-baseline font-bold">
                    <span className="text-[13px] tracking-tight">{item.name}</span>
                    <span className="text-[13px]">{formatDotNumber(item.amount)}</span>
                  </div>
                );
              })}
            </div>

            {/* If discount is applied */}
            {invoice.discount > 0 && (
              <div className="flex justify-between items-baseline font-bold font-mono text-xs text-neutral-900 mt-2 pt-2 border-t border-dotted border-neutral-400">
                <span className="text-[13px]">Potongan</span>
                <span className="text-[13px]">-{formatDotNumber(invoice.discount)}</span>
              </div>
            )}

            {/* Total final summary */}
            <div className="flex justify-between font-mono font-bold text-sm text-neutral-950 mt-4 leading-none">
              <span className="text-[13px]">Total</span>
              <span className="text-[14px]">{formatDotNumber(invoice.total)}</span>
            </div>

            {/* Divider line */}
            <div className="border-t border-dashed border-neutral-800 my-3"></div>

            {/* Receiver / Bendahara title */}
            <div className="font-mono text-[12px] text-neutral-900 font-bold mb-1">
              Diterima Oleh {invoice.receiverName}
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
