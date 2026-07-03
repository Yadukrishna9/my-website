import { db, BLOOD_GROUPS } from "./firebase-config.js";
import { ensureUnitsSeeded, getUnitsSorted, telHref, waHref, toast } from "./common.js";
import {
  collection, query, where, getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { buildCertificatePDF } from "./certificate.js";

let allDonors = [];
let units = [];
let activeBG = null;

const grid = document.getElementById("donorGrid");
const emptyState = document.getElementById("emptyState");
const loadingState = document.getElementById("loadingState");
const resultCount = document.getElementById("resultCount");
const qName = document.getElementById("qName");
const qUnit = document.getElementById("qUnit");
const clearBtn = document.getElementById("clearBtn");
const bgFilters = document.getElementById("bgFilters");

function unitName(unitId) {
  const u = units.find(u => u.id === unitId);
  return u ? u.name : unitId;
}

function renderBGFilters() {
  bgFilters.innerHTML = BLOOD_GROUPS.map(bg =>
    `<button type="button" class="bg-chip" data-bg="${bg}">${bg}</button>`
  ).join("");
  bgFilters.querySelectorAll(".bg-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const bg = chip.dataset.bg;
      if (activeBG === bg) {
        activeBG = null;
        chip.classList.remove("active");
      } else {
        bgFilters.querySelectorAll(".bg-chip").forEach(c => c.classList.remove("active"));
        activeBG = bg;
        chip.classList.add("active");
      }
      render();
    });
  });
}

function populateUnitSelect() {
  qUnit.innerHTML = `<option value="">എല്ലാ യൂണിറ്റും</option>` +
    units.map(u => `<option value="${u.id}">${u.name}</option>`).join("");
}

function card(donor) {
  const certBtn = donor.certificateEnabled
    ? `<button class="btn btn-outline btn-sm" data-cert="${donor.id}">🎓 സർട്ടിഫിക്കറ്റ്</button>`
    : "";
  return `
  <div class="donor-card">
    <div class="drop-badge">${donor.bloodGroup}</div>
    <div class="donor-info">
      <p class="name">${donor.name}</p>
      <p class="meta">
        <span class="unit-tag">${unitName(donor.unitId)}</span>
        ${donor.locality ? `<span class="unit-tag">${donor.locality}</span>` : ""}
      </p>
      <div class="donor-actions">
        <a href="${telHref(donor.phone)}" class="btn btn-call btn-sm">📞 വിളിക്കുക</a>
        <a href="${waHref(donor.phone)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">WhatsApp</a>
        ${certBtn}
      </div>
    </div>
  </div>`;
}

function render() {
  const term = qName.value.trim().toLowerCase();
  const unitFilter = qUnit.value;

  const filtered = allDonors.filter(d => {
    if (unitFilter && d.unitId !== unitFilter) return false;
    if (activeBG && d.bloodGroup !== activeBG) return false;
    if (term) {
      const hay = `${d.name} ${d.phone}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  });

  resultCount.textContent = filtered.length;
  clearBtn.style.display = (term || unitFilter || activeBG) ? "inline-flex" : "none";

  if (filtered.length === 0) {
    grid.innerHTML = "";
    emptyState.style.display = "block";
  } else {
    emptyState.style.display = "none";
    grid.innerHTML = filtered.map(card).join("");
  }

  grid.querySelectorAll("[data-cert]").forEach(btn => {
    btn.addEventListener("click", () => {
      const donor = allDonors.find(d => d.id === btn.dataset.cert);
      if (donor) {
        btn.disabled = true;
        btn.textContent = "തയ്യാറാക്കുന്നു...";
        buildCertificatePDF(donor, unitName(donor.unitId)).finally(() => {
          btn.disabled = false;
          btn.textContent = "🎓 സർട്ടിഫിക്കറ്റ്";
        });
      }
    });
  });
}

async function loadDonors() {
  const q = query(collection(db, "donors"), where("status", "==", "approved"));
  const snap = await getDocs(q);
  allDonors = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  allDonors.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

async function init() {
  try {
    await ensureUnitsSeeded();
    units = await getUnitsSorted();
    populateUnitSelect();
    renderBGFilters();
    await loadDonors();
    document.getElementById("statTotal").textContent = allDonors.length;
    loadingState.style.display = "none";
    render();
  } catch (err) {
    console.error(err);
    loadingState.innerHTML = `<div class="glyph">⚠️</div><div>ഡാറ്റ ലോഡ് ചെയ്യാനായില്ല. Firebase config ശരിയാണോ എന്ന് പരിശോധിക്കുക.<br><small>${err.message}</small></div>`;
  }
}

qName.addEventListener("input", render);
qUnit.addEventListener("change", render);
clearBtn.addEventListener("click", () => {
  qName.value = "";
  qUnit.value = "";
  activeBG = null;
  bgFilters.querySelectorAll(".bg-chip").forEach(c => c.classList.remove("active"));
  render();
});

init();
