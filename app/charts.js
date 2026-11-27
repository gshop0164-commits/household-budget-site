// Grafik SVG murni untuk Dompet Keluarga (tanpa library).
// Donat untuk pembagian pengeluaran per kategori dan batang untuk
// tren bulanan. Semua digambar dari angka yang dihitung situs sendiri.

import { rupiahShort } from './format.js';

// Donat: slices = [{label, value, color}], ukuran kotak 220x220.
export function donutChart(slices, total) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = 82;
  const inner = 56;
  const shown = slices.filter((s) => s.value > 0);
  if (shown.length === 0) {
    return `<svg viewBox="0 0 ${size} ${size}" class="chart-svg" role="img" aria-label="Belum ada pengeluaran">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="26"/>
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">Rp 0</text>
      <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">belum ada data</text>
    </svg>`;
  }
  let acc = 0;
  const paths = shown.map((s) => {
    const frac = s.value / total;
    const a0 = acc * Math.PI * 2 - Math.PI / 2;
    acc += frac;
    const a1 = acc * Math.PI * 2 - Math.PI / 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    return `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${s.color}"><title>${s.label}: ${rupiahShort(s.value)}</title></path>`;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" class="chart-svg" role="img" aria-label="Pembagian pengeluaran per kategori">
    ${paths}
    <text x="${cx}" y="${cy - 2}" text-anchor="middle" class="donut-total">${rupiahShort(total)}</text>
    <text x="${cx}" y="${cy + 20}" text-anchor="middle" class="donut-label">total belanja</text>
  </svg>`;
}

// Batang ganda: pemasukan vs pengeluaran per bulan.
// months = [{label, income, expense}] (urut kronologis).
export function trendChart(months) {
  const W = 640;
  const H = 260;
  const padL = 8;
  const padB = 26;
  const padT = 30;
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const plotH = H - padT - padB;
  const slot = (W - padL * 2) / months.length;
  const barW = Math.min(26, (slot - 18) / 2);
  const y = (v) => padT + plotH - (v / max) * plotH;
  let bars = '';
  let labels = '';
  months.forEach((m, i) => {
    const x = padL + i * slot + slot / 2;
    const hi = y(m.income);
    const he = y(m.expense);
    bars += `<rect x="${(x - barW - 2).toFixed(1)}" y="${hi.toFixed(1)}" width="${barW}" height="${(padT + plotH - hi).toFixed(1)}" rx="3" fill="#0f766e"><title>${m.label} pemasukan ${rupiahShort(m.income)}</title></rect>`;
    bars += `<rect x="${(x + 2).toFixed(1)}" y="${he.toFixed(1)}" width="${barW}" height="${(padT + plotH - he).toFixed(1)}" rx="3" fill="#ea580c"><title>${m.label} pengeluaran ${rupiahShort(m.expense)}</title></rect>`;
    labels += `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" class="bar-label">${m.label}</text>`;
  });
  const topLabel = `<text x="${padL}" y="16" class="bar-max">maks ${rupiahShort(max)}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart-svg trend" role="img" aria-label="Tren pemasukan dan pengeluaran 6 bulan">
    <line x1="${padL}" y1="${(padT + plotH).toFixed(1)}" x2="${W - padL}" y2="${(padT + plotH).toFixed(1)}" stroke="#cbd5e1" stroke-width="1"/>
    ${topLabel}${bars}${labels}
  </svg>`;
}

// Batang horizontal sederhana untuk perbandingan kategori di Laporan.
export function hbarChart(rows, maxValue) {
  const max = Math.max(1, maxValue);
  return rows.map((row) => {
    const w = Math.max(2, Math.round((row.value / max) * 100));
    return `<div class="hbar-row">
      <span class="hbar-name">${row.label}</span>
      <div class="hbar-track"><div class="hbar-fill" style="width:${w}%;background:${row.color}"></div></div>
      <span class="hbar-value">${rupiahShort(row.value)}</span>
    </div>`;
  }).join('');
}
