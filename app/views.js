// Halaman-halaman Dompet Keluarga. Setiap view menerima state dan
// konteks (bulan yang dilihat, filter, transaksi yang sedang diedit)
// lalu mengembalikan HTML. Semua aksi ditandai data-action dan
// ditangani main.js, jadi view di sini murni tampilan.

import { CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES, budgetStatus, monthSummary, monthsOf } from './data.js';
import { rupiah, rupiahShort, pct, monthName, monthShort, dateLabel, escapeHtml } from './format.js';
import { donutChart, trendChart, hbarChart } from './charts.js';

function monthNav(yearMonth, available) {
  const idx = available.indexOf(yearMonth);
  const prev = idx > 0 ? available[idx - 1] : null;
  const next = idx >= 0 && idx < available.length - 1 ? available[idx + 1] : null;
  return `<div class="month-nav" role="group" aria-label="Pilih bulan">
    <button type="button" class="btn ghost" data-action="goto-month" data-month="${prev || ''}" ${prev ? '' : 'disabled'} aria-label="Bulan sebelumnya">‹</button>
    <span class="month-current">${monthName(yearMonth)}</span>
    <button type="button" class="btn ghost" data-action="goto-month" data-month="${next || ''}" ${next ? '' : 'disabled'} aria-label="Bulan berikutnya">›</button>
  </div>`;
}

function alertBanner(statuses) {
  const over = statuses.filter((s) => s.status === 'over');
  const warn = statuses.filter((s) => s.status === 'warn');
  if (!over.length && !warn.length) {
    return `<div class="alert ok" role="status">✅ Semua anggaran bulan ini masih dalam batas. Pertahankan!</div>`;
  }
  const bits = [];
  if (over.length) {
    bits.push(`<strong>Melewati batas:</strong> ${over.map((s) => `${CATEGORIES[s.category].label} (${rupiahShort(s.spent)} dari ${rupiahShort(s.limit)})`).join(', ')}.`);
  }
  if (warn.length) {
    bits.push(`<strong>Mendekati batas:</strong> ${warn.map((s) => `${CATEGORIES[s.category].label} ${pct(s.spent, s.limit)}%`).join(', ')}.`);
  }
  return `<div class="alert ${over.length ? 'danger' : 'warn'}" role="alert">⚠️ ${bits.join(' ')}</div>`;
}

function txRow(t) {
  const cat = CATEGORIES[t.category];
  const sign = t.kind === 'income' ? '+' : '−';
  const cls = t.kind === 'income' ? 'in' : 'out';
  return `<li class="tx-row">
    <span class="tx-icon" style="background:${cat.color}22;color:${cat.color}" aria-hidden="true">${cat.icon}</span>
    <span class="tx-main">
      <span class="tx-note">${escapeHtml(t.note)}</span>
      <span class="tx-meta">${dateLabel(t.date)} · ${cat.label}</span>
    </span>
    <span class="tx-amount ${cls}">${sign}${rupiah(t.amount)}</span>
    <span class="tx-actions">
      <button type="button" class="btn mini" data-action="edit-tx" data-id="${t.id}">Ubah</button>
      <button type="button" class="btn mini danger" data-action="delete-tx" data-id="${t.id}">Hapus</button>
    </span>
  </li>`;
}

// ---------------- Beranda ----------------

export function viewDashboard(state, ctx) {
  const ym = ctx.month;
  const summary = monthSummary(state, ym);
  const statuses = budgetStatus(state, ym);
  const savingsRate = summary.income > 0 ? pct(summary.balance, summary.income) : 0;
  const expenseSlices = EXPENSE_CATEGORIES
    .map((cat) => ({ label: CATEGORIES[cat].label, value: summary.byCategory[cat] || 0, color: CATEGORIES[cat].color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const available = monthsOf(state).slice().reverse();
  const trendMonths = monthsOf(state).slice(0, 6).reverse().map((m) => {
    const s = monthSummary(state, m);
    return { label: monthShort(m), income: s.income, expense: s.expense };
  });
  const recent = state.transactions
    .filter((t) => t.date.startsWith(ym))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, 5);
  const legend = expenseSlices.map((s) => `
    <li><span class="dot" style="background:${s.color}"></span>${s.label}
      <strong>${rupiahShort(s.value)}</strong><em>${pct(s.value, summary.expense)}%</em></li>`).join('');

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">Keluarga Santoso · Jakarta Selatan</p>
      <h1>Uang keluarga bulan ini, <span>jelas ujungnya.</span></h1>
      <p class="lede">Pemasukan, belanja, dan batas tiap pos tercatat rapi — jadi kamu tahu sisa uang sebelum gajian berikutnya.</p>
    </div>
    <div class="hero-side">
      ${monthNav(ym, available)}
      <a class="btn primary" href="#/transaksi?action=tambah">+ Tambah Transaksi</a>
    </div>
  </section>

  ${alertBanner(statuses)}

  <section class="cards" aria-label="Ringkasan bulan ini">
    <article class="card stat"><p class="stat-label">Pemasukan</p><p class="stat-value in">${rupiah(summary.income)}</p><p class="stat-sub">${summary.count} transaksi bulan ini</p></article>
    <article class="card stat"><p class="stat-label">Pengeluaran</p><p class="stat-value out">${rupiah(summary.expense)}</p><p class="stat-sub">${pct(summary.expense, summary.income)}% dari pemasukan</p></article>
    <article class="card stat"><p class="stat-label">Sisa Uang</p><p class="stat-value ${summary.balance >= 0 ? 'in' : 'out'}">${rupiah(summary.balance)}</p><p class="stat-sub">${summary.balance >= 0 ? 'bisa ditabung atau disiapkan' : 'pengeluaran melebihi pemasukan!'}</p></article>
    <article class="card stat"><p class="stat-label">Tingkat Tabungan</p><p class="stat-value">${savingsRate}%</p><p class="stat-sub">target sehat: 20% dari pemasukan</p></article>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Ke mana uang pergi?</h2>
      <p class="card-sub">Pengeluaran ${monthName(ym)} per kategori</p>
      <div class="donut-wrap">${donutChart(expenseSlices, summary.expense)}</div>
      <ul class="legend">${legend}</ul>
    </article>
    <article class="card">
      <h2>Tren 6 bulan terakhir</h2>
      <p class="card-sub">Pemasukan <span class="swatch in"></span> vs pengeluaran <span class="swatch out"></span></p>
      ${trendChart(trendMonths)}
      <p class="card-note">Bulan paling hemat: ${bestMonth(state)} — pengeluaran terendah dibanding pemasukan.</p>
    </article>
  </section>

  <section class="card">
    <div class="section-head"><h2>Transaksi terbaru</h2><a class="link" href="#/transaksi">Lihat semua →</a></div>
    <ul class="tx-list">${recent.map(txRow).join('') || '<li class="empty">Belum ada transaksi bulan ini.</li>'}</ul>
  </section>`;
}

function bestMonth(state) {
  const months = monthsOf(state);
  let best = null;
  let bestRatio = Infinity;
  for (const m of months) {
    const s = monthSummary(state, m);
    if (s.income <= 0) continue;
    const ratio = s.expense / s.income;
    if (ratio < bestRatio) { bestRatio = ratio; best = m; }
  }
  return best ? monthName(best) : '—';
}

// ---------------- Transaksi ----------------

export function viewTransactions(state, ctx) {
  const ym = ctx.month;
  const f = ctx.filter;
  const available = monthsOf(state).slice().reverse();
  let rows = state.transactions.filter((t) => t.date.startsWith(ym));
  if (f.kind !== 'all') rows = rows.filter((t) => t.kind === f.kind);
  if (f.category !== 'all') rows = rows.filter((t) => t.category === f.category);
  if (f.q) {
    const q = f.q.toLowerCase();
    rows = rows.filter((t) => t.note.toLowerCase().includes(q) || CATEGORIES[t.category].label.toLowerCase().includes(q));
  }
  rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const totalIn = rows.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const totalOut = rows.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const editing = ctx.editing ? state.transactions.find((t) => t.id === ctx.editing) : null;

  const catOptions = (kind) => (kind === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)
    .map((c) => `<option value="${c}">${CATEGORIES[c].label}</option>`).join('');
  const formCat = editing ? editing.kind : (ctx.formKind || 'expense');
  const formDate = editing ? editing.date : ym + '-27';

  return `
  <section class="page-head">
    <div><h1>Transaksi</h1><p class="lede">Semua pemasukan dan pengeluaran keluarga, bisa dicari, diubah, dan dihapus.</p></div>
    ${monthNav(ym, available)}
  </section>

  <section class="card form-card" id="form-transaksi">
    <h2>${editing ? 'Ubah transaksi' : 'Tambah transaksi baru'}</h2>
    <form id="tx-form" data-editing="${editing ? editing.id : ''}">
      <div class="form-grid">
        <label>Tanggal<input type="date" name="date" value="${formDate}" required></label>
        <label>Jenis
          <select name="kind" id="tx-kind">
            <option value="expense" ${formCat === 'expense' ? 'selected' : ''}>Pengeluaran</option>
            <option value="income" ${formCat === 'income' ? 'selected' : ''}>Pemasukan</option>
          </select>
        </label>
        <label>Kategori
          <select name="category" id="tx-category">
            <optgroup label="Pengeluaran" id="opt-expense">${catOptions('expense')}</optgroup>
            <optgroup label="Pemasukan" id="opt-income">${catOptions('income')}</optgroup>
          </select>
        </label>
        <label>Jumlah (Rp)<input type="number" name="amount" min="1000" step="1000" value="${editing ? editing.amount : ''}" placeholder="mis. 250000" required></label>
        <label class="wide">Keterangan<input type="text" name="note" maxlength="120" value="${editing ? escapeHtml(editing.note) : ''}" placeholder="mis. Belanja mingguan Pasar Minggu" required></label>
      </div>
      <div class="form-actions">
        <button type="submit" class="btn primary">${editing ? 'Simpan Perubahan' : 'Simpan Transaksi'}</button>
        ${editing ? '<button type="button" class="btn ghost" data-action="cancel-edit">Batal</button>' : '<button type="button" class="btn ghost" data-action="reset-data">Kembalikan Data Contoh</button>'}
      </div>
      <p class="form-note">Tersimpan otomatis di perangkat ini (localStorage). Data contoh bisa dikembalikan kapan saja.</p>
    </form>
  </section>

  <section class="card">
    <div class="filters">
      <label class="search">🔍 <input type="search" id="filter-q" placeholder="Cari keterangan atau kategori…" value="${escapeHtml(f.q)}" aria-label="Cari transaksi"></label>
      <select id="filter-kind" aria-label="Filter jenis">
        <option value="all" ${f.kind === 'all' ? 'selected' : ''}>Semua jenis</option>
        <option value="income" ${f.kind === 'income' ? 'selected' : ''}>Pemasukan</option>
        <option value="expense" ${f.kind === 'expense' ? 'selected' : ''}>Pengeluaran</option>
      </select>
      <select id="filter-category" aria-label="Filter kategori">
        <option value="all">Semua kategori</option>
        ${Object.entries(CATEGORIES).map(([k, c]) => `<option value="${k}" ${f.category === k ? 'selected' : ''}>${c.label}</option>`).join('')}
      </select>
    </div>
    <p class="filter-summary">${rows.length} transaksi · pemasukan ${rupiah(totalIn)} · pengeluaran ${rupiah(totalOut)}</p>
    <ul class="tx-list">${rows.map(txRow).join('') || '<li class="empty">Tidak ada transaksi yang cocok dengan filter ini.</li>'}</ul>
  </section>`;
}

// ---------------- Anggaran ----------------

export function viewBudgets(state, ctx) {
  const ym = ctx.month;
  const statuses = budgetStatus(state, ym);
  const totalLimit = statuses.reduce((s, x) => s + x.limit, 0);
  const totalSpent = statuses.reduce((s, x) => s + x.spent, 0);
  const available = monthsOf(state).slice().reverse();
  const cards = statuses.map((s) => {
    const cat = CATEGORIES[s.category];
    const barPct = Math.min(100, Math.round(s.ratio * 100));
    const badge = s.status === 'over'
      ? '<span class="badge danger">⚠ Melewati batas</span>'
      : s.status === 'warn'
        ? '<span class="badge warn">⚠ Mendekati batas</span>'
        : '<span class="badge ok">✓ Aman</span>';
    return `<article class="card budget-card ${s.status}">
      <div class="budget-head">
        <span class="tx-icon" style="background:${cat.color}22;color:${cat.color}">${cat.icon}</span>
        <div><h3>${cat.label}</h3><p class="budget-spent">${rupiah(s.spent)} <span>dari ${rupiah(s.limit)}</span></p></div>
        ${badge}
      </div>
      <div class="progress" role="progressbar" aria-valuenow="${barPct}" aria-valuemin="0" aria-valuemax="100" aria-label="Pemakaian anggaran ${cat.label}">
        <div class="progress-fill ${s.status}" style="width:${barPct}%"></div>
      </div>
      <p class="budget-left">${s.left >= 0 ? `Sisa ${rupiah(s.left)} (${100 - barPct}% lagi)` : `Lebih ${rupiah(-s.left)} dari batas`}</p>
      <div class="budget-edit">
        <label>Batas bulanan (Rp) <input type="number" min="0" step="50000" value="${s.limit}" data-budget-input="${s.category}" aria-label="Batas ${cat.label}"></label>
        <button type="button" class="btn mini" data-action="save-budget" data-category="${s.category}">Simpan Batas</button>
      </div>
    </article>`;
  }).join('');

  return `
  <section class="page-head">
    <div><h1>Anggaran Bulanan</h1><p class="lede">Tetapkan batas tiap pos belanja. Situs memperingatkan saat pemakaian mendekati atau melewati batas.</p></div>
    ${monthNav(ym, available)}
  </section>

  <section class="cards">
    <article class="card stat"><p class="stat-label">Total Anggaran</p><p class="stat-value">${rupiah(totalLimit)}</p><p class="stat-sub">10 pos pengeluaran</p></article>
    <article class="card stat"><p class="stat-label">Terpakai Bulan Ini</p><p class="stat-value out">${rupiah(totalSpent)}</p><p class="stat-sub">${pct(totalSpent, totalLimit)}% dari total anggaran</p></article>
    <article class="card stat"><p class="stat-label">Sisa Anggaran</p><p class="stat-value ${totalLimit - totalSpent >= 0 ? 'in' : 'out'}">${rupiah(totalLimit - totalSpent)}</p><p class="stat-sub">${statuses.filter((s) => s.status === 'over').length} pos melewati batas · ${statuses.filter((s) => s.status === 'warn').length} mendekati batas</p></article>
  </section>

  <section class="budget-grid">${cards}</section>
  <p class="card-note">💡 Aturan praktis: kebutuhan pokok (belanja, tagihan, transport, cicilan) idealnya ≤ 70% pemasukan. Sisa 20% untuk tabungan, 10% untuk hiburan dan lain-lain.</p>`;
}

// ---------------- Laporan ----------------

export function viewReport(state, ctx) {
  const ym = ctx.month;
  const summary = monthSummary(state, ym);
  const months = monthsOf(state).slice(0, 6).reverse();
  const trendMonths = months.map((m) => {
    const s = monthSummary(state, m);
    return { label: monthShort(m), income: s.income, expense: s.expense };
  });
  const statuses = budgetStatus(state, ym);
  const topCats = EXPENSE_CATEGORIES
    .map((cat) => ({ label: CATEGORIES[cat].label, value: summary.byCategory[cat] || 0, color: CATEGORIES[cat].color }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value);
  const biggest = state.transactions
    .filter((t) => t.date.startsWith(ym) && t.kind === 'expense')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  const avgExpense = Math.round(months.reduce((s, m) => s + monthSummary(state, m).expense, 0) / months.length);
  const avgIncome = Math.round(months.reduce((s, m) => s + monthSummary(state, m).income, 0) / months.length);
  const savingsRate = summary.income > 0 ? pct(summary.balance, summary.income) : 0;
  const overCats = statuses.filter((s) => s.status === 'over').map((s) => CATEGORIES[s.category].label);
  const topCat = topCats[0];
  const monthRows = months.map((m) => {
    const s = monthSummary(state, m);
    const rate = s.income > 0 ? pct(s.balance, s.income) : 0;
    return `<tr><td>${monthName(m)}</td><td class="num in">${rupiah(s.income)}</td><td class="num out">${rupiah(s.expense)}</td><td class="num">${rupiah(s.balance)}</td><td class="num">${rate}%</td></tr>`;
  }).join('');

  const insights = [];
  if (topCat) insights.push(`<li><strong>${topCat.label}</strong> adalah pos terbesar bulan ini: ${rupiah(topCat.value)} (${pct(topCat.value, summary.expense)}% dari semua pengeluaran).</li>`);
  insights.push(`<li>Rata-rata pengeluaran 6 bulan terakhir <strong>${rupiah(avgExpense)}</strong> per bulan, melawan rata-rata pemasukan <strong>${rupiah(avgIncome)}</strong>.</li>`);
  insights.push(`<li>Tingkat tabungan bulan ini <strong>${savingsRate}%</strong> — ${savingsRate >= 20 ? 'sudah di atas target sehat 20%. Bagus!' : savingsRate >= 10 ? 'di bawah target sehat 20%. Coba potong pos hiburan atau makan di luar.' : 'rendah. Tinjau pos terbesar dan sisihkan tabungan di awal gajian.'}</li>`);
  if (overCats.length) insights.push(`<li><strong>Perhatian:</strong> ${overCats.join(', ')} melewati batas bulan ini. Naikkan batasnya bila memang kebutuhan, atau rem belanjanya minggu depan.</li>`);
  else insights.push(`<li>Tidak ada pos yang melewati batas bulan ini. Anggaran bekerja dengan baik.</li>`);

  return `
  <section class="page-head">
    <div><h1>Laporan Keuangan</h1><p class="lede">Tren, perbandingan kategori, dan kesimpulan untuk ${monthName(ym)}.</p></div>
    ${monthNav(ym, months.slice().reverse())}
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Tren pemasukan vs pengeluaran</h2>
      <p class="card-sub">6 bulan terakhir · pemasukan <span class="swatch in"></span> vs pengeluaran <span class="swatch out"></span></p>
      ${trendChart(trendMonths)}
    </article>
    <article class="card">
      <h2>Pengeluaran per kategori</h2>
      <p class="card-sub">${monthName(ym)} · total ${rupiah(summary.expense)}</p>
      ${hbarChart(topCats, topCats.length ? topCats[0].value : 1)}
    </article>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Pengeluaran terbesar bulan ini</h2>
      <ul class="tx-list">${biggest.map(txRow).join('')}</ul>
    </article>
    <article class="card">
      <h2>Apa artinya?</h2>
      <ul class="insights">${insights.join('')}</ul>
    </article>
  </section>

  <section class="card">
    <h2>Ringkasan per bulan</h2>
    <table class="report-table">
      <thead><tr><th>Bulan</th><th>Pemasukan</th><th>Pengeluaran</th><th>Sisa</th><th>Tabungan</th></tr></thead>
      <tbody>${monthRows}</tbody>
    </table>
  </section>`;
}
