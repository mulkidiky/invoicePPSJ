/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Santri {
  id: string;
  nis?: string; // Nomor Induk Santri
  nama: string;
  kelas: string; // Madrasah / School class
  kamar: string; // Dorm / bedroom designation
  alamat: string;
  statusActive: boolean;
  createdAt: string;
}

export interface FeeItem {
  id: string;
  name: string;
  amount: number;
}

export interface InvoiceItem {
  feeItemId: string;
  name: string;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string; // e.g. KWT-2026-0001
  date: string; // YYYY-MM-DD
  santriId: string;
  santriName: string; // Snapshot at print-time
  santriNis?: string; // Snapshot
  santriKelas: string; // Snapshot
  santriKamar: string; // Snapshot
  months: string[]; // List of months paid (e.g. ["Juli 2026", "Agustus 2026"])
  items: InvoiceItem[];
  subtotal: number;
  discount: number; // Potongan
  total: number;
  cashPaid: number; // Tunai
  cashChange: number; // Kembali
  terbilang: string; // Textual amount
  notes: string;
  receiverName: string; // Bendahara penerima
  createdAt: string;
}

export interface PesantrenSettings {
  pesantrenName: string;
  subName: string;
  address: string;
  subAddress: string; // e.g., Jatisono, Gajah, Demak
  phone: string;
  treasurerName: string;
  receiptPaperSize: 'A5' | 'Thermal80mm';
  defaultFees: FeeItem[];
  classes: string[];
  kamars: string[];
  lastInvoiceNumberCounter: number;
}
