/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Calendar, History, Home, Receipt, Settings, Users } from 'lucide-react';
import { PesantrenSettings } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  settings: PesantrenSettings;
}

export default function Header({ activeTab, setActiveTab, settings }: HeaderProps) {
  const navItems = [
    { id: 'dashboard', label: 'Ringkasan', icon: Home },
    { id: 'buat-nota', label: 'Buat Nota', icon: Receipt },
    { id: 'riwayat', label: 'Riwayat Transaksi', icon: History },
    { id: 'santri', label: 'Data Santri', icon: Users },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <header className="bg-emerald-900 text-white shadow-xl print:hidden border-b-4 border-emerald-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-6 gap-4 animate-in fade-in duration-300">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-md overflow-hidden border-2 border-emerald-100 ring-4 ring-emerald-950 p-0.5 shrink-0">
              <img
                src="/src/assets/images/pesantren_logo_1780474783692.png"
                alt="Logo PP Salafiyah Syafi'iyah"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white uppercase font-sans">
                {settings.pesantrenName}
              </h1>
              <p className="text-xs text-emerald-150 font-semibold tracking-wide mt-0.5 animate-in fade-in duration-300">
                {settings.subName ? `${settings.subName} • ` : ''}{settings.subAddress}
              </p>
            </div>
          </div>
          
          <div className="text-right hidden lg:block border-l border-emerald-800 pl-6 py-1">
            <div className="flex items-center gap-2 text-emerald-200 text-xs font-mono justify-end">
              <Calendar className="w-3.5 h-3.5 text-emerald-300" />
              <span>Hari ini: {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <p className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider font-sans mt-0.5">Sistem Kasir & Kwitansi Syahriyah Mandiri</p>
          </div>
        </div>
 
         {/* Navigation Tabs */}
        <div className="flex overflow-x-auto pb-px scrollbar-thin scrollbar-thumb-emerald-700">
          <nav className="flex space-x-1 sm:space-x-4" aria-label="Tabs">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`
                    flex items-center space-x-2 py-3 px-4 sm:px-5 font-sans font-semibold text-xs sm:text-sm rounded-t-lg transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-emerald-500
                    ${isActive 
                      ? 'bg-slate-100 text-emerald-900 border-t-4 border-emerald-800 font-extrabold shadow-md' 
                      : 'text-emerald-100 hover:text-white hover:bg-emerald-800/40'
                    }
                  `}
                >
                  <IconComponent className={`w-4 h-4 ${isActive ? 'text-emerald-800' : 'text-emerald-350'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
