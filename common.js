import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, set, update, remove, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { firebaseConfig, songs, appTitle } from "./config.js?v=3";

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
  steps.push({ phase: "results", song: 1, label: "Výsledky: vítězné skladby" });
  steps.push({ phase: "results", song: 2, label: "Výsledky: očekávání vs. realita" });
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
export function analyze(responses) {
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
  return { start, perSong, calmedShare: counted ? calmed / counted : null, calmed, counted, calmest, energizer, surprise, people: people.length };
}

export function notConfiguredHtml() {
  return `<div class="card warn"><h2>Chybí napojení na Firebase</h2>
  <p>Otevřete soubor <code>config.js</code> a vložte do něj config z Firebase konzole. Návod je v <code>README.md</code>.</p></div>`;
}
