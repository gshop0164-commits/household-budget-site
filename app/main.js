// Dompet Keluarga — titik masuk situs.
// Router hash (#/, #/transaksi, #/anggaran, #/laporan), status aplikasi
// (bulan yang dilihat, filter, transaksi yang diedit), dan semua aksi
// pengguna: tambah/ubah/hapus transaksi, simpan batas anggaran,
// ganti bulan, reset data contoh. Data tersimpan di localStorage.

import { CATEGORIES, loadState, saveState, resetState, newId, monthsOf } from './data.js';
import { currentMonth, shiftMonth, escapeHtml } from './format.js';
import { viewDashboard, viewTransactions, viewBudgets, viewReport } from './views.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('[data-nav]')];

let state = loadState();
let month = currentMonth();
if (!monthsOf(state).includes(month)) month = monthsOf(state)[0];
let editingId = null;
let formKind = 'expense';
let filter = { q: '', kind: 'all', category: 'all' };
let toastTimer = null;

function route() {
  const hash = location.hash || '#/';
  const [path, query] = hash.slice(2).split('?');
  return { path: path || '', params: new URLSearchParams(query || '') };
}

function render() {
  const { path, params } = route();
  let html = '';
  let title = 'Dompet Keluarga';
  if (path === 'transaksi') {
    if (params.get('action') === 'tambah') editingId = null;
    html = viewTransactions(state, { month, filter, editing: editingId, formKind });
    title = 'Transaksi — Dompet Keluarga';
  } else if (path === 'anggaran') {
    html = viewBudgets(state, { month });
    title = 'Anggaran — Dompet Keluarga';
  } else if (path === 'laporan') {
    html = viewReport(state, { month });
    title = 'Laporan — Dompet Keluarga';
  } else {
    html = viewDashboard(state, { month });
  }
  document.title = title;
  app.innerHTML = html;
  navLinks.forEach((a) => {
    const active = (path === '' && a.dataset.nav === '') || a.dataset.nav === path;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const kindSelect = document.getElementById('tx-kind');
  const catSelect = document.getElementById('tx-category');
  if (kindSelect && catSelect) syncCategoryOptions(kindSelect, catSelect, editingId);
  window.scrollTo(0, 0);
}

function syncCategoryOptions(kindSelect, catSelect, editing) {
  const kind = kindSelect.value;
  const prev = catSelect.value;
  const allowed = Object.keys(CATEGORIES).filter((k) => CATEGORIES[k].kind === kind);
  [...catSelect.options].forEach((opt) => {
    opt.hidden = !allowed.includes(opt.value);
  });
  if (!allowed.includes(prev)) {
    catSelect.value = allowed[0];
  } else if (editing) {
    const tx = state.transactions.find((t) => t.id === editing);
    if (tx) catSelect.value = tx.category;
  }
}

function toast(message) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

function persist() {
  if (!saveState(state)) toast('Gagal menyimpan — penyimpanan browser penuh.');
}

// ---- Aksi (delegasi klik) ----

document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'goto-month') {
    const target = btn.dataset.month;
    if (target && monthsOf(state).includes(target)) {
      month = target;
      render();
    }
  }

  if (action === 'edit-tx') {
    editingId = btn.dataset.id;
    const tx = state.transactions.find((t) => t.id === editingId);
    if (tx) {
      month = tx.date.slice(0, 7);
      formKind = tx.kind;
      if (route().path !== 'transaksi') location.hash = '#/transaksi';
      else render();
      setTimeout(() => document.getElementById('form-transaksi')?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  }

  if (action === 'delete-tx') {
    const tx = state.transactions.find((t) => t.id === btn.dataset.id);
    if (tx && confirm(`Hapus transaksi "${tx.note}"?`)) {
      state.transactions = state.transactions.filter((t) => t.id !== tx.id);
      persist();
      render();
      toast('Transaksi dihapus.');
    }
  }

  if (action === 'cancel-edit') {
    editingId = null;
    render();
  }

  if (action === 'reset-data') {
    if (confirm('Kembalikan semua data ke contoh awal? Perubahanmu akan hilang.')) {
      state = resetState();
      month = monthsOf(state)[0];
      editingId = null;
      render();
      toast('Data contoh dikembalikan.');
    }
  }

  if (action === 'save-budget') {
    const cat = btn.dataset.category;
    const input = document.querySelector(`[data-budget-input="${cat}"]`);
    const value = Math.max(0, Math.round(Number(input?.value) || 0));
    state.budgets[cat] = value;
    persist();
    render();
    toast(`Batas ${CATEGORIES[cat].label} diubah menjadi ${value.toLocaleString('id-ID')}.`);
  }
});

// ---- Form transaksi ----

document.addEventListener('submit', (event) => {
  if (event.target.id !== 'tx-form') return;
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const amount = Math.round(Number(data.get('amount')) || 0);
  const note = String(data.get('note') || '').trim();
  const date = String(data.get('date') || '');
  const kind = data.get('kind') === 'income' ? 'income' : 'expense';
  const category = String(data.get('category') || '');
  if (!date || !note || amount <= 0 || !CATEGORIES[category] || CATEGORIES[category].kind !== kind) {
    toast('Periksa lagi isianmu: tanggal, jumlah, dan kategori harus sesuai.');
    return;
  }
  const editing = form.dataset.editing;
  if (editing) {
    const tx = state.transactions.find((t) => t.id === editing);
    if (tx) Object.assign(tx, { date, kind, category, note, amount });
    editingId = null;
    toast('Transaksi diperbarui.');
  } else {
    state.transactions.push({ id: newId(state), date, kind, category, note, amount });
    toast('Transaksi ditambahkan.');
  }
  month = date.slice(0, 7);
  persist();
  render();
});

document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'tx-kind') {
    formKind = el.value;
    const catSelect = document.getElementById('tx-category');
    if (catSelect) syncCategoryOptions(el, catSelect, null);
  }
  if (el.id === 'filter-kind') {
    filter.kind = el.value;
    render();
  }
  if (el.id === 'filter-category') {
    filter.category = el.value;
    render();
  }
});

document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'filter-q') {
    filter.q = el.value;
    // Render ulang tanpa kehilangan fokus: perbarui daftar saja.
    const { path } = route();
    if (path === 'transaksi') {
      const keepFocus = document.activeElement === el;
      const pos = el.selectionStart;
      render();
      if (keepFocus) {
        const next = document.getElementById('filter-q');
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    }
  }
});

window.addEventListener('hashchange', () => {
  editingId = null;
  render();
});

render();
export { state };
