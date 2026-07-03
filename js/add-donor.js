import { db, BLOOD_GROUPS } from "./firebase-config.js";
import { ensureUnitsSeeded, getUnitsSorted } from "./common.js";
import {
  collection, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const form = document.getElementById("donorForm");
const bgSelect = document.getElementById("bloodGroup");
const unitSelect = document.getElementById("unitId");
const submitBtn = document.getElementById("submitBtn");
const formMsg = document.getElementById("formMsg");

async function init() {
  bgSelect.innerHTML = `<option value="">തിരഞ്ഞെടുക്കുക</option>` +
    BLOOD_GROUPS.map(bg => `<option value="${bg}">${bg}</option>`).join("");

  await ensureUnitsSeeded();
  const units = await getUnitsSorted();
  unitSelect.innerHTML = `<option value="">തിരഞ്ഞെടുക്കുക</option>` +
    units.map(u => `<option value="${u.id}">${u.name}</option>`).join("");
}

function showMsg(text, ok) {
  formMsg.textContent = text;
  formMsg.className = `form-msg show ${ok ? "ok" : "err"}`;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span class="spinner"></span> സമർപ്പിക്കുന്നു...`;

  try {
    const unitId = document.getElementById("unitId").value;
    const unitOpt = unitSelect.selectedOptions[0];

    await addDoc(collection(db, "donors"), {
      name: document.getElementById("name").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      bloodGroup: document.getElementById("bloodGroup").value,
      unitId,
      unitName: unitOpt ? unitOpt.textContent : "",
      locality: document.getElementById("locality").value.trim(),
      age: document.getElementById("age").value ? Number(document.getElementById("age").value) : null,
      notes: document.getElementById("notes").value.trim(),
      status: "pending",           // becomes "approved" only after admin review
      certificateEnabled: false,   // admin turns this on separately
      createdAt: serverTimestamp()
    });

    showMsg("നന്ദി! നിങ്ങളുടെ വിവരങ്ങൾ ലഭിച്ചു. അഡ്മിൻ പരിശോധിച്ച ശേഷം ഡയറക്ടറിയിൽ പ്രസിദ്ധീകരിക്കും.", true);
    form.reset();
  } catch (err) {
    console.error(err);
    showMsg("സമർപ്പിക്കാൻ കഴിഞ്ഞില്ല. വീണ്ടും ശ്രമിക്കുക. (" + err.message + ")", false);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = "✓ സമർപ്പിക്കുക";
  }
});

init();
