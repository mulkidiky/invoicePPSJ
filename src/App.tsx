/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import InvoiceForm from './components/InvoiceForm';
import InvoiceHistory from './components/InvoiceHistory';
import SantriList from './components/SantriList';
import SettingsComponents from './components/SettingsComponents';
import ReceiptPrint from './components/ReceiptPrint';

import { Santri, Invoice, PesantrenSettings } from './types';
import { DEFAULT_SETTINGS, DEFAULT_SANTRI, DEFAULT_INVOICES, formatTerbilang } from './data/defaults';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Settings sync
  const [settings, setSettings] = useState<PesantrenSettings>(() => {
    const local = localStorage.getItem('pesantren_settings');
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed.subName === "YAYASAN MA'ARIF SAKAL JATISONO DEMAK" || parsed.subName === "YAYASAN SAKAL JATISONO DEMAK") {
        parsed.subName = "";
      }
      if (parsed.subAddress === "Kabupaten Demak, Jawa Tengah 59581") {
        parsed.subAddress = "Jatisono, Demak, Jawa Tengah 59581";
      }
      if (parsed.defaultFees && Array.isArray(parsed.defaultFees)) {
        parsed.defaultFees = parsed.defaultFees.map((fee: any) => {
          if (
            fee.id === 'fee_pondok' || 
            fee.name.toLowerCase() === 'syahriyah pondok & makan' || 
            fee.name.toLowerCase() === 'syahriyah pondok dan makan'
          ) {
            return { ...fee, amount: 250000 };
          }
          return fee;
        });
      }
      // Migrate classes list to exactly "Kelas 7", "Kelas 8", "Kelas 9"
      if (!parsed.classes || parsed.classes.length !== 3 || !parsed.classes.includes("Kelas 7")) {
        parsed.classes = ["Kelas 7", "Kelas 8", "Kelas 9"];
      }
      // Migrate kamars list to exactly "Kamar 1", "Kamar 2", "Kamar 3", "Kamar 4"
      if (!parsed.kamars || parsed.kamars.length !== 4 || !parsed.kamars.includes("Kamar 1") || !parsed.kamars.includes("Kamar 4")) {
        parsed.kamars = ["Kamar 1", "Kamar 2", "Kamar 3", "Kamar 4"];
      }
      return parsed;
    }
    return DEFAULT_SETTINGS;
  });

  // Helper inside App component to normalize room names during migration
  const migrateRoom = (roomStr: string | null | undefined): string => {
    const s = String(roomStr || "").toLowerCase();
    if (s.includes("kamar 4") || s.includes("kamar 04") || s.includes("abu bakar") || s.includes("aisyah")) {
      return "Kamar 4";
    }
    if (s.includes("kamar 3") || s.includes("kamar 03") || s.includes("fatimah") || s.includes("syafi_iyyah") || s.includes("syafi'iyyah") || s.includes("syafiiyyah")) {
      return "Kamar 3";
    }
    if (s.includes("kamar 2") || s.includes("kamar 02") || s.includes("al-ghazali") || s.includes("khadijah")) {
      return "Kamar 2";
    }
    return "Kamar 1";
  };

  // Santri list sync
  const [santri, setSantri] = useState<Santri[]>(() => {
    const local = localStorage.getItem('pesantren_santri_v1');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        return parsed.map((s: any) => {
          let currentClass = s.kelas || "Kelas 7";
          if (currentClass.includes("Kelas 3") || currentClass === "3" || currentClass.includes("Kelas 9") || currentClass === "9") {
            currentClass = "Kelas 9";
          } else if (currentClass.includes("Kelas 2") || currentClass === "2" || currentClass.includes("Kelas 8") || currentClass === "8") {
            currentClass = "Kelas 8";
          } else {
            currentClass = "Kelas 7";
          }
          return { 
            ...s, 
            kelas: currentClass,
            kamar: migrateRoom(s.kamar)
          };
        });
      } catch (err) {
        console.error('Error migrating santri classes:', err);
      }
    }
    return DEFAULT_SANTRI;
  });

  // Invoice ledger sync
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const local = localStorage.getItem('pesantren_invoices_v1');
    if (local) {
      try {
        let parsed = JSON.parse(local);
        parsed = parsed.map((inv: any) => {
          let updatedInv = { ...inv };
          
          // Migrate class level
          let currentClass = inv.santriKelas || "Kelas 7";
          if (currentClass.includes("Kelas 3") || currentClass === "3" || currentClass.includes("Kelas 9") || currentClass === "9") {
            currentClass = "Kelas 9";
          } else if (currentClass.includes("Kelas 2") || currentClass === "2" || currentClass.includes("Kelas 8") || currentClass === "8") {
            currentClass = "Kelas 8";
          } else {
            currentClass = "Kelas 7";
          }
          updatedInv.santriKelas = currentClass;

          // Migrate room level
          updatedInv.santriKamar = migrateRoom(inv.santriKamar);

          // Migrate pondok fee
          let itemsChanged = false;
          const newItems = updatedInv.items.map((item: any) => {
            const isPondokFee = item.feeItemId === 'fee_pondok' || 
              item.name.toLowerCase().includes('pondok') || 
              item.name.toLowerCase().includes('makan');
            const monthsCount = updatedInv.months ? updatedInv.months.length : 1;
            const expectedAmount = 250000 * monthsCount;
            if (isPondokFee && item.amount !== expectedAmount) {
              itemsChanged = true;
              return {
                ...item,
                amount: expectedAmount
              };
            }
            return item;
          });

          if (itemsChanged) {
            const originalSubtotal = updatedInv.subtotal;
            const newSubtotal = newItems.reduce((acc: number, it: any) => acc + it.amount, 0);
            const subtotalDiff = newSubtotal - originalSubtotal;
            const newTotal = updatedInv.total + subtotalDiff;
            const newCashPaid = updatedInv.cashPaid >= newTotal ? updatedInv.cashPaid : newTotal;
            const newCashChange = newCashPaid - newTotal;
            
            updatedInv.items = newItems;
            updatedInv.subtotal = newSubtotal;
            updatedInv.total = newTotal;
            updatedInv.cashPaid = newCashPaid;
            updatedInv.cashChange = newCashChange;
            updatedInv.terbilang = formatTerbilang(newTotal);
          }
          
          return updatedInv;
        });
        return parsed;
      } catch (err) {
        console.error('Error migrating invoices:', err);
      }
    }
    return DEFAULT_INVOICES;
  });

  // Printer overlay target
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState<Invoice | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('pesantren_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('pesantren_santri_v1', JSON.stringify(santri));
  }, [santri]);

  useEffect(() => {
    localStorage.setItem('pesantren_invoices_v1', JSON.stringify(invoices));
  }, [invoices]);

  // CRUD OPERATIONS: SANTRI
  const handleAddSantri = (newS: Omit<Santri, 'id' | 'createdAt'>) => {
    const added: Santri = {
      ...newS,
      id: `s_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setSantri(prev => [...prev, added]);
  };

  const handleUpdateSantri = (updatedS: Santri) => {
    setSantri(prev => prev.map(s => s.id === updatedS.id ? updatedS : s));
  };

  const handleDeleteSantri = (id: string) => {
    setSantri(prev => prev.filter(s => s.id !== id));
  };

  // CRUD OPERATIONS: INVOICES
  const handleSaveInvoice = (invoice: Invoice) => {
    setInvoices(prev => [invoice, ...prev]);
    
    // Auto increment set counter in settings
    setSettings(prev => ({
      ...prev,
      lastInvoiceNumberCounter: prev.lastInvoiceNumberCounter + 1
    }));

    // Trigger instant printer snapshot preview
    setSelectedInvoiceForPrint(invoice);
  };

  const handleDeleteInvoice = (id: string) => {
    setInvoices(prev => prev.filter(inv => inv.id !== id));
  };

  // CRUD OPERATIONS: SETTINGS
  const handleUpdateSettings = (newSettings: PesantrenSettings) => {
    setSettings(newSettings);
  };

  // DATABASE CLEAN RESET
  const handleResetDatabase = () => {
    setSettings(DEFAULT_SETTINGS);
    setSantri(DEFAULT_SANTRI);
    setInvoices(DEFAULT_INVOICES);
    localStorage.removeItem('pesantren_settings');
    localStorage.removeItem('pesantren_santri_v1');
    localStorage.removeItem('pesantren_invoices_v1');
    setActiveTab('dashboard');
    setSelectedInvoiceForPrint(null);
    alert('Sistem berhasil dikembalikan ke data awal bawaan pesantren!');
  };

  // Determine standard visible layout content
  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            invoices={invoices} 
            santri={santri} 
            settings={settings}
            setActiveTab={setActiveTab}
            setSelectedInvoiceForPrint={setSelectedInvoiceForPrint}
          />
        );
      case 'buat-nota':
        return (
          <InvoiceForm 
            santri={santri}
            settings={settings}
            onSaveInvoice={handleSaveInvoice}
            lastInvoiceNumber={
              invoices.length > 0 ? invoices[0].invoiceNumber : 'KWT-2026-00-0000'
            }
          />
        );
      case 'riwayat':
        return (
          <InvoiceHistory 
            invoices={invoices}
            onDeleteInvoice={handleDeleteInvoice}
            setSelectedInvoiceForPrint={setSelectedInvoiceForPrint}
            settings={settings}
          />
        );
      case 'santri':
        return (
          <SantriList 
            santri={santri}
            onAddSantri={handleAddSantri}
            onUpdateSantri={handleUpdateSantri}
            onDeleteSantri={handleDeleteSantri}
            settings={settings}
          />
        );
      case 'pengaturan':
        return (
          <SettingsComponents 
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetDatabase={handleResetDatabase}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans selection:bg-emerald-100 select-none print:bg-white print:min-h-0">
      
      {/* 1. Header (hides when physical printer is running) */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} settings={settings} />

      {/* 2. Main Page content frame */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 print:hidden animate-in fade-in duration-200">
        {renderActiveTabContent()}
      </main>

      {/* 3. Printable invoice layout trigger (shows on print, hides other screens) */}
      {selectedInvoiceForPrint && (
        <ReceiptPrint 
          invoice={selectedInvoiceForPrint}
          settings={settings}
          onClose={() => setSelectedInvoiceForPrint(null)}
        />
      )}

      {/* 4. Footer credits bar */}
      <footer className="bg-slate-50 border-t border-slate-200/80 py-6 text-center text-xs text-slate-400 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-sans font-medium text-slate-600">
            © 2026 PP. Salafiyah Syafi'iyah Jatisono Gajah Demak. All Rights Reserved.
          </p>
          <p className="text-[10px] mt-1 text-emerald-800 font-bold font-sans">
            Sistem Administrasi Santri • Dikembangkan Mandiri oleh Tim IT Pesantren
          </p>
        </div>
      </footer>
    </div>
  );
}
