# DYFI Thiruvallur South MC — Blood Donor Directory

11 യൂണിറ്റുകൾ ഉള്ള ഒരു ബ്ലഡ് ഡയറക്ടറി വെബ്സൈറ്റ്. GitHub Pages-ൽ ഹോസ്റ്റ് ചെയ്യാം, Firebase ആണ് ബാക്കെൻഡ്. മൊബൈൽ ഫോണിൽ പൂർണ്ണമായി ഉപയോഗിക്കാൻ പാകത്തിലാണ് ഡിസൈൻ ചെയ്തിരിക്കുന്നത്.

## എന്തെല്ലാം ഉണ്ട്

- **പൊതു ഡയറക്ടറി (index.html)** — പേര് / ഫോൺ / യൂണിറ്റ് / ബ്ലഡ് ഗ്രൂപ്പ് കൊണ്ട് സെർച്ച്, ഓരോ ഡോണറുടെയും കാർഡിൽ "വിളിക്കുക" (tel:) ഒപ്പം WhatsApp ബട്ടണും.
- **ഡോണർ രജിസ്ട്രേഷൻ (add-donor.html)** — ആർക്കും ഫോം പൂരിപ്പിക്കാം. അഡ്മിൻ approve ചെയ്യുന്നത് വരെ പബ്ലിക് ഡയറക്ടറിയിൽ കാണില്ല.
- **അഡ്മിൻ ലോഗിൻ (admin-login.html)** — Firebase Authentication (ഇമെയിൽ + പാസ്‌വേഡ്).
- **അഡ്മിൻ പാനൽ (admin.html)**
  - പെൻഡിംഗ് അപേക്ഷകൾ Approve / Reject ചെയ്യാം
  - എല്ലാ ഡോണർമാരെയും സെർച്ച്/ഫിൽട്ടർ ചെയ്ത് കാണാം, ഡിലീറ്റ് ചെയ്യാം
  - ഓരോ ഡോണർക്കും "സർട്ടിഫിക്കറ്റ് അനുവദിക്കുക" എന്ന ചെക്ക്ബോക്സ് — ഇത് ഓണാക്കിയാൽ മാത്രമേ ആ ഡോണർക്ക് സ്വന്തം സർട്ടിഫിക്കറ്റ് ഡൗൺലോഡ് ചെയ്യാൻ പറ്റൂ
  - 11 യൂണിറ്റ് കമ്മിറ്റികളുടെയും പേര് ഇവിടെ നിന്ന് തന്നെ മാറ്റാം
- **സർട്ടിഫിക്കറ്റ് ഡൗൺലോഡ്** — Approve ചെയ്ത, സർട്ടിഫിക്കറ്റ് അനുവദിച്ച ഡോണർമാർക്ക് പബ്ലിക് പേജിൽ നിന്ന് തന്നെ ഒരു PDF സർട്ടിഫിക്കറ്റ് ഡൗൺലോഡ് ചെയ്യാം.

---

## STEP 1 — Firebase Project ഉണ്ടാക്കുക

1. https://console.firebase.google.com തുറക്കുക → **Add project** → പേര് കൊടുക്കുക (ഉദാ: `dyfi-thiruvallur-south-blood`).
2. Project തുറന്ന ശേഷം, **Build → Firestore Database → Create database** ക്ലിക്ക് ചെയ്യുക. Location ഏഷ്യയിലുള്ള ഒരു region (ഉദാ: `asia-south1`) തിരഞ്ഞെടുക്കുക. **Start in production mode** തിരഞ്ഞെടുക്കുക.
3. **Build → Authentication → Get started** → Sign-in method-ൽ **Email/Password** enable ചെയ്യുക.
4. Authentication → Users ടാബിൽ **Add user** ക്ലിക്ക് ചെയ്ത് അഡ്മിന്റെ ഇമെയിലും പാസ്‌വേഡും ചേർക്കുക. ഇതാണ് admin-login.html-ൽ ഉപയോഗിക്കേണ്ട credentials.
5. **Project settings (⚙️ icon) → General → Your apps → </> (Web app)** ക്ലിക്ക് ചെയ്ത് ഒരു പേര് കൊടുത്ത് app register ചെയ്യുക. അപ്പോൾ കിട്ടുന്ന `firebaseConfig` object കോപ്പി ചെയ്യുക.

## STEP 2 — Config ഈ പ്രോജക്റ്റിൽ ഒട്ടിക്കുക

`js/firebase-config.js` എന്ന ഫയൽ തുറന്ന്, മുകളിൽ കിട്ടിയ config-ലെ 6 വാല്യൂകൾ (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`) മാറ്റി ഒട്ടിക്കുക.

## STEP 3 — Firestore Security Rules അപ്ലോഡ് ചെയ്യുക

Firebase Console → Firestore Database → **Rules** ടാബിൽ, ഈ പ്രോജക്റ്റിലെ `firestore.rules` ഫയലിലെ കണ്ടന്റ് അതേപടി കോപ്പി ചെയ്ത് paste ചെയ്ത് **Publish** ചെയ്യുക. ഇത് വളരെ പ്രധാനമാണ് — ഇല്ലെങ്കിൽ ആർക്കും വേണമെങ്കിലും ഡാറ്റ മാറ്റാൻ പറ്റും.

11 യൂണിറ്റുകൾ ആദ്യമായി വെബ്സൈറ്റ് ആരെങ്കിലും തുറക്കുമ്പോൾ **ഓട്ടോമാറ്റിക് ആയി** Firestore-ൽ create ആകും (Unit 1 മുതൽ Unit 11 വരെ എന്ന ഡിഫോൾട്ട് പേരുകളിൽ). അഡ്മിൻ പാനലിലെ "യൂണിറ്റുകൾ" ടാബിൽ നിന്ന് ശരിയായ കമ്മിറ്റി പേരുകളാക്കി മാറ്റാം.

## STEP 4 — GitHub-ൽ അപ്‌ലോഡ് ചെയ്ത് GitHub Pages-ൽ പബ്ലിഷ് ചെയ്യുക

Kali Linux ടെർമിനലിൽ (ഈ ഫോൾഡറിനുള്ളിൽ നിന്ന്):

```bash
git init
git add .
git commit -m "DYFI Thiruvallur South Blood Directory"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

എന്നിട്ട് GitHub repo-യിൽ: **Settings → Pages → Branch: main → / (root) → Save**.
കുറച്ച് മിനിറ്റുകൾക്ക് ശേഷം `https://<your-username>.github.io/<repo-name>/` എന്ന URL-ൽ സൈറ്റ് ലൈവ് ആകും.

> Firebase Authentication-ൽ, **Authentication → Settings → Authorized domains**-ൽ നിങ്ങളുടെ GitHub Pages domain (`<your-username>.github.io`) കൂടി ചേർക്കാൻ മറക്കരുത് — ഇല്ലെങ്കിൽ അഡ്മിൻ ലോഗിൻ ലൈവ് സൈറ്റിൽ പ്രവർത്തിക്കില്ല.

---

## ഫോൾഡർ ഘടന

```
dyfi-blood-directory/
├── index.html          → പൊതു ഡയറക്ടറി / സെർച്ച്
├── add-donor.html      → ഡോണർ രജിസ്ട്രേഷൻ ഫോം
├── admin-login.html    → അഡ്മിൻ ലോഗിൻ
├── admin.html          → അഡ്മിൻ ഡാഷ്ബോർഡ്
├── css/style.css       → ഡിസൈൻ
├── js/firebase-config.js  → 🔑 ഇവിടെ നിങ്ങളുടെ Firebase config ഒട്ടിക്കുക
├── js/common.js
├── js/app.js            → പൊതു സെർച്ച് ലോജിക്
├── js/add-donor.js
├── js/admin-login.js
├── js/admin.js          → അഡ്മിൻ ഡാഷ്ബോർഡ് ലോജിക്
├── js/certificate.js    → PDF സർട്ടിഫിക്കറ്റ് ജനറേറ്റർ
└── firestore.rules      → Firebase Console-ൽ paste ചെയ്യേണ്ട security rules
```

## പിന്നീട് വേണ്ടിവരുന്ന മാറ്റങ്ങൾ

- **യൂണിറ്റ് പേരുകൾ മാറ്റാൻ**: admin.html → "യൂണിറ്റുകൾ" ടാബ്.
- **അഡ്മിൻ കൂടുതൽ പേരെ ചേർക്കാൻ**: Firebase Console → Authentication → Users → Add user.
- **ഡിസൈൻ കളർ മാറ്റാൻ**: `css/style.css`-ന്റെ മുകളിലുള്ള `:root` variables മാറ്റുക.

## Tech stack

Plain HTML/CSS/JS (no build step needed) + Firebase (Firestore + Authentication) + jsPDF (certificate PDF, loaded from CDN at runtime). Works entirely on GitHub Pages — no server required.
