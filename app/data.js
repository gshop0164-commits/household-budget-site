// Data Dompet Keluarga: kategori, batas anggaran bulanan, data contoh
// rumah tangga Indonesia, dan penyimpanan di localStorage.
//
// Data contoh dibuat deterministik dari pola bulanan (bukan acak bebas)
// supaya setiap bulan Juni–November 2026 punya transaksi yang bisa
// dibuka, difilter, dan dihitung ulang oleh situs.

export const STORE_KEY = 'dompet-keluarga-v1';

export const CATEGORIES = {
  // Pemasukan
  gaji: { label: 'Gaji', kind: 'income', color: '#0f766e', icon: '💼' },
  usaha: { label: 'Usaha Sampingan', kind: 'income', color: '#059669', icon: '🧁' },
  pemasukan_lain: { label: 'Pemasukan Lain', kind: 'income', color: '#65a30d', icon: '🎁' },
  // Pengeluaran
  belanja: { label: 'Belanja Harian', kind: 'expense', color: '#16a34a', icon: '🛒' },
  makan: { label: 'Makan di Luar', kind: 'expense', color: '#ea580c', icon: '🍜' },
  transport: { label: 'Transportasi', kind: 'expense', color: '#0284c7', icon: '🛵' },
  tagihan: { label: 'Tagihan & Utilitas', kind: 'expense', color: '#7c3aed', icon: '💡' },
  pendidikan: { label: 'Pendidikan', kind: 'expense', color: '#2563eb', icon: '🎒' },
  kesehatan: { label: 'Kesehatan', kind: 'expense', color: '#db2777', icon: '🩺' },
  hiburan: { label: 'Hiburan', kind: 'expense', color: '#d97706', icon: '🎬' },
  cicilan: { label: 'Cicilan & KPR', kind: 'expense', color: '#475569', icon: '🏠' },
  pakaian: { label: 'Pakaian', kind: 'expense', color: '#0891b2', icon: '👕' },
  lain: { label: 'Lainnya', kind: 'expense', color: '#94a3b8', icon: '📦' },
};

export const EXPENSE_CATEGORIES = Object.keys(CATEGORIES).filter(
  (k) => CATEGORIES[k].kind === 'expense',
);
export const INCOME_CATEGORIES = Object.keys(CATEGORIES).filter(
  (k) => CATEGORIES[k].kind === 'income',
);

// Batas anggaran bulanan per kategori pengeluaran (Rupiah).
export const DEFAULT_BUDGETS = {
  belanja: 3500000,
  makan: 1200000,
  transport: 1500000,
  tagihan: 2000000,
  pendidikan: 2500000,
  kesehatan: 800000,
  hiburan: 1000000,
  cicilan: 3000000,
  pakaian: 500000,
  lain: 500000,
};

export const HOUSEHOLD = {
  name: 'Keluarga Santoso',
  members: 'Budi & Sari + 2 anak',
  city: 'Jakarta Selatan',
};

// Pola bulanan: setiap baris [hari, kategori, keterangan, jumlah dasar].
// Jumlah tiap bulan digeser sedikit oleh "gelombang" deterministik supaya
// tren 6 bulan terlihat hidup tapi tetap bisa dihitung ulang.
const MONTHLY_PATTERN = [
  [1, 'gaji', 'Gaji Budi Santoso (PT Nusantara Jaya)', 12500000, 'income'],
  [1, 'gaji', 'Gaji Sari Wijaya (RS Sehat Abadi)', 8000000, 'income'],
  [2, 'cicilan', 'Cicilan KPR Bank Mandiri', 2850000, 'expense'],
  [3, 'tagihan', 'Token listrik PLN 2200 VA', 485000, 'expense'],
  [3, 'tagihan', 'Air PDAM + iuran RT/RW', 210000, 'expense'],
  [4, 'pendidikan', 'SPP Anisa (kelas 5 SD)', 1250000, 'expense'],
  [4, 'pendidikan', 'SPP Dimas (kelas 2 SMP)', 950000, 'expense'],
  [5, 'tagihan', 'Internet IndiHome 50 Mbps', 385000, 'expense'],
  [5, 'tagihan', 'BPJS Kesehatan keluarga', 280000, 'expense'],
  [6, 'belanja', 'Belanja mingguan Pasar Minggu', 620000, 'expense'],
  [7, 'transport', 'Bensin Pertalite motor + mobil', 350000, 'expense'],
  [8, 'makan', 'Makan malam keluarga di Warteg Bahari', 185000, 'expense'],
  [9, 'kesehatan', 'Vitamin & obat apotek Kimia Farma', 165000, 'expense'],
  [10, 'usaha', 'Jualan kue online (order minggu 1)', 640000, 'income'],
  [11, 'hiburan', 'Langganan Netflix + Spotify keluarga', 218000, 'expense'],
  [12, 'belanja', 'Belanja bulanan Super Indo', 890000, 'expense'],
  [13, 'transport', 'Gojek & Grab ke kantor (minggu 2)', 240000, 'expense'],
  [14, 'pendidikan', 'Les matematika Anisa', 400000, 'expense'],
  [15, 'makan', 'Nasi Padang Sederhana (makan siang)', 145000, 'expense'],
  [16, 'belanja', 'Belanja mingguan Pasar Minggu', 580000, 'expense'],
  [17, 'kesehatan', 'Periksa gigi Dimas di klinik', 250000, 'expense'],
  [18, 'transport', 'Tol + parkir kantor', 310000, 'expense'],
  [19, 'hiburan', 'Nonton bioskop keluarga (CGV)', 320000, 'expense'],
  [20, 'usaha', 'Jualan kue online (order minggu 3)', 580000, 'income'],
  [21, 'belanja', 'Sayur & buah pasar pagi', 310000, 'expense'],
  [22, 'tagihan', 'Pulsa & paket data keluarga', 240000, 'expense'],
  [23, 'makan', 'Bakso & es teh di warung dekat rumah', 95000, 'expense'],
  [24, 'pakaian', 'Seragam sekolah Anisa (baru)', 275000, 'expense'],
  [25, 'transport', 'Servis motor Honda Beat', 185000, 'expense'],
  [26, 'belanja', 'Belanja mingguan Pasar Minggu', 640000, 'expense'],
  [27, 'lain', 'Hadiah ulang tahun tetangga', 150000, 'expense'],
  [28, 'hiburan', 'Buku & mainan edukasi anak', 210000, 'expense'],
];

const EXTRA_BY_MONTH = {
  '2026-06': [[15, 'kesehatan', 'Vaksin flu keluarga di puskesmas', 180000, 'expense']],
  '2026-07': [[12, 'pendidikan', 'Buku paket semester baru', 520000, 'expense']],
  '2026-08': [[17, 'pemasukan_lain', 'THR tambahan proyek Budi', 1500000, 'income']],
  '2026-09': [[9, 'lain', 'Perbaikan keran dapur bocor', 320000, 'expense']],
  '2026-10': [[20, 'hiburan', 'Liburan singkat ke Puncak', 1450000, 'expense']],
  '2026-11': [
    [7, 'pemasukan_lain', 'Bonus kinerja triwulan Budi', 2000000, 'income'],
    [24, 'belanja', 'Stok sembako akhir bulan', 410000, 'expense'],
  ],
};

const SAMPLE_MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

// Gelombang kecil deterministik per bulan: -4%..+4%.
function monthWave(yearMonth) {
  const seed = Number(yearMonth.replace('-', ''));
  const s = Math.sin(seed * 12.9898) * 43758.5453;
  const frac = s - Math.floor(s);
  return 1 + (frac - 0.5) * 0.08;
}

function buildSampleTransactions() {
  const list = [];
  let n = 0;
  for (const ym of SAMPLE_MONTHS) {
    const wave = monthWave(ym);
    const rows = [...MONTHLY_PATTERN, ...(EXTRA_BY_MONTH[ym] || [])];
    for (const [day, cat, note, base, kind] of rows) {
      n += 1;
      const amount = Math.round((base * wave) / 1000) * 1000;
      list.push({
        id: 'contoh-' + ym + '-' + String(n).padStart(3, '0'),
        date: ym + '-' + String(day).padStart(2, '0'),
        kind,
        category: cat,
        note,
        amount,
      });
    }
  }
  return list.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function sampleState() {
  return {
    version: 1,
    budgets: { ...DEFAULT_BUDGETS },
    transactions: buildSampleTransactions(),
    seededAt: '2026-11-27',
  };
}

// ---- Store: baca/tulis localStorage, fallback ke data contoh ----

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return sampleState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return sampleState();
    return {
      version: 1,
      budgets: { ...DEFAULT_BUDGETS, ...(parsed.budgets || {}) },
      transactions: parsed.transactions,
      seededAt: parsed.seededAt || '2026-11-27',
    };
  } catch {
    return sampleState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function resetState() {
  const fresh = sampleState();
  saveState(fresh);
  return fresh;
}

// ---- Agregasi: dipakai semua halaman ----

export function monthsOf(state) {
  const set = new Set(state.transactions.map((t) => t.date.slice(0, 7)));
  return [...set].sort().reverse();
}

export function monthSummary(state, yearMonth) {
  const rows = state.transactions.filter((t) => t.date.startsWith(yearMonth));
  let income = 0;
  let expense = 0;
  const byCategory = {};
  for (const t of rows) {
    if (t.kind === 'income') income += t.amount;
    else expense += t.amount;
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  }
  return { income, expense, balance: income - expense, byCategory, count: rows.length };
}

export function budgetStatus(state, yearMonth) {
  const summary = monthSummary(state, yearMonth);
  return EXPENSE_CATEGORIES.map((cat) => {
    const limit = state.budgets[cat] || 0;
    const spent = summary.byCategory[cat] || 0;
    const ratio = limit > 0 ? spent / limit : 0;
    const status = ratio >= 1 ? 'over' : ratio >= 0.8 ? 'warn' : 'ok';
    return { category: cat, limit, spent, left: limit - spent, ratio, status };
  });
}

export function newId(state) {
  return 'tx-' + Date.now().toString(36) + '-' + state.transactions.length;
}
