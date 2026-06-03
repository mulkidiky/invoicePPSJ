/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Santri, Invoice, PesantrenSettings } from '../types';

export const INDONESIAN_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export const ACADEMIC_MONTHS = [
  'Juli 2025', 'Agustus 2025', 'September 2025', 'Oktober 2025', 'November 2025', 'Desember 2025',
  'Januari 2026', 'Februari 2026', 'Maret 2026', 'April 2026', 'Mei 2026', 'Juni 2026',
  'Juli 2026', 'Agustus 2026', 'September 2026', 'Oktober 2026', 'November 2026', 'Desember 2026'
];

export const DEFAULT_SETTINGS: PesantrenSettings = {
  pesantrenName: "PONDOK PESANTREN SALAFIYAH SYAFI'IYAH",
  subName: "",
  address: "Jl. KH. Syafi'i No. 04, Jatisono, Kec. Gajah,",
  subAddress: "Jatisono, Demak, Jawa Tengah 59581",
  phone: "0813-2641-7788",
  treasurerName: "Ust. M. Syaroni, S.Pd.I",
  receiptPaperSize: 'A5',
  classes: [
    "Kelas 7",
    "Kelas 8",
    "Kelas 9"
  ],
  kamars: [
    "Kamar 1",
    "Kamar 2",
    "Kamar 3",
    "Kamar 4"
  ],
  defaultFees: [
    { id: 'fee_pondok', name: 'Syahriyah Pondok & Makan', amount: 250000 },
    { id: 'fee_madrasah', name: 'Syahriyah Madrasah Diniyyah', amount: 45000 },
    { id: 'fee_listrik', name: 'Biaya Listrik, Kebersihan & Air', amount: 20000 },
    { id: 'fee_osis', name: 'Kas Organisasi & OSIS', amount: 5000 },
    { id: 'fee_pembangunan', name: 'Infaq Sarana & Pembangunan Gdg', amount: 15000 }
  ],
  lastInvoiceNumberCounter: 5
};

export const DEFAULT_SANTRI: Santri[] = [
  {
    id: 's_01',
    nis: '2023.01.0045',
    nama: 'Ahmad Khoirul Anam',
    kelas: 'Kelas 8',
    kamar: "Kamar 1",
    alamat: 'Mijen, Demak',
    statusActive: true,
    createdAt: '2026-03-01T08:00:00Z'
  },
  {
    id: 's_02',
    nis: '2024.02.0123',
    nama: 'Muhammad Rizqi Mubarok',
    kelas: 'Kelas 7',
    kamar: "Kamar 3",
    alamat: 'Undaan, Kudus',
    statusActive: true,
    createdAt: '2026-03-02T08:00:00Z'
  },
  {
    id: 's_03',
    nis: '2023.01.0068',
    nama: 'Lailatul Barokah',
    kelas: "Kelas 7",
    kamar: 'Kamar 1',
    alamat: 'Gajah, Demak',
    statusActive: true,
    createdAt: '2026-03-03T08:00:00Z'
  },
  {
    id: 's_04',
    nis: '2025.03.0210',
    nama: 'Dewi Safitri',
    kelas: 'Kelas 9',
    kamar: 'Kamar 3',
    alamat: 'Godong, Grobogan',
    statusActive: true,
    createdAt: '2026-03-04T08:00:00Z'
  },
  {
    id: 's_05',
    nis: '2024.02.0102',
    nama: 'Muhamad Syarifuddin',
    kelas: 'Kelas 7',
    kamar: "Kamar 2",
    alamat: 'Karanganyar, Demak',
    statusActive: true,
    createdAt: '2026-03-05T08:00:00Z'
  }
];

export const DEFAULT_INVOICES: Invoice[] = [
  {
    id: 'inv_01',
    invoiceNumber: 'KWT-2026-0001',
    date: '2026-04-12',
    santriId: 's_01',
    santriName: 'Ahmad Khoirul Anam',
    santriNis: '2023.01.0045',
    santriKelas: 'Kelas 8',
    santriKamar: "Kamar 1",
    months: ['Maret 2026'],
    items: [
      { feeItemId: 'fee_pondok', name: 'Syahriyah Pondok & Makan', amount: 250000 },
      { feeItemId: 'fee_madrasah', name: 'Syahriyah Madrasah Diniyyah', amount: 45000 },
      { feeItemId: 'fee_listrik', name: 'Biaya Listrik, Kebersihan & Air', amount: 20000 },
      { feeItemId: 'fee_osis', name: 'Kas Organisasi & OSIS', amount: 5000 }
    ],
    subtotal: 320000,
    discount: 0,
    total: 320000,
    cashPaid: 350000,
    cashChange: 30000,
    terbilang: 'Tiga Ratus Dua Puluh Ribu Rupiah',
    notes: 'Lunas Syahriyah Maret',
    receiverName: 'Ust. M. Syaroni, S.Pd.I',
    createdAt: '2026-04-12T10:15:00Z'
  },
  {
    id: 'inv_02',
    invoiceNumber: 'KWT-2026-0002',
    date: '2026-05-02',
    santriId: 's_03',
    santriName: 'Lailatul Barokah',
    santriNis: '2023.01.0068',
    santriKelas: 'Kelas 7',
    santriKamar: 'Kamar 1',
    months: ['April 2026', 'Mei 26'],
    items: [
      { feeItemId: 'fee_pondok', name: 'Syahriyah Pondok & Makan', amount: 500000 },
      { feeItemId: 'fee_madrasah', name: 'Syahriyah Madrasah Diniyyah', amount: 90000 },
      { feeItemId: 'fee_listrik', name: 'Biaya Listrik, Kebersihan & Air', amount: 40000 },
      { feeItemId: 'fee_osis', name: 'Kas Organisasi & OSIS', amount: 10000 },
      { feeItemId: 'fee_pembangunan', name: 'Infaq Sarana & Pembangunan Gdg', amount: 30000 }
    ],
    subtotal: 670000,
    discount: 10000,
    total: 660000,
    cashPaid: 660000,
    cashChange: 0,
    terbilang: 'Enam Ratus Enam Puluh Ribu Rupiah',
    notes: 'Pembayaran Syahriyah 2 Bulan (Potongan Rp 10.000)',
    receiverName: 'Ust. M. Syaroni, S.Pd.I',
    createdAt: '2026-05-02T13:40:00Z'
  },
  {
    id: 'inv_03',
    invoiceNumber: 'KWT-2026-0003',
    date: '2026-05-15',
    santriId: 's_02',
    santriName: 'Muhammad Rizqi Mubarok',
    santriNis: '2024.02.0123',
    santriKelas: 'Kelas 7',
    santriKamar: "Kamar 3",
    months: ['April 2026'],
    items: [
      { feeItemId: 'fee_pondok', name: 'Syahriyah Pondok & Makan', amount: 250000 },
      { feeItemId: 'fee_madrasah', name: 'Syahriyah Madrasah Diniyyah', amount: 45000 },
      { feeItemId: 'fee_listrik', name: 'Biaya Listrik, Kebersihan & Air', amount: 20000 }
    ],
    subtotal: 315000,
    discount: 0,
    total: 315000,
    cashPaid: 320000,
    cashChange: 5000,
    terbilang: 'Tiga Ratus Lima Belas Ribu Rupiah',
    notes: 'Syahriyah April',
    receiverName: 'Ust. M. Syaroni, S.Pd.I',
    createdAt: '2026-05-15T09:20:00Z'
  },
  {
    id: 'inv_04',
    invoiceNumber: 'KWT-2026-0004',
    date: '2026-05-28',
    santriId: 's_04',
    santriName: 'Dewi Safitri',
    santriNis: '2025.03.0210',
    santriKelas: 'Kelas 9',
    santriKamar: 'Kamar 3',
    months: ['Mei 2026'],
    items: [
      { feeItemId: 'fee_pondok', name: 'Syahriyah Pondok & Makan', amount: 250000 },
      { feeItemId: 'fee_madrasah', name: 'Syahriyah Madrasah Diniyyah', amount: 45000 },
      { feeItemId: 'fee_listrik', name: 'Biaya Listrik, Kebersihan & Air', amount: 20000 },
      { feeItemId: 'fee_osis', name: 'Kas Organisasi & OSIS', amount: 5000 }
    ],
    subtotal: 320000,
    discount: 0,
    total: 320000,
    cashPaid: 320000,
    cashChange: 0,
    terbilang: 'Tiga Ratus Dua Puluh Ribu Rupiah',
    notes: 'Lunas Syahriyah Mei',
    receiverName: 'Ust. M. Syaroni, S.Pd.I',
    createdAt: '2026-05-28T16:05:00Z'
  },
  {
    id: 'inv_05',
    invoiceNumber: 'KWT-2026-0005',
    date: '2026-06-02',
    santriId: 's_01',
    santriName: 'Ahmad Khoirul Anam',
    santriNis: '2023.01.0045',
    santriKelas: 'Kelas 8',
    santriKamar: "Kamar 1",
    months: ['April 2026'],
    items: [
      { feeItemId: 'fee_pondok', name: 'Syahriyah Pondok & Makan', amount: 250000 },
      { feeItemId: 'fee_madrasah', name: 'Syahriyah Madrasah Diniyyah', amount: 45000 },
      { feeItemId: 'fee_listrik', name: 'Biaya Listrik, Kebersihan & Air', amount: 20000 },
      { feeItemId: 'fee_osis', name: 'Kas Organisasi & OSIS', amount: 5000 }
    ],
    subtotal: 320000,
    discount: 0,
    total: 320000,
    cashPaid: 320000,
    cashChange: 0,
    terbilang: 'Tiga Ratus Dua Puluh Ribu Rupiah',
    notes: 'Bayar April',
    receiverName: 'Ust. M. Syaroni, S.Pd.I',
    createdAt: '2026-06-02T08:35:00Z'
  }
];

// Helper to convert number to Indonesian words (terbilang)
export function kekata(n: number): string {
  const angka = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];
  let hasil = "";
  
  if (n < 12) {
    hasil = angka[Math.floor(n)];
  } else if (n < 20) {
    hasil = kekata(n - 10) + " Belas";
  } else if (n < 100) {
    hasil = kekata(Math.floor(n / 10)) + " Puluh " + kekata(n % 10);
  } else if (n < 200) {
    hasil = "Seratus " + kekata(n - 100);
  } else if (n < 1000) {
    hasil = kekata(Math.floor(n / 100)) + " Ratus " + kekata(n % 100);
  } else if (n < 2000) {
    hasil = "Seribu " + kekata(n - 1000);
  } else if (n < 1000000) {
    hasil = kekata(Math.floor(n / 1000)) + " Ribu " + kekata(n % 1000);
  } else if (n < 1000000000) {
    hasil = kekata(Math.floor(n / 1000000)) + " Juta " + kekata(n % 1000000);
  } else if (n < 1000000000000) {
    hasil = kekata(Math.floor(n / 1000000000)) + " Milyar " + kekata(n % 1000000000);
  }
  
  return hasil.replace(/\s+/g, ' ').trim();
}

export function formatTerbilang(num: number): string {
  if (num === 0) return "Nol Rupiah";
  return kekata(num) + " Rupiah";
}

// Format Rupiah currency
export function formatRupiah(num: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(num);
}
