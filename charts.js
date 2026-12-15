// Grafy jako samostatná SVG (projektor i zpráva, dají se uložit jako PNG)
import { esc, fmt } from "./common.js?v=5";

export const THEMES = {
  dark: { bg: "#140c10", ink: "#fff6f1", mut: "#d6c3bd", grid: "#ffffff1c", empty: "#ffffff12", font: "Outfit, system-ui, sans-serif" },
  light: { bg: "#ffffff", ink: "#1c1917", mut: "#6b625e", grid: "#0000001a", empty: "#0000000c", font: "Outfit, system-ui, sans-serif" }
};
export const CALM = "#10b981", STRESS = "#f43f5e", ENERGY = "#f59e0b";

// barva buňky podle změny stresu (záporná = uklidnění)
export function dColor(d) {
  if (d == null) return null;
  if (d <= -2) return "#10b981";
  if (d === -1) return "#6ee7b7";
  if (d === 0) return "#a8a29e";
  if (d === 1) return "#fda4af";
  return "#f43f5e";
}
const sgn = v => (v > 0 ? "+" : "") + fmt(v);
const cut = (t, n) => t.length > n ? t.slice(0, n - 1) + "…" : t;
const svgOpen = (W, H, th, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${th.font}">${bg ? `<rect width="${W}" height="${H}" fill="${th.bg}"/>` : ""}`;

// Žebříček skladeb + heatmapa (řádek = skladba, sloupec = člověk)
export function rankHeatSvg(A, th, { names = true, bg = false } = {}) {
  const rows = A.ranking, n = A.persons.length;
  if (!rows.length) return "";
  const MAXW = 1200, LBL = 330, BAR = 250, X0 = LBL + 20 + BAR / 2, HX = LBL + BAR + 50;
  const cell = Math.max(8, Math.min(40, Math.floor((MAXW - HX - 10) / Math.max(1, n))));
  const W = Math.max(900, HX + n * cell + 20);
  const showNames = names && n > 0 && cell >= 16;
  const top = showNames ? 110 : 34, RH = 60, H = top + rows.length * RH + 10;
  const maxAbs = Math.max(1, ...rows.map(s => Math.abs(s.dStress)));
  let o = svgOpen(W, H, th, bg);
  o += `<text x="${X0}" y="${top - 12}" fill="${th.mut}" font-size="15" text-anchor="middle">průměrná změna stresu</text>`;
  if (!showNames) o += `<text x="${HX}" y="${top - 12}" fill="${th.mut}" font-size="15">každý čtvereček = jeden z vás</text>`;
  if (showNames) A.persons.forEach((p, k) => {
    const x = HX + k * cell + cell / 2;
    o += `<text transform="translate(${x + 4},${top - 10}) rotate(-55)" fill="${th.mut}" font-size="${Math.min(15, cell - 2)}">${esc(cut(p, 12))}</text>`;
  });
  o += `<line x1="${X0}" x2="${X0}" y1="${top}" y2="${H - 10}" stroke="${th.grid}" stroke-width="2"/>`;
  rows.forEach((s, r) => {
    const y = top + r * RH, cy = y + RH / 2;
    const polar = A.polar && A.polar.i === s.i;
    o += `<text x="10" y="${cy - 3}" fill="${th.mut}" font-size="20" font-weight="700">${r + 1}.</text>`;
    o += `<text x="44" y="${cy - 3}" fill="${th.ink}" font-size="20" font-weight="700">${esc(cut(s.song.title, 26))}</text>`;
    o += `<text x="44" y="${cy + 19}" fill="${polar ? "#fb923c" : th.mut}" font-size="14">${polar ? "⚡ rozdělila třídu" : esc(cut(s.song.artist, 32))}</text>`;
    const len = s.dStress / maxAbs * (BAR / 2 - 30);
    const c = s.dStress < 0 ? CALM : s.dStress > 0 ? STRESS : "#a8a29e";
    o += `<rect x="${Math.min(X0, X0 + len)}" y="${cy - 12}" width="${Math.max(3, Math.abs(len))}" height="24" rx="6" fill="${c}"/>`;
    o += `<text x="${X0 + len + (len < 0 ? -8 : 8)}" y="${cy + 6}" fill="${th.ink}" font-size="17" font-weight="700" text-anchor="${len < 0 ? "end" : "start"}">${sgn(s.dStress)}</text>`;
    s.ds.forEach((d, k) => {
      const col = dColor(d);
      o += `<rect x="${HX + k * cell + 1}" y="${cy - cell / 2 + 1}" width="${cell - 2}" height="${Math.min(cell, RH - 8) - 2}" rx="${Math.min(6, cell / 4)}" fill="${col || th.empty}"><title>${esc(A.persons[k])}: ${d == null ? "bez odpovědi" : sgn(d)}</title></rect>`;
    });
  });
  return o + "</svg>";
}

export const heatLegend = () => `<span><i style="background:${dColor(-2)}"></i>stres výrazně klesl</span><span><i style="background:${dColor(-1)}"></i>klesl</span><span><i style="background:${dColor(0)}"></i>beze změny</span><span><i style="background:${dColor(1)}"></i>stoupl</span><span><i style="background:${dColor(2)}"></i>výrazně stoupl</span>`;

// Průběh stresu a energie
export function lineSvg(points, th, { animate = false, bg = false } = {}) {
  const W = 1000, H = 340, L = 70, B = 46, T = 30, R = 70;
  const x = i => L + (W - L - R) * (points.length === 1 ? .5 : i / (points.length - 1));
  const y = v => T + (H - T - B) * (1 - (v - 1) / 4);
  let g = svgOpen(W, H, th, bg);
  [1, 2, 3, 4, 5].forEach(v => g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${th.grid}"/><text x="${L - 14}" y="${y(v) + 5}" fill="${th.mut}" font-size="15" text-anchor="end">${v}</text>`);
  const series = (k, c) => {
    const pts = points.map((p, i) => p[k] == null ? null : [x(i), y(p[k]), p[k]]).filter(Boolean);
    if (!pts.length) return "";
    const len = 3000;
    return `<polyline fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(p => p[0] + "," + p[1]).join(" ")}"${animate ? ` stroke-dasharray="${len}" stroke-dashoffset="${len}"><animate attributeName="stroke-dashoffset" from="${len}" to="0" dur="1.6s" fill="freeze"/></polyline>` : "/>"}` +
      pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="${c}"/><text x="${p[0]}" y="${p[1] - 16}" fill="${c}" font-size="18" font-weight="700" text-anchor="middle">${fmt(p[2])}</text>`).join("");
  };
  g += series("energy", ENERGY) + series("stress", STRESS);
  g += points.map((p, i) => `<text x="${x(i)}" y="${H - 14}" fill="${th.mut}" font-size="15" text-anchor="middle">${esc(cut(p.label, 16))}</text>`).join("");
  return g + "</svg>";
}

// Typy posluchačů jako vodorovné pruhy
export function typesSvg(A, th, { bg = false } = {}) {
  const t = A.types; if (!t.length) return "";
  const W = 1000, RH = 64, H = t.length * RH + 20, L = 300;
  let o = svgOpen(W, H, th, bg);
  t.forEach((x, r) => {
    const y = 10 + r * RH, w = (W - L - 120) * x.share;
    o += `<text x="0" y="${y + 26}" fill="${th.ink}" font-size="20" font-weight="700">${esc(x.group)}</text>`;
    o += `<text x="0" y="${y + 48}" fill="${th.mut}" font-size="14">${x.top ? "nejčastěji: " + esc(cut(x.top, 30)) : "žádná skladba nesnížila stres"}</text>`;
    o += `<rect x="${L}" y="${y + 14}" width="${Math.max(4, w)}" height="30" rx="8" fill="${x.group === "Beze změny" ? "#a8a29e" : "url(#tg)"}"/>`;
    o += `<text x="${L + Math.max(4, w) + 12}" y="${y + 36}" fill="${th.ink}" font-size="20" font-weight="700">${Math.round(x.share * 100)} % · ${x.names.length}</text>`;
  });
  return o.replace("<rect", `<defs><linearGradient id="tg"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#f43f5e"/></linearGradient></defs><rect`) + "</svg>";
}

// Očekávání (obal) vs. realita (klid po poslechu)
export function expSvg(A, th, { bg = false } = {}) {
  const rows = A.perSong, W = 1000, RH = 58, H = rows.length * RH + 20, L = 300, BW = W - L - 80;
  let o = svgOpen(W, H, th, bg);
  rows.forEach((s, r) => {
    const y = 10 + r * RH, hl = A.surprise && A.surprise.i === s.i;
    o += `<text x="0" y="${y + 24}" fill="${hl ? "#fb923c" : th.ink}" font-size="18" font-weight="700">${esc(cut(s.song.title, 26))}</text>`;
    o += `<text x="0" y="${y + 44}" fill="${th.mut}" font-size="13">${esc(cut(s.song.artist, 34))}</text>`;
    const bar = (v, yy, c) => v == null ? "" : `<rect x="${L}" y="${yy}" width="${BW * v / 5}" height="16" rx="8" fill="${c}"/><text x="${L + BW * v / 5 + 8}" y="${yy + 13}" fill="${th.mut}" font-size="13">${fmt(v)}</text>`;
    o += bar(s.expected, y + 10, "#a8a29e") + bar(s.actual, y + 30, "#fb923c");
  });
  return o + "</svg>";
}

// Srovnání dvou relací: průměrná změna stresu po skladbách
export function compareSvg(A1, A2, l1, l2, th, { bg = false } = {}) {
  const W = 1000, RH = 62, H = A1.perSong.length * RH + 20, L = 300, X0 = L + (W - L) / 2;
  const all = [...A1.perSong, ...A2.perSong].map(s => Math.abs(s.dStress ?? 0));
  const k = ((W - L) / 2 - 70) / Math.max(1, ...all);
  let o = svgOpen(W, H, th, bg) + `<line x1="${X0}" x2="${X0}" y1="4" y2="${H - 4}" stroke="${th.grid}" stroke-width="2"/>`;
  A1.perSong.forEach((s, r) => {
    const y = 10 + r * RH;
    o += `<text x="0" y="${y + 30}" fill="${th.ink}" font-size="18" font-weight="700">${esc(cut(s.song.title, 26))}</text>`;
    [[s.dStress, "#fb923c", 6], [A2.perSong[r].dStress, "#8b5cf6", 30]].forEach(([v, c, dy]) => {
      if (v == null) return;
      const len = v * k;
      o += `<rect x="${Math.min(X0, X0 + len)}" y="${y + dy}" width="${Math.max(3, Math.abs(len))}" height="18" rx="6" fill="${c}"/><text x="${X0 + len + (len < 0 ? -6 : 6)}" y="${y + dy + 14}" fill="${th.mut}" font-size="13" text-anchor="${len < 0 ? "end" : "start"}">${sgn(v)}</text>`;
    });
  });
  return o + "</svg>";
}

// SVG -> PNG (2× rozlišení)
export function svgToPng(svg, scale = 2) {
  return new Promise((res, rej) => {
    const m = svg.match(/width="(\d+)" height="(\d+)"/);
    const w = +m[1], h = +m[2];
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = w * scale; c.height = h * scale;
      const g = c.getContext("2d"); g.scale(scale, scale); g.drawImage(img, 0, 0, w, h);
      c.toBlob(b => b ? res(b) : rej(new Error("png")), "image/png");
    };
    img.onerror = rej;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
}
