// Format angka dan tanggal untuk Dompet Keluarga.
// Semua angka uang ditampilkan dalam Rupiah (Rp) dengan pemisah ribuan
// gaya Indonesia, tanpa desimal karena transaksi rumah tangga dibulatkan.

export function rupiah(n) {
  const v = Math.round(Number(n) || 0);
  const sign = v < 0 ? '-' : '';
  const digits = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return sign + 'Rp ' + digits;
}

export function rupiahShort(n) {
  const v = Number(n) || 0;
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return sign + 'Rp ' + trimNum(abs / 1_000_000_000) + ' M';
  if (abs >= 1_000_000) return sign + 'Rp ' + trimNum(abs / 1_000_000) + ' jt';
  if (abs >= 1_000) return sign + 'Rp ' + trimNum(abs / 1_000) + ' rb';
  return rupiah(v);
}

function trimNum(x) {
  return String(Math.round(x * 10) / 10).replace('.', ',');
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function monthName(yearMonth) {
  const [y, m] = yearMonth.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + y;
}

export function monthShort(yearMonth) {
  const [y, m] = yearMonth.split('-').map(Number);
  return MONTH_SHORT[m - 1] + ' ' + String(y).slice(2);
}

// "2026-11-05" -> "5 Nov 2026"
export function dateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return d + ' ' + MONTH_SHORT[m - 1] + ' ' + y;
}

// "2026-11" -> "2026-10" (geser satu bulan)
export function shiftMonth(yearMonth, delta) {
  const [y, m] = yearMonth.split('-').map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return date.getFullYear() + '-' + mm;
}

export function todayIso() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + mm + '-' + dd;
}

export function currentMonth() {
  return todayIso().slice(0, 7);
}

export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
