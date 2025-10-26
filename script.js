/* checklist_dolly.js */
const ITEMS = [
  {
    id: "unpack",
    title: "Vérifier le matériel reçu",
    detail:
      "ESP32, A4988 (radiateur), NEMA17, LM2596, condensateur 100µF, résistances 10k, breadboard, XT60, porte-fusible, interrupteur, fils.",
  },
  {
    id: "workspace",
    title: "Préparer l’espace de travail",
    detail:
      "Surface propre, multimètre, tournevis isolé, éclairage, ventilation.",
  },
  {
    id: "esp_test",
    title: "Tester l’ESP32 via USB",
    detail:
      "Brancher ESP32 en USB, choisir carte ESP32 Dev Module dans Arduino IDE, téléverser le sketch Blink.",
  },
  {
    id: "lm2596_set",
    title: "Régler le LM2596 à 5.0V",
    detail: "Alimenter IN, mesurer OUT, tourner potentiomètre jusqu’à 5.00V.",
  },
  {
    id: "fuse_install",
    title: "Installer porte-fusible sur + batterie",
    detail: "Place le fusible 2–3A sur le + entre batterie et interrupteur.",
  },
  {
    id: "xt60",
    title: "Préparer connecteurs XT60",
    detail: "Vérifier polarité, sertir/souder fils en silicone 14AWG.",
  },
  {
    id: "a4988_mount",
    title: "Préparer A4988",
    detail:
      "Vérifier radiateur collé, repères VMOT/VDD/GND/STEP/DIR/EN, potentiomètre accessible.",
  },
  {
    id: "vmot_cap",
    title: "Brancher condensateur 100µF",
    detail: "Condensateur le plus proche possible entre VMOT et GND du A4988.",
  },
  {
    id: "wiring_power",
    title: "Câblage puissance",
    detail: "+Batt → Fusible → Inter / VMOT (A4988). GND commun partagé.",
  },
  {
    id: "wiring_logic",
    title: "Câblage logique 5V",
    detail: "LM2596 OUT+ → ESP32 VIN et A4988 VDD. OUT- → GND.",
  },
  {
    id: "motor_conn",
    title: "Brancher le moteur",
    detail: "1A/1B/2A/2B → fils du NEMA17 (vérifier paire de bobines).",
  },
  {
    id: "gnd_common",
    title: "Vérifier GND commun",
    detail: "Relier GND batterie, LM2596, ESP32, A4988.",
  },
  {
    id: "vref",
    title: "Ajuster Vref du A4988",
    detail: "Commence bas (ex: 0.4V). Méthode sécurisée dans l’info rapide.",
  },
  {
    id: "buttons_endstops",
    title: "Brancher boutons & fins de course",
    detail: "Pins: boutons ex:25/26, fins:32/33. Utiliser INPUT_PULLUP.",
  },
  {
    id: "soft_test",
    title: "Téléverser code test (sans moteur)",
    detail: "Test des entrées via moniteur série.",
  },
  {
    id: "driver_enable",
    title: "Tester pas à pas",
    detail: "Tests courts (10–20 pas) pour vérifier sens et connexions.",
  },
  {
    id: "calibration",
    title: "Ajuster courant et température",
    detail: "Augmente progressivement le courant et surveille chauffe.",
  },
  {
    id: "final_mech",
    title: "Fixer mécaniquement",
    detail: "Fixation du moteur, alignement poulie/courroie, tension.",
  },
  {
    id: "full_test",
    title: "Test complet",
    detail:
      "Test faible vitesse sur toute la course, vérifier fins de course et bouton stop.",
  },
  {
    id: "cleanup",
    title: "Rangement & notes",
    detail: "Consigner Vref, vitesse finale, remarques.",
  },
];

const checklistEl = document.getElementById("checklist");
const bar = document.getElementById("bar");
const statusEl = document.getElementById("status");
const doneCountEl = document.getElementById("doneCount");
const savedAtEl = document.getElementById("savedAt");

const vrefInput = document.getElementById("vrefInput");
const iMaxInput = document.getElementById("iMaxInput");
const speedInput = document.getElementById("speedInput");
const notesArea = document.getElementById("personalNotes");
const saveNotesBtn = document.getElementById("saveNotes");
const clearNotesBtn = document.getElementById("clearNotes");

function loadState() {
  try {
    return JSON.parse(localStorage.getItem("dolly_checklist_v2")) || {};
  } catch (e) {
    return {};
  }
}
function saveState(state) {
  localStorage.setItem("dolly_checklist_v2", JSON.stringify(state));
  savedAtEl.textContent = new Date().toLocaleString();
}

const state = loadState();
let done = 0;

function build() {
  checklistEl.innerHTML = "";
  done = 0;
  ITEMS.forEach((it, idx) => {
    const li = document.createElement("li");
    li.className = "item";
    li.dataset.id = it.id;
    const left = document.createElement("div");
    left.className = "left";
    const cb = document.createElement("div");
    cb.className = "checkbox";
    left.appendChild(cb);
    const content = document.createElement("div");
    content.style.flex = "1";
    const h = document.createElement("h3");
    h.textContent = idx + 1 + ". " + it.title;
    const p = document.createElement("p");
    p.textContent = it.detail;
    content.appendChild(h);
    content.appendChild(p);
    li.appendChild(left);
    li.appendChild(content);
    checklistEl.appendChild(li);

    if (state[it.id] && state[it.id].checked) {
      cb.classList.add("checked");
      done++;
    }

    cb.addEventListener("click", () => {
      const checked = cb.classList.toggle("checked");
      state[it.id] = state[it.id] || {};
      state[it.id].checked = checked;
      state[it.id].ts = checked ? Date.now() : null;
      if (checked) done++;
      else done--;
      updateProgress();
      saveState(state);
    });

    li.addEventListener("dblclick", () => alert(it.title + "\n\n" + it.detail));
  });

  // load notes/values
  vrefInput.value = state.meta?.vref ?? "";
  iMaxInput.value = state.meta?.iMax ?? "";
  speedInput.value = state.meta?.speed ?? "";
  notesArea.value = state.meta?.notes ?? "";

  updateProgress();
}
function updateProgress() {
  const total = ITEMS.length;
  bar.style.width = Math.round((done / total) * 100) + "%";
  statusEl.textContent =
    done === total ? "Terminé" : done > 0 ? "En cours" : "Prêt";
  doneCountEl.textContent = done + " / " + total;
}

document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Réinitialiser la checklist ?")) return;
  localStorage.removeItem("dolly_checklist_v2");
  location.reload();
});
document
  .getElementById("printBtn")
  .addEventListener("click", () => window.print());

function exportCSV() {
  const rows = [["id", "title", "checked", "timestamp"]];
  ITEMS.forEach((it) => {
    const s = state[it.id] || {};
    const ts = s.ts ? new Date(s.ts).toLocaleString() : "";
    rows.push([it.id, it.title, s.checked ? "TRUE" : "FALSE", ts]);
  });
  // meta
  rows.push([]);
  rows.push(["meta", "vref", "iMax", "speed", "notes"]);
  const meta = state.meta || {};
  rows.push([
    "meta",
    meta.vref || "",
    meta.iMax || "",
    meta.speed || "",
    (meta.notes || "").replace(/\n/g, " \\n "),
  ]);
  const csv = rows
    .map((r) =>
      r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")
    )
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "checklist_dolly.csv";
  a.click();
  URL.revokeObjectURL(url);
}
document.getElementById("exportBtn").addEventListener("click", exportCSV);

saveNotesBtn.addEventListener("click", () => {
  state.meta = state.meta || {};
  state.meta.vref = vrefInput.value;
  state.meta.iMax = iMaxInput.value;
  state.meta.speed = speedInput.value;
  state.meta.notes = notesArea.value;
  saveState(state);
  alert("Notes sauvegardées localement.");
});
clearNotesBtn.addEventListener("click", () => {
  if (!confirm("Effacer les notes ?")) return;
  vrefInput.value = "";
  iMaxInput.value = "";
  speedInput.value = "";
  notesArea.value = "";
  state.meta = {};
  saveState(state);
});

document.getElementById("howToVref").addEventListener("click", (e) => {
  e.preventDefault();
  alert(
    "Réglage Vref (A4988) :\n\n1) Branche la carte (alimentation) mais sans moteur.\n2) Mesure Vref au pot (contact point). Commence bas (ex: 0.40V).\n3) Formule indicatrice : Itrip ≈ Vref / (8 × Rs) — vérifie Rs sur ta carte.\n4) Augmente si le moteur manque de couple, surveille la chauffe.\n⚠️ Procède par petites étapes, ne dépasse pas la valeur recommandée pour ton moteur."
  );
});
document.getElementById("howToLM2596").addEventListener("click", (e) => {
  e.preventDefault();
  alert(
    "Réglage LM2596 :\n1) Branche la batterie sur IN (IN+/IN-).\n2) Sur OUT (OUT+/OUT-) place un multimètre.\n3) Tourne doucement le pot jusqu’à 5.00V.\n4) Débranche avant de connecter l’ESP32."
  );
});
document.getElementById("howToFuse").addEventListener("click", (e) => {
  e.preventDefault();
  alert(
    "Pourquoi un fusible ?\nLe fusible coupe le circuit en cas de court-circuit / surintensité pour protéger batteries et composants. Place-le proche de la batterie sur le +."
  );
});

setInterval(() => saveState(state), 5000);

build();
