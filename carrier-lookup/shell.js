const NAV = [
  ["home.html", "Home", "home"],
  ["services.html", "Services", "services"],
  ["pricing.html", "Pricing", "pricing"],
  ["register.html", "Registration", "register"],
  ["privacy.html", "Privacy Policy", "privacy"],
  ["terms.html", "Terms", "terms"],
  ["contact.html", "Contact", "contact"],
];

const SERVICE_LINKS = [
  ["services.html", "All Services"],
  ["box-truck.html", "Box Truck Dispatch"],
  ["hotshot.html", "Hotshot Dispatch"],
  ["dry-van.html", "Dry Van Dispatch"],
  ["reefer.html", "Reefer Dispatch"],
  ["flatbed.html", "Flatbed Dispatch"],
  ["power-only.html", "Power Only Dispatch"],
  ["conestoga.html", "Conestoga Dispatch"],
  ["step-deck.html", "Step Deck Dispatch"],
  ["index.html", "Carrier Lookup Tool"],
  ["calculator.html", "Weekly Earnings Calculator"],
];

function icon(name) {
  const paths = {
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    phone: '<path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    chev: '<path d="m6 9 6 6 6-6"/>',
  };
  return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
}

function header() {
  const page = document.body.dataset.page || "";
  return `
    <a class="skip" href="#main">Skip to main content</a>
    <div class="announce">
      <div class="announce-inner">
        <div style="position:relative">
          <button class="theme-btn" id="theme-btn" type="button" aria-expanded="false">${icon("monitor")} <span id="theme-label">System</span> ${icon("chev")}</button>
          <div class="theme-pop" id="theme-pop">
            <button type="button" data-theme="light">Light</button>
            <button type="button" data-theme="dark">Dark</button>
            <button type="button" data-theme="system">System</button>
          </div>
        </div>
        <div class="announce-center">Now accepting carrier registrations — <a class="announce-link" href="register.html">Start your onboarding today</a></div>
        <a class="phone-link" href="tel:12672234683">${icon("phone")} <span>(267) 223-4683</span><span class="desk-only">| 24/7 Dispatch</span></a>
      </div>
    </div>
    <header class="site-header">
      <div class="wrap header-inner">
        <a class="brand" href="home.html" aria-label="AZ Expedite LLC — Home">
          <img src="logo-mark.png" alt="" />
          <div class="brand-name"><span>AZ Expedite</span><span>LLC</span></div>
        </a>
        <nav class="nav" aria-label="Main navigation">
          <a href="home.html" class="${page === "home" ? "active" : ""}">Home</a>
          <div class="nav-drop">
            <button type="button">Services ${icon("chev")}</button>
            <div class="nav-menu">
              ${SERVICE_LINKS.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}
            </div>
          </div>
          ${NAV.filter((item) => !["home", "services"].includes(item[2])).map(([href, label, id]) => `<a href="${href}" class="${page === id ? "active" : ""}">${label}</a>`).join("")}
        </nav>
        <a class="btn" href="register.html">Register Your Truck</a>
        <button class="menu-toggle" id="menu-toggle" type="button" aria-label="Open menu">${icon("menu")}</button>
      </div>
      <div class="mobile-panel" id="mobile-panel">
        ${NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}
        ${SERVICE_LINKS.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}
        <a href="register.html">Register Your Truck</a>
      </div>
    </header>`;
}

function footer() {
  const col = (title, links) => `
    <div>
      <h3>${title}</h3>
      <ul>${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")}</ul>
    </div>`;
  return `
    <footer class="site-footer">
      <div class="wrap foot-grid">
        <div class="foot-brand">
          <a class="brand" href="home.html" aria-label="AZ Expedite LLC">
            <img src="logo-mark.png" alt="" />
            <div class="brand-name"><span>AZ Expedite</span><span>LLC</span></div>
          </a>
          <p>AZ Expedite LLC helps owner-operators and motor carriers find suitable freight, negotiate competitive rates, coordinate paperwork, and manage day-to-day dispatch.</p>
          <a class="contact-line" href="mailto:kevinrichard.dispatch@gmail.com">${icon("mail")} kevinrichard.dispatch@gmail.com</a>
          <a class="contact-line" href="tel:12672234683">${icon("phone")} (267) 223-4683</a>
        </div>
        ${col("Services", [
          ["services.html", "All Services"],
          ["box-truck.html", "Box Truck"],
          ["hotshot.html", "Hotshot"],
          ["dry-van.html", "Dry Van"],
          ["reefer.html", "Reefer"],
          ["flatbed.html", "Flatbed"],
          ["power-only.html", "Power Only"],
          ["conestoga.html", "Conestoga"],
          ["step-deck.html", "Step Deck"],
        ])}
        ${col("Company", [
          ["about.html", "About Us"],
          ["how.html", "How It Works"],
          ["pricing.html", "Pricing"],
          ["faq.html", "FAQ"],
          ["contact.html", "Contact"],
        ])}
        ${col("Tools", [
          ["register.html", "Carrier Registration"],
          ["index.html", "Carrier Lookup"],
          ["calculator.html", "Earnings Calculator"],
          ["register.html", "Carrier Onboarding"],
          ["sms.html", "SMS Consent Form"],
        ])}
        ${col("Legal", [
          ["privacy.html", "Privacy Policy"],
          ["terms.html", "Terms & Conditions"],
          ["sms.html", "SMS Consent Policy"],
          ["agreement.html", "Dispatch Agreement"],
        ])}
      </div>
      <div class="wrap legal-bar">
        <span>© ${new Date().getFullYear()} AZ Expedite LLC. All rights reserved.</span>
        <span>Dispatch coordination services. Not a freight brokerage.</span>
      </div>
    </footer>`;
}

function applyTheme(mode) {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = mode === "dark" || (mode === "system" && systemDark);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.theme = mode;
  const label = document.getElementById("theme-label");
  if (label) label.textContent = mode[0].toUpperCase() + mode.slice(1);
  document.querySelectorAll("#theme-pop button").forEach((button) => {
    button.classList.toggle("active", button.dataset.theme === mode);
  });
}

function mountShell() {
  const top = document.getElementById("top");
  const bottom = document.getElementById("bottom");
  if (top) top.innerHTML = header();
  if (bottom) bottom.innerHTML = footer();

  const stored = localStorage.getItem("fft-theme") || "dark";
  applyTheme(stored);

  const themeBtn = document.getElementById("theme-btn");
  const themePop = document.getElementById("theme-pop");
  themeBtn?.addEventListener("click", () => {
    const open = themePop.classList.toggle("open");
    themeBtn.setAttribute("aria-expanded", String(open));
  });
  themePop?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-theme]");
    if (!button) return;
    localStorage.setItem("fft-theme", button.dataset.theme);
    applyTheme(button.dataset.theme);
    themePop.classList.remove("open");
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest("#theme-btn") && !event.target.closest("#theme-pop")) {
      themePop?.classList.remove("open");
    }
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if ((localStorage.getItem("fft-theme") || "dark") === "system") applyTheme("system");
  });

  document.getElementById("menu-toggle")?.addEventListener("click", () => {
    document.getElementById("mobile-panel")?.classList.toggle("open");
  });
}

document.addEventListener("DOMContentLoaded", mountShell);
window.FFT_ICON = icon;
