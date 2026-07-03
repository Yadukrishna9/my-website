import { db, DEFAULT_UNITS } from "./firebase-config.js";
import {
  collection, getDocs, setDoc, doc, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ------------------------------------------------------------
// Ensure the "units" collection has the 11 default units the
// first time the app ever runs. Safe to call on every page load
// — it only writes if the collection is empty.
// ------------------------------------------------------------
export async function ensureUnitsSeeded() {
  const snap = await getDocs(collection(db, "units"));
  if (!snap.empty) return;
  for (let i = 0; i < DEFAULT_UNITS.length; i++) {
    await setDoc(doc(db, "units", `unit${i + 1}`), {
      name: DEFAULT_UNITS[i],
      order: i + 1
    });
  }
}

export async function getUnitsSorted() {
  const q = query(collection(db, "units"), orderBy("order"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export function toast(msg) {
  let el = document.getElementById("__toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "__toast";
    el.className = "toast-fixed";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2600);
}

export function fmtDate(ts) {
  if (!ts) return "-";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function telHref(phone) {
  return `tel:${String(phone).replace(/[^\d+]/g, "")}`;
}

export function waHref(phone) {
  return `https://wa.me/${String(phone).replace(/[^\d]/g, "")}`;
}

export const PULSE_SVG = `
<svg class="pulse-rule" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 17 H140 L155 4 L170 30 L185 8 L198 22 L210 17 H400" />
</svg>`;
