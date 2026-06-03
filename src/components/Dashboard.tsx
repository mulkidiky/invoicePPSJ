/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  Coins, 
  Users, 
  Receipt, 
  TrendingUp, 
  Plus, 
  History,
  FileSpreadsheet,
  ArrowRightLeft,
  ChevronRight
} from 'lucide-react';
import { Invoice, Santri, PesantrenSettings } from '../types';
import { formatRupiah } from '../data/defaults';

interface DashboardProps {
  invoices: Invoice[];
  santri: Santri[];
  settings: PesantrenSettings;
  setActiveTab: (tab: string) => void;
  setSelectedInvoiceForPrint: (invoice: Invoice | null) => void;
}

export default function Dashboard({ 
  invoices, 
  santri, 
  settings, 
  setActiveTab,
  setSelectedInvoiceForPrint
}: DashboardProps) {

  // Statistics calculations
  const stats = useMemo(() => {
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
    const activeSantriCount = santri.filter(s => s.statusActive).length;
    
    // Revenue compiled this current month (June 2026 based on mock clock)
    const currentDateStr = "2026-06"; // Aligning with current time system mock (June 2026)
    const currentMonthInvoices = invoices.filter(inv => inv.date.startsWith(currentDateStr));
    const currentMonthRevenue = currentMonthInvoices.reduce((sum, inv) => sum + inv.total, 0);
    
    return {
      totalRevenue,
      activeSantriCount,
      transactionCount: invoices.length,
      currentMonthRevenue,
      currentMonthCount: currentMonthInvoices.length
    };
  }, [invoices, santri]);

  // Chart Data: Revenue by month
  const monthlyRevenueData = useMemo(() => {
    // Generate months from receipt history
    const monthsMap: Record<string, number> = {};
    
    // Sort and compile payments for each month
    invoices.forEach(inv => {
      // Parse the invoice date to YYYY-MM
      const dateParts = inv.date.split('-');
      if (dateParts.length >= 2) {
        const yearMonth = `${dateParts[0]}-${dateParts[1]}`;
        const label = new Date(inv.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'short' });
        monthsMap[label] = (monthsMap[label] || 0) + inv.total;
      }
    });

    const result = Object.entries(monthsMap).map(([month, total]) => ({
      month,
      'Pendapatan': total
    }));

    // Reorder simple chronological if needed
    return result.length > 0 ? result : [{ month: 'Juni 26', 'Pendapatan': 0 }];
  }, [invoices]);

  // Fee categories breakdown for visual representation
  const feeBreakdownData = useMemo(() => {
    const breakdown: Record<string, number> = {};
    
    invoices.forEach(inv => {
      inv.items.forEach(item => {
        breakdown[item.name] = (breakdown[item.name] || 0) + item.amount;
      });
    });

    const colors = ['#047857', '#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0'];
    
    return Object.entries(breakdown).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length]
    }));
  }, [invoices]);

  // Latest 5 invoices
  const latestInvoices = useMemo(() => {
    return [...invoices]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [invoices]);

  return (
    <div className="space-y-6">
      {/* Visual greeting card */}
      <div className="bg-emerald-900 rounded-xl p-6 text-white shadow-xl relative overflow-hidden border border-emerald-800">
        <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-10 pointer-events-none">
          <Receipt className="w-80 h-80" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className="text-[10px] bg-emerald-800 text-emerald-200 font-bold uppercase tracking-widest px-2.5 py-1 rounded-md border border-emerald-700">PORTAL ADMINISTRASI AKTIF</span>
          <h2 className="text-xl sm:text-2xl font-extrabold mb-2 mt-3 tracking-tight font-sans text-white uppercase">Selamat Datang di Portal Pembayaran Syahriyah</h2>
          <p className="text-emerald-100/90 text-sm leading-relaxed mb-4">
            Aplikasi administrasi keuangan resmi Pondok Pesantren Salafiyah Syafi'iyah Jatisono Demak. 
            Gunakan portal ini untuk mencatat pembayaran santri, mencetak nota thermal atau A5, serta mengontrol rekapitulasi dana keuangan pesantren dengan aman.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab('buat-nota')}
              className="px-4 py-2 bg-emerald-800 hover:bg-emerald-750 text-white font-extrabold border border-emerald-700 rounded-lg text-sm transition-all shadow-md flex items-center gap-1.5 focus:outline-none"
            >
              <Plus className="w-4 h-4 text-emerald-300" />
              Buat Kwitansi Baru
            </button>
            <button
              onClick={() => setActiveTab('santri')}
              className="px-4 py-2 bg-emerald-950/60 hover:bg-emerald-950 text-emerald-100 border border-emerald-800 hover:border-emerald-700 font-bold rounded-lg text-sm transition-all flex items-center gap-1.5 focus:outline-none"
            >
              <Users className="w-4 h-4 text-emerald-300" />
              Kelola Data Santri
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total revenue gathered */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center space-x-4 hover:shadow transition-all duration-200">
          <div className="p-3.5 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100/40">
            <Coins className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Penerimaan</p>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-800 tracking-tight mt-0.5">{formatRupiah(stats.totalRevenue)}</h3>
            <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 mt-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Kasir Syafi'iyah
            </span>
          </div>
        </div>

        {/* Current month revenue estimated */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center space-x-4 hover:shadow transition-all duration-200">
          <div className="p-3.5 bg-slate-50 text-slate-700 rounded-xl border border-slate-200/50">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Bulan Berjalan</p>
            <h3 className="text-lg sm:text-xl font-extrabold text-emerald-900 font-serif italic tracking-tight mt-0.5">{formatRupiah(stats.currentMonthRevenue)}</h3>
            <p className="text-[10px] text-slate-500 mt-1">
              Dari <strong className="text-slate-700 font-semibold">{stats.currentMonthCount}</strong> kuitansi lunas
            </p>
          </div>
        </div>

        {/* Transaction count total */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center space-x-4 hover:shadow transition-all duration-200">
          <div className="p-3.5 bg-slate-50 text-slate-700 rounded-xl border border-slate-200/50">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Jumlah Nota</p>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-800 tracking-tight mt-0.5">{stats.transactionCount} Kwitansi</h3>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 mt-1">
              Lunas Tercatat
            </span>
          </div>
        </div>

        {/* Total Active Santri count */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center space-x-4 hover:shadow transition-all duration-200">
          <div className="p-3.5 bg-slate-50 text-slate-700 rounded-xl border border-slate-200/50">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Santri Aktif</p>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-800 tracking-tight mt-0.5">{stats.activeSantriCount} Anak</h3>
            <span className="text-[10px] bg-slate-100 text-slate-650 font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 mt-1">
              Aktif Belajar
            </span>
          </div>
        </div>
      </div>

      {/* Visual Charts Layout - Bento Grid style */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left/Middle Column (Visual Bar Chart) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 font-sans flex items-center gap-2 border-b border-slate-100 pb-2">
            <TrendingUp className="w-4 h-4 text-emerald-800" />
            Grafik Penerimaan Bulanan (Rupiah)
          </h3>
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart data={monthlyRevenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis 
                  tickFormatter={(val) => `Rp ${val / 1000}k`} 
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  formatter={(value: any) => [formatRupiah(Number(value)), 'Penerimaan']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', borderColor: '#cbd5e1' }}
                />
                <Bar dataKey="Pendapatan" fill="#065f46" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column (Item Breakdown list / Pie Chart alternative) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 font-sans border-b border-slate-100 pb-2">
              Alokasi Dana Iuran
            </h3>
            {feeBreakdownData.length > 0 ? (
              <div className="space-y-4">
                {feeBreakdownData.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-xs text-slate-600 truncate font-sans font-semibold">{item.name}</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-800 pl-2 shrink-0">
                      {formatRupiah(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center border-2 border-dashed border-slate-150 rounded-lg">
                <span className="text-xs text-slate-400 font-sans">Belum ada rincian data pembayaran</span>
              </div>
            )}
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] uppercase tracking-wider font-bold text-slate-400 font-sans">
            <span>Rasio Terbesar: S. Pondok & Makan</span>
            <span className="text-emerald-700">Lancar</span>
          </div>
        </div>
      </div>

      {/* Latest Invoices List */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-sans flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-emerald-800" />
            5 Pembayaran Terakhir
          </h3>
          <button
            onClick={() => setActiveTab('riwayat')}
            className="text-xs text-emerald-800 hover:text-emerald-950 font-extrabold flex items-center gap-0.5 transition-colors focus:underline outline-none uppercase tracking-wider"
          >
            Semua Riwayat <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-250 text-slate-400 font-bold font-sans">
                <th className="py-3 px-2 font-sans font-bold text-left uppercase tracking-wider text-xs">No. Nota</th>
                <th className="py-3 px-2 font-sans font-bold text-left uppercase tracking-wider text-xs">Santri</th>
                <th className="py-3 px-2 font-sans font-bold text-left uppercase tracking-wider text-xs hidden sm:table-cell">Bulan Pembayaran</th>
                <th className="py-3 px-2 font-sans font-bold text-left uppercase tracking-wider text-xs">Tanggal</th>
                <th className="py-3 px-2 font-sans font-bold text-right uppercase tracking-wider text-xs">Total Bayar</th>
                <th className="py-3 px-2 font-sans font-bold text-center uppercase tracking-wider text-xs">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {latestInvoices.length > 0 ? (
                latestInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-2 font-mono font-semibold text-slate-900">{inv.invoiceNumber}</td>
                    <td className="py-3.5 px-2">
                      <div>
                        <div className="font-bold text-slate-800">{inv.santriName}</div>
                        <div className="text-[10px] text-slate-400 font-sans tracking-wide">NIS: {inv.santriNis} • {inv.santriKelas}</div>
                      </div>
                    </td>
                    <td className="py-3.5 px-2 text-slate-600 hidden sm:table-cell truncate max-w-[180px] font-medium">
                      {inv.months.join(', ')}
                    </td>
                    <td className="py-3.5 px-2 text-slate-600">
                      {new Date(inv.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3.5 px-2 text-right font-mono font-bold text-slate-950">
                      {formatRupiah(inv.total)}
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <button
                        onClick={() => {
                          setSelectedInvoiceForPrint(inv);
                          setTimeout(() => window.print(), 150);
                        }}
                        className="px-3 py-1 text-[10px] font-bold tracking-wider uppercase bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/50 rounded-full transition-colors focus:outline-none"
                      >
                        Cetak Struk
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Belum ada riwayat transaksi. Klik "Buat Kwitansi Baru" untuk memulai.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
