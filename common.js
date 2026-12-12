import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, set, update, remove, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { firebaseConfig, songs, appTitle } from "./config.js";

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
  steps.push({ phase: "results", label: "Výsledky" });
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

export function notConfiguredHtml() {
  return `<div class="card warn"><h2>Chybí napojení na Firebase</h2>
  <p>Otevřete soubor <code>config.js</code> a vložte do něj config z Firebase konzole. Návod je v <code>README.md</code>.</p></div>`;
}
