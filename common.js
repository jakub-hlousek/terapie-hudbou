import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, set, update, remove, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { firebaseConfig, songs, appTitle } from "./config.js?v=5";

export { ref, onValue, set, update, remove, serverTimestamp, songs, appTitle };

export const configured = !String(firebaseConfig.apiKey).startsWith("VLOZTE");
export const db = configured ? getDatabase(initializeApp(firebaseConfig)) : null;

// Pořadí kroků aktivity
export function buildSteps() {
  const steps = [{ phase: "lobby", label: "Připojení" }, { phase: "start", label: "Jak se cítím na začátku" }];
  songs.forEach((s, i) => {
    steps.push({ phase: "preview", song: i, label: `${i + 1}. Obal a název` });
    steps.push({ phase: "listen", song: i, label: `${i + 1}. Poslech` });
    steps.push({ phase: "after", song: i, label: `${i + 1}. Po poslechu` });
  });
  steps.push({ phase: "results", song: 0, label: "Výsledky: proměna třídy" });
  steps.push({ phase: "results", song: 1, label: "Výsledky: každá skladba jinak" });
  steps.push({ phase: "results", song: 2, label: "Závěr: typy posluchačů" });
  return steps;
}

export function stepKey(state) {
  if (!state) return null;
  if (state.phase === "start") return "start";
  if (state.phase === "preview") return `preview_${state.song}`;
  if (state.phase === "after") return `after_${state.song}`;
  return null;
}

export function cleanCode(s) {
  return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

export function splitWords(text) {
  return String(text || "")
    .split(/[,;\n]+/)
    .map(w => w.trim().toLowerCase().replace(/\s+/g, " "))
    .filter(w => w.length > 0 && w.length <= 40);
}

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export const EMOTIONS = ["klid", "radost", "uvolnění", "energie", "naděje", "nostalgie", "zvědavost", "únava", "napětí", "smutek", "neklid", "melancholie"];

// Škály 1–5 se smajlíky
export const SCALES = {
  stress: { label: "Míra stresu", lo: "v pohodě", hi: "hodně", items: ["😌", "🙂", "😐", "😟", "😫"], names: ["v pohodě", "lehce", "středně", "dost", "hodně"] },
  energy: { label: "Míra energie", lo: "vyčerpaný/á", hi: "nabitý/á", items: ["🪫", "🥱", "😐", "🙂", "⚡"], names: ["vyčerpaný/á", "unavený/á", "normál", "svěží", "nabitý/á"] },
  feel: { label: "Jak na tebe obal a název působí?", lo: "stresuje", hi: "uklidňuje", items: ["😣", "😕", "😐", "🙂", "😌"], names: ["stresuje", "spíš znepokojuje", "neutrálně", "spíš uklidňuje", "uklidňuje"] }
};

export const avg = a => { a = a.filter(v => typeof v === "number"); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; };
export const fmt = v => v == null ? "–" : v.toFixed(1).replace(".", ",");

// Analytika nad odpověďmi jedné relace
export function analyze(responses, participants = {}) {
  const people = Object.entries(responses || {});
  const startS = p => p.start?.stress, startE = p => p.start?.energy;
  const perSong = songs.map((song, i) => {
    const after = people.map(([, r]) => r[`after_${i}`]).filter(Boolean);
    const prev = people.map(([, r]) => r[`preview_${i}`]).filter(Boolean);
    const dS = people.map(([, r]) => r[`after_${i}`] && r.start ? r[`after_${i}`].stress - r.start.stress : null).filter(v => v != null);
    const dE = people.map(([, r]) => r[`after_${i}`] && r.start ? r[`after_${i}`].energy - r.start.energy : null).filter(v => v != null);
    const expected = avg(prev.map(x => x.feel));            // 1 stresuje – 5 uklidňuje
    const actual = avg(after.map(x => 6 - x.stress));       // klid po poslechu na stejné škále
    return { i, song, stress: avg(after.map(x => x.stress)), energy: avg(after.map(x => x.energy)),
      dStress: avg(dS), dEnergy: avg(dE), expected, actual, surprise: expected != null && actual != null ? actual - expected : null,
      calmedShare: dS.length ? dS.filter(d => d < 0).length / dS.length : null, n: after.length };
  });
  const start = { stress: avg(people.map(([, r]) => startS(r))), energy: avg(people.map(([, r]) => startE(r))) };
  // kolika lidem klesl stres: začátek vs. poslední vyplněná skladba
  let calmed = 0, counted = 0;
  people.forEach(([, r]) => {
    if (!r.start) return;
    for (let i = songs.length - 1; i >= 0; i--) if (r[`after_${i}`]) { counted++; if (r[`after_${i}`].stress < r.start.stress) calmed++; break; }
  });
  const withD = perSong.filter(s => s.dStress != null);
  const calmest = withD.length ? withD.reduce((a, b) => b.dStress < a.dStress ? b : a) : null;
  const withE = perSong.filter(s => s.dEnergy != null);
  const energizer = withE.length ? withE.reduce((a, b) => b.dEnergy > a.dEnergy ? b : a) : null;
  const withSur = perSong.filter(s => s.surprise != null);
  const surprise = withSur.length ? withSur.reduce((a, b) => Math.abs(b.surprise) > Math.abs(a.surprise) ? b : a) : null;
  // matice člověk × skladba (změna stresu proti začátku), přezdívky smí být vidět
  const persons = people.filter(([, r]) => r.start).map(([pid, r]) => ({ pid, name: (participants[pid]?.name || "").trim() || "anonym", r }))
    .sort((a, b) => a.name.localeCompare(b.name, "cs"));
  perSong.forEach(s => {
    s.ds = persons.map(p => p.r[`after_${s.i}`] ? p.r[`after_${s.i}`].stress - p.r.start.stress : null);
    const v = s.ds.filter(d => d != null);
    s.down = v.filter(d => d < 0).length; s.up = v.filter(d => d > 0).length; s.same = v.filter(d => d === 0).length;
    const m = avg(v); s.sd = v.length > 1 ? Math.sqrt(avg(v.map(d => (d - m) ** 2))) : 0;
  });
  const ranking = perSong.filter(s => s.dStress != null).sort((a, b) => a.dStress - b.dStress || (b.calmedShare ?? 0) - (a.calmedShare ?? 0));
  const polarCand = perSong.filter(s => s.up > 0 && s.down > 0);
  const polar = polarCand.length ? polarCand.reduce((a, b) => (Math.min(b.up, b.down) * 10 + b.sd) > (Math.min(a.up, a.down) * 10 + a.sd) ? b : a) : null;
  // typy posluchačů: skupina skladby, která danému člověku nejvíc snížila stres
  const typeMap = new Map();
  persons.forEach((p, k) => {
    let best = null;
    perSong.forEach(s => { const d = s.ds[k]; if (d != null && d < 0 && (best == null || d < best.d)) best = { d, s }; });
    const g = best ? (best.s.song.group || best.s.song.title) : "Beze změny";
    if (!typeMap.has(g)) typeMap.set(g, { group: g, names: [], songs: new Map() });
    const t = typeMap.get(g); t.names.push(p.name); if (best) t.songs.set(best.s.song.title, (t.songs.get(best.s.song.title) || 0) + 1);
  });
  const types = [...typeMap.values()].map(t => ({ ...t, share: persons.length ? t.names.length / persons.length : 0, top: [...t.songs.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null }))
    .sort((a, b) => (a.group === "Beze změny") - (b.group === "Beze změny") || b.names.length - a.names.length);
  // slova na začátku vs. na konci (poslední vyplněná skladba)
  const startWords = people.map(([, r]) => r.start).filter(Boolean);
  const endWords = people.map(([, r]) => { for (let i = songs.length - 1; i >= 0; i--) if (r[`after_${i}`]) return r[`after_${i}`]; return null; }).filter(Boolean);
  return { start, perSong, calmedShare: counted ? calmed / counted : null, calmed, counted, calmest, energizer, surprise, people: people.length,
    persons: persons.map(p => p.name), ranking, polar, types, startWords, endWords };
}

export function wordFreq(list) {
  const m = new Map();
  list.forEach(a => splitWords(a.words).forEach(w => m.set(w, (m.get(w) || 0) + 1)));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

// CSV pro Excel (středník, BOM)
export function csvFor(data) {
  const resp = data.responses || {};
  const cols = ["id", "prezdivka", "start_stres", "start_energie", "start_slova"];
  songs.forEach((s, i) => cols.push(`s${i + 1}_obal_dojem`, `s${i + 1}_obal_slova`, `s${i + 1}_po_stres`, `s${i + 1}_po_energie`, `s${i + 1}_po_slova`));
  const ids = new Set([...Object.keys(data.participants || {}), ...Object.keys(resp)]);
  const q = v => { v = v == null ? "" : String(v); return /[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
  const lines = [cols.join(";")];
  ids.forEach(id => {
    const r = resp[id] || {}; const st = r.start || {};
    const row = [id, (data.participants?.[id]?.name) || "", st.stress, st.energy, st.words];
    songs.forEach((s, i) => { const p = r[`preview_${i}`] || {}, a = r[`after_${i}`] || {}; row.push(p.feel, p.words, a.stress, a.energy, a.words); });
    lines.push(row.map(q).join(";"));
  });
  lines.push("", "Škály 1–5. Stres: 1 v pohodě – 5 hodně. Energie: 1 vyčerpaný – 5 nabitý. Dojem z obalu: 1 stresuje – 5 uklidňuje.");
  return "\ufeff" + lines.join("\r\n");
}
export function download(name, content, type) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export const CLOSING = {
  title: "Každého uklidňuje něco jiného",
  text: "Na každého působí jiný žánr jinak. Někoho zklidní Bach, jiného bílý šum, a někomu pomůže i tvrdý metal, protože mu dovolí vybít napětí. To ale nic nemění na tom, že hudba může mít pro jednotlivce silný uklidňující efekt. Důležité je najít tu svou.",
  tips: ["Najdi si svou „klidovou“ skladbu a měj ji po ruce", "Stačí 1–2 minuty poslechu se zavřenýma očima", "Použij ji před zkouškou, prezentací nebo náročnou schůzkou"]
};

export const PULSE_COLORS = [
  { n: "Západ slunce", a: "#fbbf24", b: "#f43f5e" },
  { n: "Levandule", a: "#e9d5ff", b: "#8b5cf6" },
  { n: "Oceán", a: "#a5f3fc", b: "#2563eb" },
  { n: "Les", a: "#d9f99d", b: "#16a34a" },
  { n: "Růže", a: "#fbcfe8", b: "#db2777" },
  { n: "Měsíc", a: "#ffffff", b: "#64748b" }
];

export function notConfiguredHtml() {
  return `<div class="card warn"><h2>Chybí napojení na Firebase</h2>
  <p>Otevřete soubor <code>config.js</code> a vložte do něj config z Firebase konzole. Návod je v <code>README.md</code>.</p></div>`;
}
