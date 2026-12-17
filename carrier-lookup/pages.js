function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));
}

function feeNote(fee) {
  const sample = fee === 10 ? 100 : 50;
  return `${fee}% dispatch fee on eligible gross revenue. Example: a $1,000 load = $${sample} fee.`;
}

function servicePage(eq) {
  return `
    <section class="page-card">
      <div class="kicker">${esc(eq.kicker)}</div>
      <h1>${esc(eq.title)}</h1>
      <p class="muted">${esc(eq.lede)}</p>
      <div class="split" style="margin-top:18px;align-items:center">
        <a class="btn" href="register.html?equipment=${encodeURIComponent(eq.name)}">${esc(eq.cta)}</a>
        <div class="fee-badge"><span>Dispatch fee</span><strong>${eq.fee}%</strong></div>
      </div>
    </section>
    <section class="page-card">
      <div class="kicker">${esc(eq.blockKicker)}</div>
      <h2>${esc(eq.blockTitle)}</h2>
      ${eq.paras.map((p) => `<p class="muted">${esc(p)}</p>`).join("")}
      <div class="spec-grid">
        ${eq.specs.map(([label, value]) => `<article class="spec"><span>${esc(label)}</span><strong>${esc(value)}</strong></article>`).join("")}
      </div>
      <h3>${esc(eq.highlightsTitle)}</h3>
      <ul class="ticks">${eq.highlights.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>
      <p class="note-bar"><b>Pricing policy.</b> ${esc(feeNote(eq.fee))}</p>
    </section>
    <section class="page-card">
      <h2>${esc(eq.stepsTitle)}</h2>
      <p class="muted">${esc(eq.stepsLead)}</p>
      <div class="split three">
        ${eq.steps.map(([title, body], index) => `<article class="svc"><div class="step-no">${index + 1}</div><h3>${esc(title)}</h3><p class="muted">${esc(body)}</p></article>`).join("")}
      </div>
    </section>
    <section class="page-card faq">
      <h2>${esc(eq.faqTitle)}</h2>
      ${eq.faqs.map(([q, a], index) => `<details ${index === 0 ? "open" : ""}><summary>${esc(q)}</summary><p class="muted">${esc(a)}</p></details>`).join("")}
    </section>
    <section class="banner">
      <h2>${esc(eq.close)}</h2>
      <p>${esc(eq.closeLead)}</p>
      <a class="btn" href="register.html?equipment=${encodeURIComponent(eq.name)}">Start Carrier Registration</a>
    </section>`;
}

function homePage() {
  const cards = window.EQUIPMENT.map((eq) => `
    <a class="equip-card" href="${eq.id}.html">
      <div class="fee-chip">${eq.fee}% fee</div>
      <h3>${esc(eq.name)}</h3>
      <p>${esc(eq.blurb)}</p>
      <span>View dispatch details</span>
    </a>`).join("");
  return `
    <section class="hero" style="padding-top:28px">
      <div class="kicker">Owner-operator dispatch</div>
      <h1>Reliable Truck Dispatching. Built Around Your Business.</h1>
      <p class="lede">AZ Expedite LLC helps owner-operators and motor carriers find suitable freight, negotiate competitive rates, coordinate paperwork, and manage day-to-day dispatch.</p>
      <div class="split" style="justify-content:center">
        <a class="btn" href="register.html">Register Your Truck</a>
        <a class="btn ghost" href="services.html">Explore Our Services</a>
      </div>
    </section>
    <section class="page-card">
      <h2>Dispatch Solutions for 8 Equipment Categories</h2>
      <p class="muted">Regional dry van, expedited hotshot, or specialized flatbed — freight is matched to the truck you actually run.</p>
      <div class="equip-grid">${cards}</div>
    </section>
    <section class="split">
      <a class="equip-card" href="index.html"><h3>Official Motus Carrier Lookup</h3><p>Check operating authority, USDOT registration, and the public insurance snapshot.</p><span>Search carrier records</span></a>
      <a class="equip-card" href="calculator.html"><h3>Weekly Earnings Calculator</h3><p>Estimate gross revenue, the dispatch fee, fuel, and operating profit.</p><span>Calculate weekly profit</span></a>
    </section>
    <section class="page-card">
      <h2>Why owner-operators work with this desk</h2>
      <div class="split three">
        ${[
          ["Dedicated dispatch support", "Daily contact with a dispatcher who knows your equipment, lanes, and schedule."],
          ["Load research", "Load boards watched for freight that fits the truck and the lanes you want."],
          ["Rate negotiation", "Broker rates checked against the lane, fuel, and deadhead."],
          ["Lane planning", "Reloads planned so empty miles stay short."],
          ["Paperwork", "Broker packets, rate confirmations, and COI requests."],
          ["Tracking", "Appointments, check calls, and delay notices."],
          ["POD follow-up", "Signed POD and BOL sent to the broker or factor."],
          ["Clear pricing", "A percentage of the load. No setup fee and no forced dispatch."],
        ].map(([t, p]) => `<article class="svc"><h3>${t}</h3><p class="muted">${p}</p></article>`).join("")}
      </div>
    </section>
    <section class="page-card">
      <h2>How dispatch works</h2>
      <div class="split three">
        ${[
          ["1. Submit carrier info", "MC or USDOT, company details, and the onboarding form."],
          ["2. Upload documents", "W-9, certificate of insurance, and a notice of assignment if you factor."],
          ["3. Lane strategy", "Preferred corridors, capacity, and the rate floor."],
          ["4. Review every load", "You approve the rate confirmation before it is booked."],
          ["5. Roll and get paid", "You haul. The desk handles check calls, paperwork, and the POD."],
        ].map(([t, p]) => `<article class="svc"><h3>${esc(t)}</h3><p class="muted">${esc(p)}</p></article>`).join("")}
      </div>
      <p><a class="btn" href="how.html">Read the full workflow</a></p>
    </section>
    <section class="banner">
      <h2>Ready to put your truck to work?</h2>
      <p>Tell us the equipment and the lanes. The desk reviews it and calls you with the next step.</p>
      <a class="btn" href="register.html">Start carrier registration</a>
      <a class="btn ghost" href="contact.html">Speak with the team</a>
    </section>`;
}

function servicesPage() {
  const groups = [
    ["Core dispatching", ["Load board monitoring", "Local, regional, and OTR options", "Preferred-lane and reload planning", "Weekly schedule around your home time"]],
    ["Rate negotiation", ["Broker rate-per-mile talks", "Deadhead counted in the rate", "Fuel and tolls considered", "Detention, layover, and TONU filed"]],
    ["Broker packet", ["Carrier packets completed", "Certificate of insurance requests", "Broker credit and factoring checks", "Authority-age limits stated clearly"]],
    ["Paperwork", ["Rate confirmations checked", "BOL coordination", "POD collected and sent", "Payment-status follow-up"]],
    ["Tracking", ["Pickup and delivery appointments", "Check calls and milestones", "Delay notices and reschedules", "Tracking compliance"]],
    ["Operational support", ["Factoring compatibility before booking", "Quick-pay options explained", "Weekly gross summaries", "Deadhead and lane review"]],
  ];
  return `
    <section class="page-card">
      <div class="kicker">End-to-end freight operations</div>
      <h1>Professional truck dispatching</h1>
      <p class="muted">The desk handles research, scheduling, and negotiation so you can drive.</p>
      <div class="split">
        <a class="btn" href="register.html">Register your truck</a>
        <a class="btn ghost" href="pricing.html">View pricing</a>
      </div>
    </section>
    <section class="page-card">
      <h2>What we do</h2>
      <div class="split three">${groups.map(([title, items]) => `<article class="svc"><h3>${title}</h3><ul class="ticks">${items.map((item) => `<li>${item}</li>`).join("")}</ul></article>`).join("")}</div>
      <p class="muted">AZ Expedite LLC is a dispatch desk for authorized motor carriers. It is not a freight broker, forwarder, or property broker. The desk does not take the freight, guarantee a broker’s approval, or give legal, tax, or insurance advice.</p>
    </section>
    <section class="page-card">
      <h2>Equipment we support</h2>
      <div class="equip-grid">
        ${window.EQUIPMENT.map((eq) => `<a class="equip-card" href="${eq.id}.html"><div class="fee-chip">${eq.fee}% fee</div><h3>${esc(eq.name)}</h3><p class="muted">${esc(eq.size)}</p><p>${esc(eq.blurb)}</p><span>Equipment details</span></a>`).join("")}
      </div>
    </section>`;
}

function contactPage() {
  const options = window.EQUIPMENT.map((eq) => `<option value="${esc(eq.name)}">${esc(eq.name)} (${eq.fee}% fee)</option>`).join("");
  return `
    <div class="contact-layout">
      <section class="page-card">
        <div class="kicker">Connect with dispatch</div>
        <h1>Contact our dispatch office</h1>
        <p class="muted">Questions about equipment, lanes, or onboarding? Send a message and the desk will reply.</p>
        <h2>Direct communication</h2>
        <p class="muted">New authority or an existing setup — coordinators can walk through either one.</p>
        <p><span class="meta-label">Email dispatch</span><a class="inline-link" href="mailto:kevinrichard.dispatch@gmail.com">kevinrichard.dispatch@gmail.com</a></p>
        <p><span class="meta-label">Dispatch desk phone</span><a class="inline-link" href="tel:12672234683">(267) 223-4683</a></p>
        <p><span class="meta-label">Hours of coordination</span><br>Monday – Friday: 7:00 AM – 6:00 PM EST<br><span class="muted">Weekend on-call support for trucks already under a load.</span></p>
        <div class="note-bar">
          <b>Need to onboard now?</b>
          <p class="muted">If the certificate of insurance and W-9 are ready, skip the inquiry and use the registration form.</p>
          <a class="inline-link" href="register.html">Go to carrier onboarding form</a>
        </div>
      </section>
      <form class="form-card" id="contact-form">
        <h2>Send an inquiry</h2>
        <div class="form-grid">
          <label>Full name *<input name="name" required /></label>
          <label>Company name (optional)<input name="company" /></label>
          <label>Email address *<input name="email" type="email" required /></label>
          <label>Phone number (optional)<input name="phone" /></label>
          <label>Equipment type
            <select name="equipment"><option value="">Select equipment (optional)</option>${options}</select>
          </label>
          <label>Inquiry subject *
            <select name="subject" required>
              <option>Dispatch services inquiry</option>
              <option>Pricing and fee questions</option>
              <option>Carrier onboarding assistance</option>
              <option>General question</option>
              <option>Business partnership</option>
              <option>Other</option>
            </select>
          </label>
          <label>Your message *<textarea name="message" rows="5" required></textarea></label>
          <label class="check"><input type="checkbox" name="privacy" required /> I agree to the processing of my contact information under the <a class="inline-link" href="privacy.html">Privacy Policy</a>.</label>
          <button class="btn" type="submit">Send inquiry</button>
        </div>
        <p id="contact-note" class="note-bar" hidden></p>
      </form>
    </div>`;
}

function pricingPage() {
  const tier = (fee) => window.EQUIPMENT.filter((eq) => eq.fee === fee).map((eq) => `<a class="equip-card" href="${eq.id}.html"><h3>${esc(eq.name)}</h3><p class="muted">${esc(eq.size)}</p><p>${esc(eq.blurb)}</p></a>`).join("");
  return `
    <section class="page-card">
      <div class="kicker">Clear pricing</div>
      <h1>Transparent dispatch pricing. No hidden surprises.</h1>
      <p class="muted">The fee is a percent of eligible gross on loads this desk dispatches. The desk is paid when the truck runs a load you approved.</p>
      <a class="btn" href="calculator.html">Estimate your earnings</a>
    </section>
    <section class="page-card">
      <div class="fee-badge"><span>Equipment tier</span><strong>10%</strong></div>
      <p class="muted">Calculated on eligible gross load revenue. $1,000 gross = $100 dispatch fee.</p>
      <div class="equip-grid">${tier(10)}</div>
    </section>
    <section class="page-card">
      <div class="fee-badge"><span>Equipment tier</span><strong>5%</strong></div>
      <p class="muted">Calculated on eligible gross load revenue. $1,000 gross = $50 dispatch fee.</p>
      <div class="equip-grid">${tier(5)}</div>
    </section>
    <section class="page-card">
      <h2>What the fee covers</h2>
      <ul class="ticks">
        <li>Freight research</li><li>Broker negotiation and the rate confirmation</li>
        <li>Carrier packet and broker credit check</li><li>Appointments</li>
        <li>Check calls</li><li>Detention, layover, and TONU paperwork</li>
        <li>POD submission</li>
      </ul>
      <h3>Costs that stay with the carrier</h3>
      <ul class="ticks">
        <li>Fuel and DEF</li><li>Liability, cargo, and physical damage premiums</li>
        <li>Factoring discount</li><li>Tolls and permits</li>
        <li>Maintenance and tires</li><li>Driver pay and payroll taxes</li>
      </ul>
    </section>
    <section class="page-card faq">
      <h2>Pricing questions</h2>
      <details open><summary>When is the fee paid?</summary><p class="muted">After a load this desk dispatched. The dispatch agreement sets the invoice timing.</p></details>
      <details><summary>Are there setup fees or a monthly minimum?</summary><p class="muted">No. No setup fee, no weekly minimum, and no fee for weeks the truck is parked.</p></details>
      <details><summary>What about detention, layover, and TONU?</summary><p class="muted">The dispatch agreement states how those accessorials are treated.</p></details>
    </section>`;
}

function aboutPage() {
  return `
    <section class="page-card">
      <div class="kicker">Mission</div>
      <h1>Back-office dispatch for motor carriers</h1>
      <p class="muted">AZ Expedite LLC was built so owner-operators and small fleets can get the dispatch support that used to sit inside large fleets.</p>
      <p class="muted">The desk searches freight, checks the rate against the cost of the lane, handles setup packets, and coordinates pickup and delivery tracking. You keep the MC authority.</p>
      <a class="btn" href="register.html">Register your carrier</a>
    </section>
    <section class="split">
      <article class="page-card"><h2>What the desk does</h2><ul class="ticks"><li>Search load boards for fitting freight</li><li>Negotiate the rate per mile</li><li>Complete packets and send the COI</li><li>Set pickup and delivery appointments</li><li>Make check calls and report delays</li><li>Send the signed POD</li></ul></article>
      <article class="page-card"><h2>What the desk does not do</h2><ul class="ticks"><li>Broker freight or keep a broker spread</li><li>Force a load onto the truck</li><li>Give legal, tax, or accounting advice</li><li>Sell or underwrite insurance</li><li>Promise a weekly revenue number</li><li>Skip a broker’s authority-age rule</li></ul></article>
    </section>`;
}

function howPage() {
  const steps = [
    ["01 Registration", "Submit carrier information", "Company name, USDOT, MC, contacts, COI, W-9, and a notice of assignment if you factor."],
    ["02 Strategy", "Equipment, lanes, and goals", "Length, doors, liftgate, payload, states, home time, and the minimum rate."],
    ["03 Readiness", "Packets and broker setup", "The dispatch agreement, certificate holder, and a packet that can go out when a load is hot."],
    ["04 Dispatch", "You approve every booking", "Commodity, weight, and the rate confirmation are shown before anything is booked."],
    ["05 Settlement", "Transit support and the POD", "Check calls, detention notes, and the signed POD go to the broker or the factor."],
  ];
  return `
    <section class="page-card">
      <div class="kicker">Workflow</div>
      <h1>A five-step dispatch workflow</h1>
      <p class="muted">From the first document to settlement. Nothing is booked without your approval.</p>
    </section>
    ${steps.map(([no, title, body]) => `<article class="page-card"><div class="kicker">${esc(no)}</div><h2>${esc(title)}</h2><p class="muted">${esc(body)}</p></article>`).join("")}
    <p class="note-bar">Load booking stays subject to your approval and the broker’s qualification rules.</p>`;
}

function faqPage() {
  const groups = {
    "General": [
      ["What is AZ Expedite LLC?", "An independent dispatch desk that works for motor carriers. It researches freight, negotiates rates, and handles setup and check calls. It is not a broker."],
      ["How is dispatch different from brokerage?", "A broker arranges freight as the principal. This desk acts for your MC. The broker pays you or your factor. The desk invoices its percent separately."],
      ["Do you force dispatch?", "No. Every load is shown to you first. Nothing is booked without your confirmation."],
      ["Do you guarantee loads or weekly pay?", "No. Freight depends on the market, your equipment, and broker rules."],
    ],
    "Pricing": [
      ["What is the fee?", "10% for box truck and hotshot. 5% for power only, dry van, flatbed, reefer, conestoga, and step deck. Calculated on eligible gross."],
      ["Any sign-up fee?", "No setup fee and no monthly subscription."],
      ["When is the fee invoiced?", "On loads the desk dispatched, on the schedule in the dispatch agreement."],
      ["Who pays fuel, insurance, and tolls?", "The carrier. Those costs are not inside the dispatch percent."],
    ],
    "Onboarding": [
      ["Which documents?", "Active MC or USDOT, certificate of insurance, W-9, and a notice of assignment or voided check if you factor."],
      ["How long does onboarding take?", "The form itself is a few minutes. Dispatch starts after the documents and authority check are done."],
      ["Do you take new authorities?", "Yes. Some brokers still want 30, 60, or 90 days. The desk looks for brokers who accept newer carriers."],
      ["Are uploads private?", "Files stay with the dispatch desk for onboarding. They are not posted on the lookup tool."],
    ],
    "Equipment": [
      ["Which trucks?", "Box truck 24–28 ft, hotshot 30–40 ft, power only, dry van, flatbed, reefer, conestoga, and step deck."],
      ["More than one truck?", "Yes. List each unit on the registration form."],
      ["Non-CDL hotshot?", "Yes, when the payload and the broker both allow it."],
    ],
    "Daily work": [
      ["How does booking work?", "The desk finds a load, negotiates, and sends you the rate confirmation. You accept or decline."],
      ["Can I keep my factor?", "Yes. Bring the notice of assignment. Brokers are checked against that factor."],
      ["Who makes the check calls?", "The desk, so you can keep driving."],
    ],
  };
  const buttons = Object.keys(groups).map((name, index) => `<button type="button" class="tab ${index === 0 ? "active" : ""}" data-group="${esc(name)}">${esc(name)}</button>`).join("");
  const blocks = Object.entries(groups).map(([name, items], index) => `
    <div class="faq-group" data-group="${esc(name)}" ${index ? "hidden" : ""}>
      ${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p class="muted">${esc(a)}</p></details>`).join("")}
    </div>`).join("");
  return `
    <section class="page-card faq">
      <div class="kicker">Answers</div>
      <h1>Frequently asked questions</h1>
      <div class="tabs">${buttons}</div>
      ${blocks}
    </section>
    <section class="banner">
      <h2>Still have a question?</h2>
      <a class="btn" href="contact.html">Contact the team</a>
      <a class="btn ghost" href="register.html">Register your carrier</a>
    </section>`;
}

function registerPage() {
  const preset = new URLSearchParams(location.search).get("equipment") || "";
  const choices = ["Van", "Reefer", "Flat Bed", "Step Deck", "Hot Shot", "Box Truck", "Power Only", "Other"];
  const selected = preset.toLowerCase();
  const options = choices.map((name) => {
    const on = selected && name.toLowerCase().includes(selected.split(" ")[0].toLowerCase());
    return `<option ${on ? "selected" : ""}>${esc(name)}</option>`;
  }).join("");
  return `
    <form class="form-card" id="reg-form">
      <p class="muted"><a class="inline-link" href="home.html">Home</a> / Registration</p>
      <h1>Carrier onboarding and agreement</h1>
      <p class="muted">Non-binding until you and the desk both sign. Complete the carrier profile. Documents stay on this submission for the dispatch desk.</p>
      <div class="form-grid">
        <label>Name *<input name="name" required /></label>
        <label>Email address *<input name="email" type="email" required /></label>
        <label>Company name / DBA *<input name="company" required /></label>
        <label>Phone *<input name="phone" required /></label>
        <label>MC number *<input name="mc" required /></label>
        <label>Equipment *<select name="equipment" required><option value="">Select</option>${options}</select></label>
        <label>Payment package *<select name="pay" required><option>5–10% per booked load</option></select></label>
        <label>Date *<input name="date" type="date" required /></label>
      </div>
      <div class="note-bar">
        <b>Documents to include</b>
        <ul class="ticks">
          <li>W-9. The desk can fill one if you do not have it.</li>
          <li>Motor carrier authority.</li>
          <li>Insurance certificate.</li>
          <li>Notice of assignment or a voided check.</li>
        </ul>
      </div>
      <label class="drop" id="drop">
        Upload copies *
        <input id="files" name="files" type="file" accept=".pdf,.png,.jpg,.jpeg" multiple required />
        <span>Drag files here or choose files. 8 MB each. PDF, PNG, or JPG.</span>
        <ul id="file-list"></ul>
      </label>
      <button class="btn" type="submit">Submit</button>
      <p id="reg-note" class="note-bar" hidden></p>
    </form>`;
}

function smsPage() {
  return `
    <section class="page-card">
      <div class="kicker">SMS consent</div>
      <h1>Opt in to dispatch text messages</h1>
      <p class="muted">Optional. You can use dispatch without texts. Last updated October 29, 2026.</p>
      <h2>What the texts can include</h2>
      <ul class="ticks">
        <li>Load offers, rate confirmations, and pickup or delivery notes</li>
        <li>Delay, traffic, and weather alerts</li>
        <li>Occasional surveys</li>
        <li>Payment and invoice notices</li>
      </ul>
      <p class="muted">Frequency varies. Message and data rates may apply. Reply STOP to opt out and HELP for help. Call (267) 223-4683 or email kevinrichard.dispatch@gmail.com.</p>
    </section>
    <form class="form-card" id="sms-form">
      <h2>Consent form</h2>
      <div class="form-grid">
        <label>Full name *<input name="name" required /></label>
        <label>Mobile phone *<input name="phone" required /></label>
        <label>Email (optional)<input name="email" type="email" /></label>
        <label class="check"><input type="checkbox" name="sms" required /> I agree to receive SMS from AZ Expedite LLC at this number. Consent is not required to use the dispatch service. Reply STOP to opt out.</label>
        <label class="check"><input type="checkbox" name="legal" required /> I agree to the <a class="inline-link" href="privacy.html">Privacy Policy</a> and <a class="inline-link" href="terms.html">Terms</a>.</label>
        <button class="btn" type="submit">Submit information</button>
      </div>
      <p id="sms-note" class="note-bar" hidden></p>
    </form>`;
}

function calculatorPage() {
  const picks = window.EQUIPMENT.map((eq, index) => `
    <label class="pick"><input type="radio" name="equipment" value="${eq.fee}" ${index === 3 ? "checked" : ""} />
      <span><b>${esc(eq.name)}</b><small>${eq.fee}% fee · ${esc(eq.size)}</small></span></label>`).join("");
  return `
    <section class="page-card">
      <div class="kicker">Tool</div>
      <h1>Weekly earnings calculator</h1>
      <p class="muted">Gross, dispatch fee, fuel, and what is left. These numbers follow what you type. They are not a promise of freight.</p>
    </section>
    <form class="calc-layout" id="calc-form">
      <div class="form-card">
        <div class="panel-row"><h2>Operating inputs</h2><button class="btn ghost" type="button" id="calc-reset">Reset</button></div>
        <p class="meta-label">Equipment (sets the fee)</p>
        <div class="picks">${picks}</div>
        <div class="form-grid">
          <label>Loaded miles / week<input name="loaded" type="number" min="0" value="2200" /></label>
          <label>Deadhead miles<input name="empty" type="number" min="0" value="300" /></label>
          <label>Rate per loaded mile ($)<input name="rpm" type="number" min="0" step="0.01" value="2.40" /></label>
          <label>Diesel price / gallon ($)<input name="diesel" type="number" min="0" step="0.01" value="3.85" /></label>
          <label>Average MPG<input name="mpg" type="number" min="0.1" step="0.1" value="6.5" /></label>
          <label>Other weekly costs ($)<input name="extra" type="number" min="0" step="1" value="0" /></label>
        </div>
      </div>
      <aside class="form-card" id="calc-out"></aside>
    </form>
    <p class="muted">Illustration only. Actual weeks depend on freight, spot rates, fuel, hours, and the signed dispatch agreement.</p>`;
}

function legalPage(title, paragraphs) {
  return `<section class="page-card"><h1>${esc(title)}</h1>${paragraphs.map((p) => `<p class="muted">${p}</p>`).join("")}</section>`;
}

function paint(main, html, title) {
  document.title = `${title} | AZ Expedite LLC`;
  main.innerHTML = `<div class="wrap page-main">${html}</div>`;
}

function confirm(form, noteId, message) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const note = document.getElementById(noteId);
    note.hidden = false;
    note.textContent = message;
    form.querySelector("button[type=submit]").disabled = true;
  });
}

function wire() {
  const contact = document.getElementById("contact-form");
  if (contact) confirm(contact, "contact-note", "Inquiry received. The dispatch desk will reply at the email you entered.");
  const sms = document.getElementById("sms-form");
  if (sms) confirm(sms, "sms-note", "SMS consent saved. Reply STOP to any future text to opt out.");
  const reg = document.getElementById("reg-form");
  if (reg) {
    const input = document.getElementById("files");
    const list = document.getElementById("file-list");
    input.addEventListener("change", () => {
      list.innerHTML = [...input.files].map((file) => `<li>${esc(file.name)} · ${(file.size / 1024 / 1024).toFixed(2)} MB</li>`).join("");
    });
    confirm(reg, "reg-note", "Registration submitted. The desk will review the carrier profile and documents.");
  }
  document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("active", tab === button));
      document.querySelectorAll(".faq-group").forEach((group) => {
        group.hidden = group.dataset.group !== button.dataset.group;
      });
    });
  });
  const calc = document.getElementById("calc-form");
  if (calc) {
    const money = (n) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
    const paintCalc = () => {
      const loaded = Number(calc.loaded.value) || 0;
      const empty = Number(calc.empty.value) || 0;
      const rpm = Number(calc.rpm.value) || 0;
      const diesel = Number(calc.diesel.value) || 0;
      const mpg = Number(calc.mpg.value) || 1;
      const extra = Number(calc.extra.value) || 0;
      const feeRate = Number(calc.equipment.value) || 5;
      const gross = loaded * rpm;
      const fee = gross * (feeRate / 100);
      const miles = loaded + empty;
      const fuel = miles / mpg * diesel;
      const profit = gross - fee - fuel - extra;
      const allIn = miles ? gross / miles : 0;
      const net = miles ? profit / miles : 0;
      document.getElementById("calc-out").innerHTML = `
        <h2>Weekly breakdown</h2>
        <p class="calc-profit">${money(profit)}</p>
        <p class="muted">Estimated operating profit</p>
        <p>All-miles rate ${allIn.toFixed(2)} / mi · net ${net.toFixed(2)} / mi</p>
        <p>Gross ${money(gross)}</p>
        <p>Dispatch fee (${feeRate}%) − ${money(fee)}</p>
        <p>After fee ${money(gross - fee)}</p>
        <p>Fuel − ${money(fuel)}</p>
        <p>${miles.toLocaleString()} miles (${loaded.toLocaleString()} loaded / ${empty.toLocaleString()} empty)</p>`;
    };
    calc.addEventListener("input", paintCalc);
    document.getElementById("calc-reset").addEventListener("click", () => {
      calc.reset();
      paintCalc();
    });
    paintCalc();
  }
}

const main = document.getElementById("page");
const page = document.body.dataset.page;
const equipment = (window.EQUIPMENT || []).find((item) => item.id === page);
if (main) {
  if (equipment) paint(main, servicePage(equipment), equipment.title);
  else if (page === "home") paint(main, homePage(), "Truck dispatch");
  else if (page === "services") paint(main, servicesPage(), "Dispatch services");
  else if (page === "contact") paint(main, contactPage(), "Contact");
  else if (page === "pricing") paint(main, pricingPage(), "Pricing");
  else if (page === "about") paint(main, aboutPage(), "About");
  else if (page === "how") paint(main, howPage(), "How it works");
  else if (page === "faq") paint(main, faqPage(), "FAQ");
  else if (page === "register") paint(main, registerPage(), "Carrier registration");
  else if (page === "sms") paint(main, smsPage(), "SMS consent");
  else if (page === "calculator") paint(main, calculatorPage(), "Earnings calculator");
  else if (page === "privacy") paint(main, legalPage("Privacy Policy", [
    "Carrier lookup sends the USDOT, MC, or company name you type so the public FMCSA snapshot can be read.",
    "Registration and contact details are used to reply and to set up dispatch. They are not sold.",
    "Phone numbers and email addresses are not searchable in the carrier lookup.",
    "SMS opt-in data is not shared with third parties for their own marketing.",
  ]), "Privacy Policy");
  else if (page === "terms") paint(main, legalPage("Terms and conditions", [
    "Lookup results come from public federal snapshots and can lag a new filing. Confirm authority and insurance on motus.dot.gov before you dispatch.",
    "Dispatch is coordination for your motor carrier authority. It is not brokerage, legal advice, or an insurance certificate.",
    "You approve every load. The signed dispatch agreement controls the fee.",
  ]), "Terms");
  else if (page === "agreement") paint(main, legalPage("Dispatch agreement", [
    "The carrier keeps operating authority, insurance, and the broker relationship.",
    "AZ Expedite LLC finds and coordinates freight for the percent that matches the equipment: 10% box truck and hotshot, 5% for the other listed equipment.",
    "Either side can stop with written notice. No load is booked without the carrier’s approval.",
  ]), "Dispatch agreement");
  wire();
}
