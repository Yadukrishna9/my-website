import { auth } from "./firebase-config.js";
import {
  signInWithEmailAndPassword, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const form = document.getElementById("loginForm");
const msg = document.getElementById("loginMsg");
const btn = document.getElementById("loginBtn");

onAuthStateChanged(auth, (user) => {
  if (user) window.location.href = "admin.html";
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> ലോഗിൻ ചെയ്യുന്നു...`;
  msg.className = "form-msg";

  try {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    await signInWithEmailAndPassword(auth, email, password);
    window.location.href = "admin.html";
  } catch (err) {
    msg.textContent = "ലോഗിൻ പരാജയപ്പെട്ടു. ഇമെയിലും പാസ്‌വേഡും പരിശോധിക്കുക.";
    msg.className = "form-msg show err";
    btn.disabled = false;
    btn.innerHTML = "ലോഗിൻ ചെയ്യുക";
  }
});
