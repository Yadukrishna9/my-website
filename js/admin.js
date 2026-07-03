import { db, auth } from "./firebase-config.js";
import { ensureUnitsSeeded, getUnitsSorted, fmtDate, toast } from "./common.js";
import {
  onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let units = [];
let donors = [];

// ---------------- Auth guard ----------------
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "admin-login.html";
    return;
  }
  document.getElementById("whoami").textContent = user.email;
  await bootstrap();
});

document.getElementById("logoutLink").addEventListener("click", async (e) => {
  e.preventDefault();
  await signOut(auth);
  window.location.href = "admin-login.html";
});

// ---------------- Tabs ----------------
function setActiveTab(tab) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  document.querySelectorAll(".tab-link").forEach(a => a.classList.toggle("active", a.dataset.tab === tab));
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `panel-${tab}`));
  const titles = { pending: "പെൻഡിംഗ് അപേക്ഷകൾ", donors: "എല്ലാ ഡോണർമാരും", units: "11 യൂണിറ്റുകൾ" };
  document.getElementById("pageTitle").textContent = titles[tab];
  document.getElementById("adminSide").classList.remove("open");
}
document.querySelectorAll(".tab-btn, .tab-link").forEach(el => {
  el.addEventListener("click", (e) => {
    if (el.tagName === "A") e.preventDefault();
    setActiveTab(el.dataset.tab);
  });
});
document.getElementById("menuBtn")?.addEventListener("click", () => {
  document.getElementById("adminSide").classList.toggle("open");
});

// ---------------- Data load ----------------
async function loadDonors() {
  const q = query(collection(db, "donors"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  donors = snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

function unitName(unitId) {
  const u = units.find(u => u.id === unitId);
  return u ? u.name : (unitId || "-");
}

async function bootstrap() {
  await ensureUnitsSeeded();
  units = await getUnitsSorted();
  await loadDonors();
  populateUnitFilter();
  renderUnits();
  renderPending();
  renderAllDonors();
}

// ---------------- PENDING TAB ----------------
function renderPending() {
  const pending = donors.filter(d => d.status === "pending");
  const body = document.getElementById("pendingBody");
  const empty = document.getElementById("pendingEmpty");
  const badge = document.getElementById("pendingBadgeNav");
  badge.textContent = pending.length ? `(${pending.length})` : "";

  if (pending.length === 0) {
    body.innerHTML = "";
    empty.style.display = "block";
    return;
  }
  empty.style.display = "none";

  body.innerHTML = pending.map(d => `
    <tr>
      <td><strong>${d.name}</strong>${d.locality ? `<br><span style="color:#8A8175;font-size:11.5px">${d.locality}</span>` : ""}</td>
      <td>${d.phone}</td>
      <td>${d.bloodGroup}</td>
      <td>${unitName(d.unitId)}</td>
      <td>${fmtDate(d.createdAt)}</td>
      <td class="row-actions">
        <button class="btn btn-primary btn-sm" data-approve="${d.id}">✓ Approve</button>
        <button class="btn btn-ghost btn-sm" data-reject="${d.id}">✕ Reject</button>
      </td>
    </tr>`).join("");

  body.querySelectorAll("[data-approve]").forEach(btn => {
    btn.addEventListener("click", () => setStatus(btn.dataset.approve, "approved"));
  });
  body.querySelectorAll("[data-reject]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (confirm("ഈ അപേക്ഷ നിരസിക്കണോ? ഇത് ഡിലീറ്റ് ചെയ്യപ്പെടും.")) {
        removeDonor(btn.dataset.reject);
      }
    });
  });
}

async function setStatus(id, status) {
  await updateDoc(doc(db, "donors", id), { status });
  toast(status === "approved" ? "ഡോണറെ അംഗീകരിച്ചു ✓" : "സ്റ്റാറ്റസ് അപ്ഡേറ്റ് ചെയ്തു");
  await loadDonors();
  renderPending();
  renderAllDonors();
}

async function removeDonor(id) {
  await deleteDoc(doc(db, "donors", id));
  toast("നീക്കം ചെയ്തു");
  await loadDonors();
  renderPending();
  renderAllDonors();
}

// ---------------- ALL DONORS TAB ----------------
function populateUnitFilter() {
  const sel = document.getElementById("adminUnitFilter");
  sel.innerHTML = `<option value="">എല്ലാ യൂണിറ്റും</option>` +
    units.map(u => `<option value="${u.id}">${u.name}</option>`).join("");
}

function renderAllDonors() {
  const term = document.getElementById("adminSearch").value.trim().toLowerCase();
  const unitF = document.getElementById("adminUnitFilter").value;
  const statusF = document.getElementById("adminStatusFilter").value;

  const filtered = donors.filter(d => {
    if (unitF && d.unitId !== unitF) return false;
    if (statusF && d.status !== statusF) return false;
    if (term && !`${d.name} ${d.phone}`.toLowerCase().includes(term)) return false;
    return true;
  });

  const body = document.getElementById("allDonorsBody");
  if (filtered.length === 0) {
    body.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#8A8175;padding:24px">ഫലങ്ങളൊന്നും ഇല്ല</td></tr>`;
    return;
  }

  body.innerHTML = filtered.map(d => `
    <tr>
      <td><strong>${d.name}</strong></td>
      <td>${d.phone}</td>
      <td>${d.bloodGroup}</td>
      <td>${unitName(d.unitId)}</td>
      <td><span class="status-pill ${d.status === "approved" ? "status-approved" : "status-pending"}">${d.status}</span></td>
      <td>
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer">
          <input type="checkbox" data-cert-toggle="${d.id}" ${d.certificateEnabled ? "checked" : ""} ${d.status !== "approved" ? "disabled" : ""}>
          അനുവദിക്കുക
        </label>
      </td>
      <td class="row-actions">
        ${d.status !== "approved" ? `<button class="btn btn-primary btn-sm" data-approve2="${d.id}">Approve</button>` : ""}
        <button class="btn btn-ghost btn-sm" data-delete="${d.id}">Delete</button>
      </td>
    </tr>`).join("");

  body.querySelectorAll("[data-cert-toggle]").forEach(cb => {
    cb.addEventListener("change", async () => {
      await updateDoc(doc(db, "donors", cb.dataset.certToggle), { certificateEnabled: cb.checked });
      toast(cb.checked ? "സർട്ടിഫിക്കറ്റ് അനുവദിച്ചു" : "സർട്ടിഫിക്കറ്റ് നിർത്തലാക്കി");
      await loadDonors();
    });
  });
  body.querySelectorAll("[data-approve2]").forEach(btn => {
    btn.addEventListener("click", () => setStatus(btn.dataset.approve2, "approved"));
  });
  body.querySelectorAll("[data-delete]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (confirm("ഈ ഡോണറെ പൂർണ്ണമായി ഡിലീറ്റ് ചെയ്യണോ?")) removeDonor(btn.dataset.delete);
    });
  });
}

["adminSearch", "adminUnitFilter", "adminStatusFilter"].forEach(id => {
  document.getElementById(id).addEventListener("input", renderAllDonors);
  document.getElementById(id).addEventListener("change", renderAllDonors);
});

// ---------------- UNITS TAB ----------------
function renderUnits() {
  const list = document.getElementById("unitList");
  list.innerHTML = units.map((u, i) => `
    <div class="unit-item">
      <div class="idx">${i + 1}</div>
      <input type="text" value="${u.name}" data-unit-id="${u.id}">
      <span class="save-hint" id="hint-${u.id}"></span>
    </div>`).join("");

  list.querySelectorAll("input[data-unit-id]").forEach(input => {
    input.addEventListener("blur", async () => {
      const id = input.dataset.unitId;
      const newName = input.value.trim();
      if (!newName) { input.value = unitName(id); return; }
      const hint = document.getElementById(`hint-${id}`);
      hint.textContent = "Saving...";
      await updateDoc(doc(db, "units", id), { name: newName });
      const u = units.find(u => u.id === id);
      if (u) u.name = newName;
      hint.textContent = "✓ Saved";
      setTimeout(() => hint.textContent = "", 1500);
      populateUnitFilter();
      renderAllDonors();
      renderPending();
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") input.blur(); });
  });
}
