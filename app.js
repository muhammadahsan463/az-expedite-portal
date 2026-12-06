const STORAGE_KEY = "az-expedite-portal-v12";
const ACCOUNTS_KEY = "az-expedite-accounts-v1";
const SESSION_KEY = "az-expedite-session-v1";
const CLOUD_API = "/api/data";

const DEFAULT_ACCOUNTS = [
  {
    id: "asharaib",
    email: "asharaib@azexpedite.com",
    password: "Asharaib@123",
    name: "Asharaib",
    role: "asharaib",
  },
  {
    id: "zaid",
    email: "zaid@azexpedite.com",
    password: "Zaid@123",
    name: "Zaid",
    role: "zaid",
  },
  {
    id: "ahsan",
    email: "ahsan@azexpedite.com",
    password: "Ahsan@123",
    name: "M Ahsan",
    role: "mahsan",
  },
  {
    id: "admin",
    email: "admin@azexpedite.com",
    password: "Admin@123",
    name: "Admin",
    role: "admin",
  },
  {
    id: "ceo",
    email: "ceo@azexpedite.com",
    password: "Ceo@123",
    name: "CEO / Owner",
    role: "ceo",
  },
];

const DESK_USERS = [
  { id: "asharaib", name: "Asharaib", role: "asharaib", hint: "Loads · Zelle 8%" },
  { id: "zelle", name: "Zelle", role: "zelle", hint: "8% + 5% · remaining" },
  { id: "main", name: "Main", role: "main", hint: "All payments" },
  { id: "zaid", name: "Zaid", role: "zaid", hint: "Loads · Zelle 5%" },
  { id: "mahsan-user", name: "M Ahsan", role: "mahsan", hint: "Loads · Zelle 0%" },
];

const MAIN_PEOPLE = [
  { id: "asharaib", name: "Asharaib" },
  { id: "zaid", name: "Zaid" },
  { id: "mahsan", name: "M Ahsan" },
  { id: "zeeshan", name: "Zeeshan" },
  { id: "shanking", name: "Shan King" },
];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const emptyPersonPayments = () => ({
  dt1: 0,
  truckStop: 0,
  googleVoice: 0,
});

const emptyPeopleSheet = () => ({
  asharaib: emptyPersonPayments(),
  zaid: emptyPersonPayments(),
  mahsan: emptyPersonPayments(),
  zeeshan: emptyPersonPayments(),
  shanking: emptyPersonPayments(),
});

const decemberDefaults = () => ({
  asharaib: { dt1: 10000, truckStop: 0, googleVoice: 13000 },
  zaid: { dt1: 9000, truckStop: 0, googleVoice: 6500 },
  mahsan: { dt1: 0, truckStop: 0, googleVoice: 0 },
  zeeshan: { dt1: 8000, truckStop: 0, googleVoice: 0 },
  shanking: { dt1: 0, truckStop: 0, googleVoice: 0 },
});

const defaultState = () => ({
  main: {
    activeMonthId: "december",
    months: [
      {
        id: "december",
        name: "December",
        people: decemberDefaults(),
      },
    ],
  },
  asharaib: {
    loads: [],
  },
  zaid: {
    loads: [],
  },
  mahsanLoads: {
    loads: [],
  },
});

function normalizeMain(parsedMain) {
  const base = defaultState().main;
  if (!parsedMain) return base;

  if (Array.isArray(parsedMain.months) && parsedMain.months.length) {
    const months = parsedMain.months.map((month) => {
      const people = emptyPeopleSheet();
      for (const person of MAIN_PEOPLE) {
        people[person.id] = {
          ...emptyPersonPayments(),
          ...(month.people?.[person.id] || {}),
        };
      }
      return {
        id: month.id || month.name?.toLowerCase() || crypto.randomUUID(),
        name: month.name || "Month",
        people,
      };
    });
    const activeMonthId =
      months.find((m) => m.id === parsedMain.activeMonthId)?.id || months[0].id;
    return { activeMonthId, months };
  }

  // migrate old flat people shape → December
  if (parsedMain.people) {
    const people = emptyPeopleSheet();
    for (const person of MAIN_PEOPLE) {
      people[person.id] = {
        ...emptyPersonPayments(),
        ...(parsedMain.people[person.id] || {}),
      };
    }
    return {
      activeMonthId: "december",
      months: [{ id: "december", name: "December", people }],
    };
  }

  return base;
}

function normalizePortalState(parsed) {
  const base = defaultState();
  if (!parsed || typeof parsed !== "object") return base;
  return {
    ...base,
    ...parsed,
    main: normalizeMain(parsed.main),
    asharaib: {
      loads: Array.isArray(parsed.asharaib?.loads) ? parsed.asharaib.loads : [],
    },
    zaid: {
      loads: Array.isArray(parsed.zaid?.loads) ? parsed.zaid.loads : [],
    },
    mahsanLoads: {
      loads: Array.isArray(parsed.mahsanLoads?.loads) ? parsed.mahsanLoads.loads : [],
    },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return normalizePortalState(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

function saveState(nextState) {
  state = nextState;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  void pushStateToCloud(state);
}

let state = loadState();
let currentUserId = null;
let cloudSyncing = false;

async function pushStateToCloud(nextState) {
  try {
    const response = await fetch(CLOUD_API, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nextState),
    });
    if (!response.ok) {
      console.warn("Cloud save failed", await response.text());
    }
  } catch (error) {
    console.warn("Cloud save error", error);
  }
}

async function pullStateFromCloud() {
  if (cloudSyncing) return state;
  cloudSyncing = true;
  try {
    const response = await fetch(CLOUD_API, { cache: "no-store" });
    if (!response.ok) throw new Error(`Cloud read failed: ${response.status}`);
    const remote = normalizePortalState(await response.json());
    state = remote;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return state;
  } catch (error) {
    console.warn("Cloud load error", error);
    state = loadState();
    return state;
  } finally {
    cloudSyncing = false;
  }
}

function refreshStateFromStorage() {
  state = loadState();
  return state;
}

async function refreshState() {
  await pullStateFromCloud();
  return state;
}

const money = (n) =>
  `$${Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const ASH_ZELLE_PERCENT = 8; // Asharaib — fixed
const ZAID_ZELLE_PERCENT = 5; // Zaid — fixed
const MAHSAN_ZELLE_PERCENT = 0; // M Ahsan — fixed

function calcLoad(amount, zellePercent) {
  const amt = Number(amount || 0);
  const pct = Number(zellePercent || 0);
  const zelleAmount = Math.round(amt * pct) / 100;
  const total = amt + zelleAmount;
  const clientPayment = Math.round(amt * (100 - pct)) / 100;
  return {
    amount: amt,
    zellePercent: pct,
    zelleAmount,
    total,
    clientPayment,
  };
}

const calcAsh = (amount) => calcLoad(amount, ASH_ZELLE_PERCENT);
const calcZaid = (amount) => calcLoad(amount, ZAID_ZELLE_PERCENT);
const calcMahsan = (amount) => calcLoad(amount, MAHSAN_ZELLE_PERCENT);

function sumLoadAmounts(loads) {
  return (loads || []).reduce((sum, row) => sum + Number(row.amount || 0), 0);
}

function personTotal(p) {
  return Number(p.dt1 || 0) + Number(p.truckStop || 0) + Number(p.googleVoice || 0);
}

function activeMonth() {
  return (
    state.main.months.find((m) => m.id === state.main.activeMonthId) || state.main.months[0]
  );
}

function activePeople() {
  return activeMonth().people;
}

function mainGrandTotal() {
  const people = activePeople();
  return MAIN_PEOPLE.reduce((sum, person) => sum + personTotal(people[person.id]), 0);
}

function mainFieldTotal(field) {
  const people = activePeople();
  return MAIN_PEOPLE.reduce((sum, person) => sum + Number(people[person.id][field] || 0), 0);
}

function nextMonthName() {
  const last = state.main.months[state.main.months.length - 1];
  const idx = MONTH_NAMES.findIndex((n) => n.toLowerCase() === last.name.toLowerCase());
  if (idx === -1) return "January";
  return MONTH_NAMES[(idx + 1) % 12];
}

/* ---------- auth ---------- */
function loadAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS.map((a) => ({ ...a }));
    }
    const parsed = JSON.parse(raw);
    const byId = Object.fromEntries(parsed.map((a) => [a.id, a]));
    return DEFAULT_ACCOUNTS.map((def) => ({ ...def, ...(byId[def.id] || {}) }));
  } catch {
    return DEFAULT_ACCOUNTS.map((a) => ({ ...a }));
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

let accounts = loadAccounts();
let session = null;

try {
  session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
} catch {
  session = null;
}

function setSession(account) {
  session = { id: account.id, email: account.email, name: account.name, role: account.role };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
  session = null;
  localStorage.removeItem(SESSION_KEY);
}

/* ---------- screens ---------- */
const screenLogin = document.getElementById("screen-login");
const screenApp = document.getElementById("screen-app");
const topbarUser = document.getElementById("topbar-user");
const topbarTitle = document.getElementById("topbar-title");
const adminNav = document.getElementById("admin-nav");

let currentDesk = null;

function hideAllViews() {
  [
    "view-admin",
    "view-ceo",
    "view-main",
    "view-zelle",
    "view-asharaib",
    "view-zaid",
    "view-mahsan",
  ].forEach((id) => document.getElementById(id).classList.add("hidden"));
}

function showLogin() {
  currentDesk = null;
  screenApp.classList.remove("active");
  screenLogin.classList.add("active");
  adminNav.classList.add("hidden");
  adminNav.innerHTML = "";
}

function showAppShell() {
  screenLogin.classList.remove("active");
  screenApp.classList.add("active");
  topbarUser.textContent = session?.name || "";
}

function canAccessAllDesks() {
  return session?.role === "admin" || session?.role === "ceo";
}

function renderAdminNav(activeRole) {
  if (!canAccessAllDesks()) {
    adminNav.classList.add("hidden");
    adminNav.innerHTML = "";
    return;
  }
  const tabs = [
    session.role === "admin"
      ? { id: "admin", label: "Admin" }
      : { id: "ceo", label: "CEO" },
    ...DESK_USERS.map((d) => ({ id: d.role, label: d.name })),
  ];
  adminNav.classList.remove("hidden");
  adminNav.innerHTML = tabs
    .map(
      (t) => `
    <button type="button" class="month-tab ${t.id === activeRole ? "active" : ""}" data-desk="${t.id}">
      ${escapeHtml(t.label)}
    </button>`
    )
    .join("");
}

async function enterDesk(role) {
  if (!session) return showLogin();
  await refreshState();
  currentDesk = role;
  showAppShell();
  hideAllViews();
  renderAdminNav(role);

  const titles = {
    admin: "Admin",
    ceo: "CEO",
    main: "Main",
    zelle: "Zelle",
    asharaib: "Asharaib",
    zaid: "Zaid",
    mahsan: "M Ahsan",
  };
  topbarTitle.textContent = titles[role] || "Ops";

  if (role === "admin") {
    document.getElementById("view-admin").classList.remove("hidden");
    renderAdmin();
    return;
  }
  if (role === "ceo") {
    document.getElementById("view-ceo").classList.remove("hidden");
    renderCeo();
    return;
  }
  if (role === "main") {
    document.getElementById("view-main").classList.remove("hidden");
    renderMain();
    return;
  }
  if (role === "zelle") {
    document.getElementById("view-zelle").classList.remove("hidden");
    renderZelle();
    return;
  }
  if (role === "asharaib") {
    document.getElementById("view-asharaib").classList.remove("hidden");
    renderAsharaib();
    return;
  }
  if (role === "zaid") {
    document.getElementById("view-zaid").classList.remove("hidden");
    renderZaid();
    return;
  }
  if (role === "mahsan") {
    document.getElementById("view-mahsan").classList.remove("hidden");
    renderMahsan();
  }
}

async function bootSession() {
  if (!session) return showLogin();
  await refreshState();
  if (session.role === "admin") return enterDesk("admin");
  if (session.role === "ceo") return enterDesk("ceo");
  if (session.role === "asharaib") return enterDesk("asharaib");
  if (session.role === "zaid") return enterDesk("zaid");
  if (session.role === "mahsan") return enterDesk("mahsan");
  showLogin();
}

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const email = form.email.value.trim().toLowerCase();
  const password = form.password.value;
  const error = document.getElementById("login-error");
  const account = accounts.find(
    (a) => a.email.toLowerCase() === email && a.password === password
  );
  if (!account) {
    error.classList.remove("hidden");
    return;
  }
  error.classList.add("hidden");
  setSession(account);
  form.reset();
  bootSession();
});

document.getElementById("btn-logout").addEventListener("click", () => {
  clearSession();
  showLogin();
});

adminNav.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-desk]");
  if (!btn || !canAccessAllDesks()) return;
  enterDesk(btn.dataset.desk);
});

/* password change */
const passwordModal = document.getElementById("password-modal");
const passwordForm = document.getElementById("password-form");
const passwordError = document.getElementById("password-error");

document.getElementById("btn-change-password").addEventListener("click", () => {
  if (!session) return;
  document.getElementById("password-modal-user").textContent = `${session.name} · ${session.email}`;
  passwordError.classList.add("hidden");
  passwordForm.reset();
  passwordModal.classList.remove("hidden");
  passwordModal.setAttribute("aria-hidden", "false");
});

document.getElementById("btn-password-cancel").addEventListener("click", () => {
  passwordModal.classList.add("hidden");
  passwordModal.setAttribute("aria-hidden", "true");
});

passwordForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!session) return;
  const current = passwordForm.current.value;
  const next = passwordForm.next.value;
  const confirm = passwordForm.confirm.value;
  const account = accounts.find((a) => a.id === session.id);
  if (!account || account.password !== current) {
    passwordError.textContent = "Current password is wrong.";
    passwordError.classList.remove("hidden");
    return;
  }
  if (next !== confirm) {
    passwordError.textContent = "New passwords do not match.";
    passwordError.classList.remove("hidden");
    return;
  }
  if (next.length < 6) {
    passwordError.textContent = "New password must be at least 6 characters.";
    passwordError.classList.remove("hidden");
    return;
  }
  accounts = accounts.map((a) => (a.id === session.id ? { ...a, password: next } : a));
  saveAccounts(accounts);
  passwordModal.classList.add("hidden");
  passwordModal.setAttribute("aria-hidden", "true");
  alert("Password updated.");
});

/* ---------- ADMIN / CEO ---------- */
function zelleSnapshot() {
  const ashZelle = sumLoadField(state.asharaib.loads, calcAsh, "zelleAmount");
  const zaidZelle = sumLoadField(state.zaid.loads, calcZaid, "zelleAmount");
  const ashRemain = sumLoadField(state.asharaib.loads, calcAsh, "clientPayment");
  const zaidRemain = sumLoadField(state.zaid.loads, calcZaid, "clientPayment");
  return {
    ashAmount: sumLoadAmounts(state.asharaib.loads),
    zaidAmount: sumLoadAmounts(state.zaid.loads),
    ahsanAmount: sumLoadAmounts(state.mahsanLoads.loads),
    ashZelle,
    zaidZelle,
    totalZelle: ashZelle + zaidZelle,
    ashRemain,
    zaidRemain,
    totalRemain: ashRemain + zaidRemain,
    mainTotal: mainGrandTotal(),
  };
}

function renderAdmin() {
  const s = zelleSnapshot();
  document.getElementById("admin-summary").innerHTML = `
    <div class="stat"><span class="label">Main payments</span><span class="value">${money(s.mainTotal)}</span></div>
    <div class="stat"><span class="label">Total Zelle</span><span class="value">${money(s.totalZelle)}</span></div>
    <div class="stat"><span class="label">Total remaining</span><span class="value">${money(s.totalRemain)}</span></div>
    <div class="stat total"><span class="label">All load amounts</span><span class="value">${money(s.ashAmount + s.zaidAmount + s.ahsanAmount)}</span></div>
  `;

  document.getElementById("admin-desk-grid").innerHTML = DESK_USERS.map(
    (u) => `
    <button type="button" class="user-card role-${u.role}" data-desk="${u.role}">
      <span class="user-role">${u.name}</span>
      <span class="user-name">${u.name}</span>
      <span class="user-hint">${u.hint}</span>
    </button>`
  ).join("");

  document.getElementById("admin-zelle").innerHTML = `
    <div class="detail-card"><span class="label">Asharaib 8%</span><strong>${money(s.ashZelle)}</strong></div>
    <div class="detail-card"><span class="label">Zaid 5%</span><strong>${money(s.zaidZelle)}</strong></div>
    <div class="detail-card highlight"><span class="label">Total Zelle</span><strong>${money(s.totalZelle)}</strong></div>
  `;

  document.getElementById("admin-loads").innerHTML = `
    <div class="detail-card"><span class="label">Asharaib</span><strong>${money(s.ashAmount)}</strong></div>
    <div class="detail-card"><span class="label">Zaid</span><strong>${money(s.zaidAmount)}</strong></div>
    <div class="detail-card"><span class="label">M Ahsan</span><strong>${money(s.ahsanAmount)}</strong></div>
  `;
}

document.getElementById("admin-desk-grid").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-desk]");
  if (!btn || session?.role !== "admin") return;
  enterDesk(btn.dataset.desk);
});

document.getElementById("btn-refresh-admin").addEventListener("click", async () => {
  await refreshState();
  renderAdmin();
});

document.getElementById("btn-refresh-ceo").addEventListener("click", async () => {
  await refreshState();
  renderCeo();
});

function renderCeo() {
  const s = zelleSnapshot();
  const month = activeMonth();
  document.getElementById("ceo-summary").innerHTML = `
    <div class="stat"><span class="label">Month</span><span class="value" style="font-size:1.2rem">${escapeHtml(month.name)}</span></div>
    <div class="stat"><span class="label">Main total</span><span class="value">${money(s.mainTotal)}</span></div>
    <div class="stat"><span class="label">Zelle cut</span><span class="value">${money(s.totalZelle)}</span></div>
    <div class="stat total"><span class="label">Remaining</span><span class="value">${money(s.totalRemain)}</span></div>
  `;

  document.getElementById("ceo-main-body").innerHTML = MAIN_PEOPLE.map((person) => {
    const p = month.people[person.id];
    return `
      <tr>
        <th scope="row" class="sticky-name">${person.name}</th>
        <td>${money(p.dt1)}</td>
        <td>${money(p.truckStop)}</td>
        <td>${money(p.googleVoice)}</td>
        <td class="row-total">${money(personTotal(p))}</td>
      </tr>`;
  }).join("");

  document.getElementById("ceo-zelle").innerHTML = `
    <div class="detail-card"><span class="label">Asharaib 8%</span><strong>${money(s.ashZelle)}</strong></div>
    <div class="detail-card"><span class="label">Zaid 5%</span><strong>${money(s.zaidZelle)}</strong></div>
    <div class="detail-card"><span class="label">Asharaib remaining</span><strong>${money(s.ashRemain)}</strong></div>
    <div class="detail-card"><span class="label">Zaid remaining</span><strong>${money(s.zaidRemain)}</strong></div>
    <div class="detail-card highlight"><span class="label">Total remaining</span><strong>${money(s.totalRemain)}</strong></div>
  `;

  document.getElementById("ceo-loads").innerHTML = `
    <div class="detail-card"><span class="label">Asharaib loads</span><strong>${money(s.ashAmount)}</strong></div>
    <div class="detail-card"><span class="label">Zaid loads</span><strong>${money(s.zaidAmount)}</strong></div>
    <div class="detail-card"><span class="label">M Ahsan loads</span><strong>${money(s.ahsanAmount)}</strong></div>
    <div class="detail-card highlight"><span class="label">All loads</span><strong>${money(s.ashAmount + s.zaidAmount + s.ahsanAmount)}</strong></div>
  `;
}

/* ---------- ASHARAIB ---------- */
const ashForm = document.getElementById("ash-form");

function updateAshLive() {
  const c = calcAsh(ashForm.amount.value);
  document.getElementById("ash-live").innerHTML = `
    <div class="stat"><span class="label">Amount</span><span class="value">${money(c.amount)}</span></div>
    <div class="stat"><span class="label">Zelle 8%</span><span class="value">${money(c.zelleAmount)}</span></div>
    <div class="stat"><span class="label">Total</span><span class="value">${money(c.total)}</span></div>
    <div class="stat total"><span class="label">Client payment</span><span class="value">${money(c.clientPayment)}</span><span class="sub">After removing 8%</span></div>
  `;
}

function renderAsharaib() {
  updateAshLive();
  const tbody = document.getElementById("ash-body");
  const loads = state.asharaib.loads;

  if (!loads.length) {
    tbody.innerHTML = `<tr><td colspan="9" style="color:var(--sand-dim)">No loads yet.</td></tr>`;
  } else {
    tbody.innerHTML = loads
      .map((row, i) => {
        const c = calcAsh(row.amount);
        return `
      <tr>
        <td>${i + 1}</td>
        <td>${escapeHtml(row.pickup)}</td>
        <td>${escapeHtml(row.dropoff)}</td>
        <td>${escapeHtml(row.mc)}</td>
        <td>${money(c.amount)}</td>
        <td>${money(c.zelleAmount)}</td>
        <td>${money(c.total)}</td>
        <td>${money(c.clientPayment)}</td>
        <td><button type="button" class="btn tiny" data-ash-del="${row.id}">Delete</button></td>
      </tr>`;
      })
      .join("");
  }

  const sumAmount = loads.reduce((s, r) => s + Number(r.amount || 0), 0);
  const sumZelle = loads.reduce((s, r) => s + calcAsh(r.amount).zelleAmount, 0);
  const sumClient = loads.reduce((s, r) => s + calcAsh(r.amount).clientPayment, 0);

  document.getElementById("ash-foot").innerHTML = `
    <div class="detail-card">
      <span class="label">Total amount</span>
      <strong>${money(sumAmount)}</strong>
    </div>
    <div class="detail-card">
      <span class="label">Zelle 8%</span>
      <strong>${money(sumZelle)}</strong>
    </div>
    <div class="detail-card highlight">
      <span class="label">Client payment</span>
      <strong>${money(sumClient)}</strong>
    </div>
  `;
}

ashForm.amount.addEventListener("input", updateAshLive);

ashForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const c = calcAsh(ashForm.amount.value);
  state.asharaib.loads.push({
    id: crypto.randomUUID(),
    pickup: ashForm.pickup.value.trim(),
    dropoff: ashForm.dropoff.value.trim(),
    mc: ashForm.mc.value.trim(),
    amount: c.amount,
    zellePercent: ASH_ZELLE_PERCENT,
  });
  ashForm.pickup.value = "";
  ashForm.dropoff.value = "";
  ashForm.mc.value = "";
  ashForm.amount.value = "";
  saveState(state);
  renderAsharaib();
});

document.getElementById("ash-body").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-ash-del]");
  if (!btn) return;
  state.asharaib.loads = state.asharaib.loads.filter((row) => row.id !== btn.dataset.ashDel);
  saveState(state);
  renderAsharaib();
});

document.getElementById("btn-clear-ash").addEventListener("click", () => {
  if (!state.asharaib.loads.length) return;
  if (!confirm("Clear all Asharaib loads?")) return;
  state.asharaib.loads = [];
  saveState(state);
  renderAsharaib();
});

/* ---------- ZAID ---------- */
const zaidForm = document.getElementById("zaid-form");

function updateZaidLive() {
  const c = calcZaid(zaidForm.amount.value);
  document.getElementById("zaid-live").innerHTML = `
    <div class="stat"><span class="label">Amount</span><span class="value">${money(c.amount)}</span></div>
    <div class="stat"><span class="label">Zelle 5%</span><span class="value">${money(c.zelleAmount)}</span></div>
    <div class="stat"><span class="label">Total</span><span class="value">${money(c.total)}</span></div>
    <div class="stat total"><span class="label">Client payment</span><span class="value">${money(c.clientPayment)}</span><span class="sub">After removing 5%</span></div>
  `;
}

function renderZaid() {
  updateZaidLive();
  const tbody = document.getElementById("zaid-body");
  const loads = state.zaid.loads;

  if (!loads.length) {
    tbody.innerHTML = `<tr><td colspan="9" style="color:var(--sand-dim)">No loads yet.</td></tr>`;
  } else {
    tbody.innerHTML = loads
      .map((row, i) => {
        const c = calcZaid(row.amount);
        return `
      <tr>
        <td>${i + 1}</td>
        <td>${escapeHtml(row.pickup)}</td>
        <td>${escapeHtml(row.dropoff)}</td>
        <td>${escapeHtml(row.mc)}</td>
        <td>${money(c.amount)}</td>
        <td>${money(c.zelleAmount)}</td>
        <td>${money(c.total)}</td>
        <td>${money(c.clientPayment)}</td>
        <td><button type="button" class="btn tiny" data-zaid-del="${row.id}">Delete</button></td>
      </tr>`;
      })
      .join("");
  }

  const sumAmount = loads.reduce((s, r) => s + Number(r.amount || 0), 0);
  const sumZelle = loads.reduce((s, r) => s + calcZaid(r.amount).zelleAmount, 0);
  const sumClient = loads.reduce((s, r) => s + calcZaid(r.amount).clientPayment, 0);

  document.getElementById("zaid-foot").innerHTML = `
    <div class="detail-card">
      <span class="label">Total amount</span>
      <strong>${money(sumAmount)}</strong>
    </div>
    <div class="detail-card">
      <span class="label">Zelle 5%</span>
      <strong>${money(sumZelle)}</strong>
    </div>
    <div class="detail-card highlight">
      <span class="label">Client payment</span>
      <strong>${money(sumClient)}</strong>
    </div>
  `;
}

zaidForm.amount.addEventListener("input", updateZaidLive);

zaidForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const c = calcZaid(zaidForm.amount.value);
  state.zaid.loads.push({
    id: crypto.randomUUID(),
    pickup: zaidForm.pickup.value.trim(),
    dropoff: zaidForm.dropoff.value.trim(),
    mc: zaidForm.mc.value.trim(),
    amount: c.amount,
    zellePercent: ZAID_ZELLE_PERCENT,
  });
  zaidForm.pickup.value = "";
  zaidForm.dropoff.value = "";
  zaidForm.mc.value = "";
  zaidForm.amount.value = "";
  saveState(state);
  renderZaid();
});

document.getElementById("zaid-body").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-zaid-del]");
  if (!btn) return;
  state.zaid.loads = state.zaid.loads.filter((row) => row.id !== btn.dataset.zaidDel);
  saveState(state);
  renderZaid();
});

document.getElementById("btn-clear-zaid").addEventListener("click", () => {
  if (!state.zaid.loads.length) return;
  if (!confirm("Clear all Zaid loads?")) return;
  state.zaid.loads = [];
  saveState(state);
  renderZaid();
});

/* ---------- M AHSAN ---------- */
const mahsanForm = document.getElementById("mahsan-form");

function updateMahsanLive() {
  const c = calcMahsan(mahsanForm.amount.value);
  document.getElementById("mahsan-live").innerHTML = `
    <div class="stat"><span class="label">Amount</span><span class="value">${money(c.amount)}</span></div>
    <div class="stat"><span class="label">Zelle 0%</span><span class="value">${money(c.zelleAmount)}</span></div>
    <div class="stat"><span class="label">Total</span><span class="value">${money(c.total)}</span></div>
    <div class="stat total"><span class="label">Client payment</span><span class="value">${money(c.clientPayment)}</span><span class="sub">Zelle 0%</span></div>
  `;
}

function renderMahsan() {
  updateMahsanLive();
  const tbody = document.getElementById("mahsan-body");
  const loads = state.mahsanLoads.loads;

  if (!loads.length) {
    tbody.innerHTML = `<tr><td colspan="9" style="color:var(--sand-dim)">No loads yet.</td></tr>`;
  } else {
    tbody.innerHTML = loads
      .map((row, i) => {
        const c = calcMahsan(row.amount);
        return `
      <tr>
        <td>${i + 1}</td>
        <td>${escapeHtml(row.pickup)}</td>
        <td>${escapeHtml(row.dropoff)}</td>
        <td>${escapeHtml(row.mc)}</td>
        <td>${money(c.amount)}</td>
        <td>${money(c.zelleAmount)}</td>
        <td>${money(c.total)}</td>
        <td>${money(c.clientPayment)}</td>
        <td><button type="button" class="btn tiny" data-mahsan-del="${row.id}">Delete</button></td>
      </tr>`;
      })
      .join("");
  }

  const sumAmount = loads.reduce((s, r) => s + Number(r.amount || 0), 0);
  const sumZelle = loads.reduce((s, r) => s + calcMahsan(r.amount).zelleAmount, 0);
  const sumClient = loads.reduce((s, r) => s + calcMahsan(r.amount).clientPayment, 0);

  document.getElementById("mahsan-foot").innerHTML = `
    <div class="detail-card">
      <span class="label">Total amount</span>
      <strong>${money(sumAmount)}</strong>
    </div>
    <div class="detail-card">
      <span class="label">Zelle 0%</span>
      <strong>${money(sumZelle)}</strong>
    </div>
    <div class="detail-card highlight">
      <span class="label">Client payment</span>
      <strong>${money(sumClient)}</strong>
    </div>
  `;
}

mahsanForm.amount.addEventListener("input", updateMahsanLive);

mahsanForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const c = calcMahsan(mahsanForm.amount.value);
  state.mahsanLoads.loads.push({
    id: crypto.randomUUID(),
    pickup: mahsanForm.pickup.value.trim(),
    dropoff: mahsanForm.dropoff.value.trim(),
    mc: mahsanForm.mc.value.trim(),
    amount: c.amount,
    zellePercent: MAHSAN_ZELLE_PERCENT,
  });
  mahsanForm.pickup.value = "";
  mahsanForm.dropoff.value = "";
  mahsanForm.mc.value = "";
  mahsanForm.amount.value = "";
  saveState(state);
  renderMahsan();
});

document.getElementById("mahsan-body").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-mahsan-del]");
  if (!btn) return;
  state.mahsanLoads.loads = state.mahsanLoads.loads.filter((row) => row.id !== btn.dataset.mahsanDel);
  saveState(state);
  renderMahsan();
});

document.getElementById("btn-clear-mahsan").addEventListener("click", () => {
  if (!state.mahsanLoads.loads.length) return;
  if (!confirm("Clear all M Ahsan loads?")) return;
  state.mahsanLoads.loads = [];
  saveState(state);
  renderMahsan();
});

/* ---------- MAIN ---------- */
function renderMainTotalsStrip() {
  document.getElementById("main-expenses").innerHTML = `
    <div class="stat"><span class="label">All DAT1</span><span class="value">${money(mainFieldTotal("dt1"))}</span></div>
    <div class="stat"><span class="label">All Truck Stop</span><span class="value">${money(mainFieldTotal("truckStop"))}</span></div>
    <div class="stat"><span class="label">All Google Voice</span><span class="value">${money(mainFieldTotal("googleVoice"))}</span></div>
    <div class="stat total"><span class="label">Grand total</span><span class="value">${money(mainGrandTotal())}</span></div>
  `;
}

function renderMainFoot() {
  document.getElementById("main-foot").innerHTML = `
    <tr class="totals-row">
      <th scope="row" class="sticky-name">Total</th>
      <td>${money(mainFieldTotal("dt1"))}</td>
      <td>${money(mainFieldTotal("truckStop"))}</td>
      <td>${money(mainFieldTotal("googleVoice"))}</td>
      <td class="row-total">${money(mainGrandTotal())}</td>
    </tr>
  `;
}

function renderMain() {
  const month = activeMonth();
  const people = month.people;

  document.getElementById("main-month-heading").textContent = month.name;

  document.getElementById("month-tabs").innerHTML = state.main.months
    .map(
      (m) => `
      <button type="button" class="month-tab ${m.id === month.id ? "active" : ""}" data-month="${m.id}">
        ${escapeHtml(m.name)}
      </button>`
    )
    .join("");

  renderMainTotalsStrip();

  document.getElementById("main-sections").innerHTML = MAIN_PEOPLE.map((person) => {
    const p = people[person.id];
    return `
      <tr data-person="${person.id}">
        <th scope="row" class="sticky-name">${person.name}</th>
        <td><input type="number" name="dt1" min="0" step="0.01" value="${p.dt1}" /></td>
        <td><input type="number" name="truckStop" min="0" step="0.01" value="${p.truckStop}" /></td>
        <td><input type="number" name="googleVoice" min="0" step="0.01" value="${p.googleVoice}" /></td>
        <td class="row-total">${money(personTotal(p))}</td>
      </tr>
    `;
  }).join("");

  renderMainFoot();
}

function readMainSheetIntoState() {
  const people = activePeople();
  document.querySelectorAll("#main-sections tr[data-person]").forEach((row) => {
    const id = row.dataset.person;
    people[id] = {
      dt1: Number(row.querySelector('[name="dt1"]').value || 0),
      truckStop: Number(row.querySelector('[name="truckStop"]').value || 0),
      googleVoice: Number(row.querySelector('[name="googleVoice"]').value || 0),
    };
  });
}

document.getElementById("main-sections").addEventListener("input", () => {
  readMainSheetIntoState();
  renderMainTotalsStrip();
  renderMainFoot();
  document.querySelectorAll("#main-sections tr[data-person]").forEach((row) => {
    const id = row.dataset.person;
    row.querySelector(".row-total").textContent = money(personTotal(activePeople()[id]));
  });
});

document.getElementById("btn-save-main").addEventListener("click", () => {
  readMainSheetIntoState();
  saveState(state);
  renderMain();
});

document.getElementById("month-tabs").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-month]");
  if (!btn) return;
  readMainSheetIntoState();
  state.main.activeMonthId = btn.dataset.month;
  saveState(state);
  renderMain();
});

document.getElementById("btn-add-month").addEventListener("click", () => {
  readMainSheetIntoState();
  const name = nextMonthName();
  const id = `${name.toLowerCase()}-${Date.now()}`;
  state.main.months.push({
    id,
    name,
    people: emptyPeopleSheet(),
  });
  state.main.activeMonthId = id;
  saveState(state);
  renderMain();
});

/* ---------- ZELLE ---------- */
function sumLoadField(loads, calcFn, field) {
  return (loads || []).reduce((sum, row) => sum + Number(calcFn(row.amount)[field] || 0), 0);
}

function renderZelle() {
  const ashAmount = sumLoadAmounts(state.asharaib.loads);
  const zaidAmount = sumLoadAmounts(state.zaid.loads);
  const ashZelle = sumLoadField(state.asharaib.loads, calcAsh, "zelleAmount");
  const zaidZelle = sumLoadField(state.zaid.loads, calcZaid, "zelleAmount");
  const ashRemain = sumLoadField(state.asharaib.loads, calcAsh, "clientPayment");
  const zaidRemain = sumLoadField(state.zaid.loads, calcZaid, "clientPayment");
  const totalZelle = ashZelle + zaidZelle;
  const totalRemain = ashRemain + zaidRemain;
  const totalAmount = ashAmount + zaidAmount;

  document.getElementById("zelle-summary").innerHTML = `
    <div class="stat"><span class="label">Asharaib total</span><span class="value">${money(ashAmount)}</span><span class="sub">Zelle 8% ${money(ashZelle)}</span></div>
    <div class="stat"><span class="label">Zaid total</span><span class="value">${money(zaidAmount)}</span><span class="sub">Zelle 5% ${money(zaidZelle)}</span></div>
    <div class="stat"><span class="label">Total Zelle</span><span class="value">${money(totalZelle)}</span></div>
    <div class="stat total"><span class="label">Total remaining</span><span class="value">${money(totalRemain)}</span><span class="sub">Of ${money(totalAmount)}</span></div>
  `;

  document.getElementById("zelle-cut-detail").innerHTML = `
    <div class="detail-card">
      <span class="label">Asharaib Zelle 8%</span>
      <strong>${money(ashZelle)}</strong>
    </div>
    <div class="detail-card">
      <span class="label">Zaid Zelle 5%</span>
      <strong>${money(zaidZelle)}</strong>
    </div>
    <div class="detail-card highlight">
      <span class="label">Total Zelle</span>
      <strong>${money(totalZelle)}</strong>
    </div>
  `;

  document.getElementById("zelle-remain-detail").innerHTML = `
    <div class="detail-card">
      <span class="label">Asharaib remaining</span>
      <strong>${money(ashRemain)}</strong>
    </div>
    <div class="detail-card">
      <span class="label">Zaid remaining</span>
      <strong>${money(zaidRemain)}</strong>
    </div>
    <div class="detail-card highlight">
      <span class="label">Total remaining</span>
      <strong>${money(totalRemain)}</strong>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function refreshOpenConsole() {
  if (!session || !currentDesk) return;
  await refreshState();
  if (currentDesk === "admin") renderAdmin();
  else if (currentDesk === "ceo") renderCeo();
  else if (currentDesk === "zelle") renderZelle();
  else if (currentDesk === "asharaib") renderAsharaib();
  else if (currentDesk === "zaid") renderZaid();
  else if (currentDesk === "mahsan") renderMahsan();
  else if (currentDesk === "main") renderMain();
}

window.addEventListener("focus", () => {
  void refreshOpenConsole();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  void refreshOpenConsole();
});

// Keep consoles fresh while open
setInterval(() => {
  if (!session) return;
  if (currentDesk === "admin" || currentDesk === "ceo" || currentDesk === "zelle") {
    void refreshOpenConsole();
  }
}, 8000);

bootSession();
