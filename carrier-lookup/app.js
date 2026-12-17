const form = document.getElementById("lookup-form");
const typeInput = document.getElementById("search-type");
const queryInput = document.getElementById("search-query");
const submitBtn = document.getElementById("search-btn");
const guide = document.getElementById("guide");
const results = document.getElementById("results");

const placeholders = {
  usdot: "Enter 7-8 digit USDOT number (e.g. 4144337)...",
  mc: "Enter MC / docket number (e.g. 1409700)...",
  name: "Enter registered legal name or DBA...",
};

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));
}

function money(value) {
  const amount = Number(value);
  if (!amount) return "None reported";
  return amount.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

function setLoading(loading) {
  submitBtn.disabled = loading || !queryInput.value.trim();
  submitBtn.innerHTML = loading
    ? '<span class="spinner"></span> Querying Motus...'
    : `${window.FFT_ICON ? window.FFT_ICON("search") : ""} Search Motus`;
}

function address(data, prefix) {
  const line1 = data[`${prefix}Address`];
  const city = [data[`${prefix}City`], data[`${prefix}State`]].filter(Boolean).join(", ");
  const line2 = [city, data[`${prefix}Zip`]].filter(Boolean).join(" ");
  if (!line1 && !line2) return "Not reported";
  return `${esc(line1)}${line2 ? `<br>${esc(line2)}` : ""}`;
}

function renderCarrier(data, source) {
  const active = /active/i.test(data.operatingStatus) || /active/i.test(data.authorityStatus);
  const when = new Date(data.retrievedAt || Date.now()).toLocaleString();
  const cargo = (data.cargoCarried || []).map((item) => `<span class="chip">${esc(item)}</span>`).join("") || "<span class=\"chip\">Not listed</span>";
  const ops = (data.operationClassification || []).map((item) => `<span class="chip">${esc(item)}</span>`).join("") || `<span class="chip">${esc(data.entityType || "Motor carrier")}</span>`;
  const liability = data.bipdInsuranceOnFile ? money(data.bipdInsuranceOnFile) : "Confirm on Motus";
  guide.hidden = true;
  results.hidden = false;
  results.innerHTML = `
    <article class="result-card">
      <div class="result-top">
        <div class="result-kicker">${esc(data.entityType || "Motor carrier")}</div>
        <div class="result-title-row">
          <div>
            <div class="meta-label">USDOT Motus record</div>
            <h2>${esc(data.legalName)}</h2>
          </div>
          <div class="pill ${active ? "" : "bad"}">${active ? "Active USDOT authority" : "Authority check"}</div>
        </div>
        <div class="stat-grid">
          <div class="stat"><span>USDOT Number</span><strong>${esc(data.usdotNumber || "—")}</strong></div>
          <div class="stat"><span>MC / Docket Number</span><strong>${esc(data.mcNumber || "None listed")}</strong></div>
          <div class="stat"><span>Motus Authority</span><strong>${esc(data.authorityStatus || "—")}</strong></div>
          <div class="stat"><span>Liability Coverage</span><strong>${esc(liability)}</strong></div>
        </div>
      </div>
      <div class="result-body">
        <div class="info-grid">
          <div class="info"><span>Operating Authority Type</span><strong>${esc(data.entityType || "—")}</strong></div>
          <div class="info"><span>Federal Status</span><strong>${esc(data.operatingStatus || "—")}</strong></div>
          <div class="info"><span>Safety &amp; Compliance</span><strong>${esc(data.safetyRating || "Not Rated")}</strong></div>
        </div>
        <div class="addr-grid">
          <div class="addr"><strong>PHYSICAL ADDRESS</strong><div>${address(data, "physical")}</div></div>
          <div class="addr"><strong>MAILING ADDRESS</strong><div>${address(data, "mailing")}</div></div>
        </div>
        <div class="ins-grid">
          <div class="ins">
            <strong>BIPD INSURANCE (LIABILITY)</strong>
            <div class="ins-row"><span>Required on file</span><b>${data.bipdInsuranceRequired ? money(data.bipdInsuranceRequired) : "See Motus filing"}</b></div>
            <div class="ins-row"><span>Verified on file</span><b>${data.bipdInsuranceOnFile ? money(data.bipdInsuranceOnFile) : "Not in SAFER snapshot"}</b></div>
          </div>
          <div class="ins">
            <strong>CARGO INSURANCE</strong>
            <div class="ins-row"><span>Required status</span><b>${data.cargoInsuranceRequired ? money(data.cargoInsuranceRequired) : "Not mandated"}</b></div>
            <div class="ins-row"><span>Verified on file</span><b>${data.cargoInsuranceOnFile ? money(data.cargoInsuranceOnFile) : "None reported"}</b></div>
          </div>
        </div>
        <div>
          <div class="meta-label">Operation classification</div>
          <div class="chips">${ops}</div>
        </div>
        <div>
          <div class="meta-label">Authorized cargo types</div>
          <div class="chips">${cargo}</div>
        </div>
      </div>
      <div class="result-foot">
        <div>Sourced via ${esc(source || "USDOT Motus")}: ${esc(when)}</div>
        <a class="btn" href="register.html?dot=${encodeURIComponent(data.usdotNumber || "")}&name=${encodeURIComponent(data.legalName || "")}">Onboard This Carrier</a>
      </div>
    </article>
    <p class="disclaimer">Data is read from public FMCSA SAFER company snapshots, the same records published through the federal Motus system (<a class="inline-link" href="${esc(data.motusUrl || "https://motus.dot.gov")}" target="_blank" rel="noreferrer">motus.dot.gov</a>). This tool is for informational coordination only. It is not a legal endorsement, credit check, or regulatory approval. Confirm authority and insurance on Motus before you sign a dispatch agreement.</p>`;
  results.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderList(list) {
  guide.hidden = true;
  results.hidden = false;
  results.innerHTML = `
    <article class="result-card list-card">
      <div class="result-top">
        <div class="result-kicker">Multiple matches</div>
        <h2>Choose a carrier</h2>
        <p class="muted">${list.length} public records matched that name. Open one to load the full Motus snapshot.</p>
      </div>
      ${list.map((item) => `
        <button class="list-row" type="button" data-dot="${esc(item.usdotNumber)}">
          <span><b>${esc(item.legalName)}</b><span>USDOT ${esc(item.usdotNumber)}</span></span>
          <span>${esc(item.location || "")}</span>
        </button>`).join("")}
    </article>`;
  results.querySelectorAll("[data-dot]").forEach((button) => {
    button.addEventListener("click", () => {
      typeInput.value = "usdot";
      queryInput.value = button.dataset.dot;
      queryInput.placeholder = placeholders.usdot;
      form.requestSubmit();
    });
  });
}

async function search(event) {
  event.preventDefault();
  const query = queryInput.value.trim();
  if (!query) return;
  setLoading(true);
  results.hidden = true;
  try {
    const response = await fetch("/api/carrier-lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ searchType: typeInput.value, query }),
    });
    const payload = await response.json();
    if (!payload.success) {
      guide.hidden = false;
      results.hidden = false;
      results.innerHTML = `<div class="error">${esc(payload.error || "No record found.")}</div>`;
      return;
    }
    if (payload.results) renderList(payload.results);
    else renderCarrier(payload.data, payload.source);
  } catch (error) {
    guide.hidden = false;
    results.hidden = false;
    results.innerHTML = `<div class="error">The federal carrier database did not respond. Try the search again.</div>`;
  } finally {
    setLoading(false);
  }
}

typeInput.addEventListener("change", () => {
  queryInput.placeholder = placeholders[typeInput.value] || placeholders.usdot;
  queryInput.value = "";
  setLoading(false);
});
queryInput.addEventListener("input", () => setLoading(false));
form.addEventListener("submit", search);
setLoading(false);
