const byId = (id) => document.getElementById(id);
const ctx = byId("radar").getContext("2d");
const categories = ["Toutes", "Énergie & Eau", "Espace & Confort", "Vol & Sécurité", "IA & Quotidien"];
const toolRows = [
  [1, "Vitrages électrochromes solaires", "Énergie & Eau", "Teinte auto et production solaire.", true],
  [2, "Cloisons magnétiques mobiles", "Espace & Confort", "Murs sur rails modulables.", true],
  [3, "Collecteur d'eau atmosphérique", "Énergie & Eau", "Capte l'humidité en eau potable.", true],
  [4, "Bouclier acoustique actif", "Vol & Sécurité", "Réduit le bruit du vent et des moteurs.", true],
  [5, "Cuisine à découpe guidée", "IA & Quotidien", "Pèse, découpe et cuit selon le stock.", false],
  [6, "Imprimante 3D multi-matériaux", "IA & Quotidien", "Fabrique pièces et petits outils.", false],
  [7, "Miroir de suivi quotidien", "IA & Quotidien", "Météo, agenda et rappels.", true],
  [8, "Serre hydroponique verticale", "Énergie & Eau", "Cultures LED sans terre.", true],
  [9, "Sas de décontamination", "Vol & Sécurité", "Retire poussière, pollen et humidité.", false],
  [10, "Mobilier à mémoire de forme", "Espace & Confort", "Meubles réglables et repliables.", true],
  [11, "Drones d'inspection", "Vol & Sécurité", "Contrôle de coque et livraisons.", false],
  [12, "Sol piézoélectrique", "Énergie & Eau", "Énergie des pas pour la veilleuse.", true],
  [13, "Assistant vocal hors ligne", "IA & Quotidien", "IA locale privée sans Internet.", true],
  [14, "Éclairage circadien", "Espace & Confort", "Suit la lumière naturelle du jour.", true],
  [15, "Trieur et composteur", "Énergie & Eau", "Tri sélectif et terreau rapide.", false],
  [16, "Stabilisateur gyroscopique", "Vol & Sécurité", "Garde l'intérieur stable en rafales.", true],
  [17, "Recharge sans fil intégrée", "Espace & Confort", "Recharge sur tables et bureaux.", true],
  [18, "Recyclage d'eau fermé", "Énergie & Eau", "Réutilise l'eau filtrée.", true],
  [19, "Projecteur holographique", "IA & Quotidien", "Cartes 3D et appels grand format.", false],
  [20, "Mode veille longue durée", "Vol & Sécurité", "Économie d'énergie maison vide.", false]
];
const state = {
  flight: { mode: "Vol stationnaire", paused: false, alt: 1200, targetAlt: 1200, speed: 0, targetSpeed: 0, heading: 0, targetHeading: 0, battery: 92, x: 0, y: 0 },
  tasks: [
    { id: 1, title: "Inspection de coque", owner: "Drones toit", status: "running", progress: 35, durationSec: 12 },
    { id: 2, title: "Filtration d'eau", owner: "Sami (Énergie)", status: "paused", progress: 20, durationSec: 15 },
    { id: 3, title: "Arrosage serre", owner: "Serre IA", status: "running", progress: 65, durationSec: 10 }
  ],
  nextTaskId: 4,
  cat: "Toutes",
  tools: toolRows.map((r) => ({ id: r.at(0), name: r.at(1), cat: r.at(2), desc: r.at(3), active: r.at(4) })),
  rooms: [
    { id: 1, name: "Salon panoramique", light: "Chaude" },
    { id: 2, name: "Cuisine autonome", light: "Claire" },
    { id: 3, name: "Jardin suspendu", light: "Naturelle" }
  ],
  nextRoomId: 4
};
function log(msg) {
  const div = document.createElement("div");
  div.textContent = new Date().toLocaleTimeString("fr-FR") + " — " + msg;
  byId("eventLog").prepend(div);
}
function syncFlight() {
  byId("altRange").value = state.flight.targetAlt;
  byId("spdRange").value = state.flight.targetSpeed;
  byId("hdgRange").value = state.flight.targetHeading;
  byId("altTargetVal").textContent = Math.round(state.flight.targetAlt) + " m";
  byId("spdTargetVal").textContent = Math.round(state.flight.targetSpeed) + " km/h";
  byId("hdgTargetVal").textContent = Math.round(state.flight.targetHeading) + "°";
}
function drawRadar() {
  const w = byId("radar").width, h = byId("radar").height, cx = w / 2, cy = h / 2;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(56,189,248,0.22)";
  for (const r of new Set([30, 60, 90])) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
  const px = cx + ((((state.flight.x * 6) % 160) + 240) % 160 - 80);
  const py = cy - ((((state.flight.y * 6) % 160) + 240) % 160 - 80);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate((state.flight.heading - 90) * Math.PI / 180);
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -5); ctx.lineTo(-7, 5); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function renderTasks() {
  const box = byId("tasksList");
  box.innerHTML = "";
  state.tasks.forEach((t) => {
    const el = document.createElement("div");
    el.className = "item";
    const head = document.createElement("div");
    head.className = "head";
    const txt = document.createElement("span");
    txt.textContent = t.title + " · " + t.owner + " (" + Math.round(t.progress) + " %)";
    const btns = document.createElement("div");
    btns.className = "row";
    const b1 = document.createElement("button");
    b1.type = "button";
    b1.textContent = t.status === "running" ? "Pause" : t.status === "done" ? "Relancer" : "Démarrer";
    b1.onclick = () => {
      if (t.status === "done") { t.progress = 0; t.status = "running"; }
      else { t.status = t.status === "running" ? "paused" : "running"; }
      renderTasks();
    };
    const b2 = document.createElement("button");
    b2.type = "button"; b2.className = "danger"; b2.textContent = "Supprimer";
    b2.onclick = () => { state.tasks = state.tasks.filter((x) => x.id !== t.id); renderTasks(); };
    btns.append(b1, b2);
    head.append(txt, btns);
    const bar = document.createElement("div"); bar.className = "bar";
    const fill = document.createElement("div");
    fill.className = "fill" + (t.status === "done" ? " done" : "");
    fill.style.width = Math.min(100, t.progress) + "%";
    bar.append(fill);
    el.append(head, bar);
    box.append(el);
  });
}
function renderTools() {
  byId("activeCount").textContent = state.tools.filter((t) => t.active).length + " / 20 actifs";
  const filters = byId("categoryFilters");
  filters.innerHTML = "";
  categories.forEach((c) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = c;
    if (state.cat === c) b.className = "active";
    b.onclick = () => { state.cat = c; renderTools(); };
    filters.append(b);
  });
  const grid = byId("toolsGrid");
  grid.innerHTML = "";
  state.tools.filter((t) => state.cat === "Toutes" || t.cat === state.cat).forEach((t) => {
    const card = document.createElement("div");
    card.className = "item stack";
    const title = document.createElement("strong"); title.textContent = t.id + ". " + t.name;
    const desc = document.createElement("p"); desc.textContent = t.desc;
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = t.active ? "on" : "off";
    btn.textContent = t.active ? "Actif" : "Veille";
    btn.onclick = () => { t.active = !t.active; log(t.name + " : " + btn.textContent); renderTools(); };
    card.append(title, desc, btn);
    grid.append(card);
  });
}
function renderRooms() {
  const lights = ["Chaude", "Claire", "Naturelle", "Nuit"];
  const grid = byId("roomsGrid");
  grid.innerHTML = "";
  state.rooms.forEach((r) => {
    const box = document.createElement("div");
    box.className = "room stack";
    const title = document.createElement("strong"); title.textContent = r.name;
    const meta = document.createElement("p"); meta.textContent = "Ambiance : " + r.light;
    const row = document.createElement("div"); row.className = "row";
    const b1 = document.createElement("button"); b1.type = "button"; b1.textContent = "Lumière";
    b1.onclick = () => { r.light = lights.at((lights.indexOf(r.light) + 1) % lights.length); renderRooms(); };
    const b2 = document.createElement("button"); b2.type = "button"; b2.className = "danger"; b2.textContent = "Retirer";
    b2.onclick = () => { state.rooms = state.rooms.filter((x) => x.id !== r.id); renderRooms(); };
    row.append(b1, b2);
    box.append(title, meta, row);
    grid.append(box);
  });
}
byId("altRange").oninput = (e) => { state.flight.targetAlt = Number(e.target.value); syncFlight(); };
byId("spdRange").oninput = (e) => { state.flight.targetSpeed = Number(e.target.value); syncFlight(); };
byId("hdgRange").oninput = (e) => { state.flight.targetHeading = Number(e.target.value); syncFlight(); };
document.querySelectorAll("button[data-turn]").forEach((b) => {
  b.onclick = () => { state.flight.targetHeading = (state.flight.targetHeading + Number(b.dataset.turn) + 360) % 360; syncFlight(); };
});
document.querySelectorAll("button[data-alt]").forEach((b) => {
  b.onclick = () => { state.flight.targetAlt = Math.max(0, Math.min(5000, state.flight.targetAlt + Number(b.dataset.alt))); syncFlight(); };
});
byId("centerBtn").onclick = () => { state.flight.x = 0; state.flight.y = 0; };
byId("pauseFlightBtn").onclick = (e) => {
  state.flight.paused = !state.flight.paused;
  e.target.textContent = state.flight.paused ? "Reprendre vol" : "Pause vol";
};
document.querySelectorAll("button[data-mode]").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll("button[data-mode]").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    state.flight.mode = b.dataset.mode;
    byId("flightStatus").textContent = state.flight.mode;
    if (state.flight.mode === "Vol stationnaire") state.flight.targetSpeed = 0;
    if (state.flight.mode === "Croisière éco") { state.flight.targetSpeed = 140; state.flight.targetAlt = Math.max(1500, state.flight.targetAlt); }
    if (state.flight.mode === "Atterrissage doux") { state.flight.targetSpeed = 20; state.flight.targetAlt = 0; }
    syncFlight();
  };
});
byId("addTaskForm").onsubmit = (e) => {
  e.preventDefault();
  const title = byId("taskTitle").value.trim();
  if (!title) return;
  state.tasks.unshift({ id: state.nextTaskId++, title, owner: byId("taskAssignee").value, status: "running", progress: 0, durationSec: 10 });
  byId("taskTitle").value = "";
  renderTasks();
};
byId("clearDoneBtn").onclick = () => { state.tasks = state.tasks.filter((t) => t.status !== "done"); renderTasks(); };
byId("addRoomForm").onsubmit = (e) => {
e.preventDefault();
const name = byId("roomName").value.trim();
if (!name) return;
state.rooms.push({ id: state.nextRoomId++, name, light: "Claire" });
byId("roomName").value = "";
renderRooms();
};
setInterval(() => {
const f = state.flight, dt = 0.2;
if (!f.paused) {
f.alt += Math.sign(f.targetAlt - f.alt) * Math.min(Math.abs(f.targetAlt - f.alt), 140 * dt);
f.speed += Math.sign(f.targetSpeed - f.speed) * Math.min(Math.abs(f.targetSpeed - f.speed), 50 * dt);
const diff = ((f.targetHeading - f.heading + 540) % 360) - 180;
f.heading = (f.heading + Math.sign(diff) * Math.min(Math.abs(diff), 45 * dt) + 360) % 360;
const rad = f.heading * Math.PI / 180;
f.x += Math.sin(rad) * (f.speed / 60) * dt;
f.y += Math.cos(rad) * (f.speed / 60) * dt;
const solar = state.tools.find((t) => t.id === 1);
f.battery = Math.max(0, Math.min(100, f.battery + ((solar && solar.active ? 0.08 : 0.02) - (f.speed / 320) * 0.14) * dt));
}
const dirs = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
byId("liveAlt").textContent = Math.round(f.alt) + " m";
byId("liveSpd").textContent = Math.round(f.speed) + " km/h";
byId("liveHdg").textContent = Math.round(f.heading) + "° (" + dirs.at(Math.round(f.heading / 45) % 8) + ")";
byId("liveBat").textContent = f.battery.toFixed(1) + " %";
byId("coordsText").textContent = "Position : X " + f.x.toFixed(1) + " km · Y " + f.y.toFixed(1) + " km";
drawRadar();
let dirty = false;
state.tasks.forEach((t) => {
if (t.status === "running") {
t.progress = Math.min(100, t.progress + (100 / t.durationSec) * dt);
if (t.progress >= 100) { t.status = "done"; log("Terminée : " + t.title); }
dirty = true;
}
});
if (dirty) renderTasks();
}, 200);
syncFlight(); renderTasks(); renderTools(); renderRooms(); drawRadar(); log("AéroMaison prête.")