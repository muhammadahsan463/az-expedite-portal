const SAFER = "https://safer.fmcsa.dot.gov/query.asp";
const NAME_SEARCH = "https://safer.fmcsa.dot.gov/keywordx.asp";
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function clean(html) {
  return String(html || "")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function tdAfter(html, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    escaped + '[\\s\\S]{0,700}?class="queryfield"[^>]*>([\\s\\S]*?)</TD>',
    "i"
  );
  const match = html.match(re);
  return match ? clean(match[1]) : "";
}

function addressBlock(html, id) {
  const re = new RegExp(`id="${id}"[^>]*>([\\s\\S]*?)</TD>`, "i");
  const match = html.match(re);
  if (!match) return { line1: "", city: "", state: "", zip: "" };
  const parts = match[1]
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/<br\s*\/?>/i)
    .map(clean)
    .filter(Boolean);
  const line1 = parts[0] || "";
  const cityLine = (parts[1] || "").replace(/\s+/g, " ").trim();
  const cityMatch = cityLine.match(/^(.*?),\s*([A-Z]{2})\s+(\d{5}(?:-\d{4})?)$/);
  if (!cityMatch) return { line1, city: cityLine, state: "", zip: "" };
  return { line1, city: cityMatch[1], state: cityMatch[2], zip: cityMatch[3] };
}

function markedBetween(html, start, end) {
  const from = html.indexOf(start);
  if (from < 0) return [];
  const to = end ? html.indexOf(end, from + start.length) : -1;
  const slice = html.slice(from, to === -1 ? from + 12000 : to);
  const out = [];
  const re =
    /<TD[^>]*class="queryfield"[^>]*>\s*X\s*<\/TD>\s*<TD[^>]*>[\s\S]*?<FONT[^>]*>([^<]+)/gi;
  let match;
  while ((match = re.exec(slice))) out.push(match[1].trim());
  return out;
}

function titleStatus(value) {
  const text = String(value || "").trim();
  if (/^active$/i.test(text)) return "Active";
  if (/^inactive$/i.test(text)) return "Inactive";
  if (!text || /^none$/i.test(text)) return "Not Rated";
  return text.replace(/\s+/g, " ");
}

function parseSnapshot(html) {
  if (!/Legal Name:/i.test(html) || /No records matching/i.test(html)) return null;

  const legalName = tdAfter(html, "Legal Name:");
  if (!legalName) return null;

  const usdotNumber = (tdAfter(html, "USDOT Number:").match(/\d{1,8}/) || [""])[0];
  const mcRaw = tdAfter(html, "MC/MX/FF Number(s):");
  const mcMatch = mcRaw.match(/((?:MC|MX|FF)[-\s]?\d+)/i);
  const mcNumber = mcMatch ? mcMatch[1].replace(/[-\s]/g, "").toUpperCase() : "";

  const physical = addressBlock(html, "physicaladdressvalue");
  const mailing = addressBlock(html, "mailingaddressvalue");
  const authorityRaw = tdAfter(html, "Operating Authority Status:");
  const authorityLines = authorityRaw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !/authorized for|licensing and insurance|click here/i.test(line));
  const authorityType = authorityLines[0] || tdAfter(html, "Entity Type:") || "Motor Carrier";
  const usdotStatus = titleStatus(tdAfter(html, "USDOT Status:"));
  const authorized = /authorized for/i.test(authorityRaw) && !/not authorized/i.test(authorityRaw);
  const safetySlice = html.slice(Math.max(html.indexOf("Carrier Safety Rating"), 0));
  const safetyRating = titleStatus(tdAfter(safetySlice, "Rating:"));
  const phone = tdAfter(html, "Phone:");
  const operationClassification = markedBetween(html, "Operation Classification:", "Carrier Operation:");
  const cargoCarried = markedBetween(html, "Cargo Carried:", "Inspection");

  return {
    legalName,
    dbaName: tdAfter(html, "DBA Name:"),
    usdotNumber,
    mcNumber,
    operatingStatus: usdotStatus,
    entityType: authorityType,
    authorityStatus: authorized && usdotStatus === "Active" ? "Active" : usdotStatus === "Active" ? "Active" : "Inactive",
    physicalAddress: physical.line1,
    physicalCity: physical.city,
    physicalState: physical.state,
    physicalZip: physical.zip,
    mailingAddress: mailing.line1,
    mailingCity: mailing.city,
    mailingState: mailing.state,
    mailingZip: mailing.zip,
    phone: /\d/.test(phone) ? phone : "",
    powerUnits: tdAfter(html, "Power Units:"),
    drivers: tdAfter(html, "Drivers:"),
    mcs150Date: tdAfter(html, "MCS-150 Form Date:"),
    cargoCarried,
    operationClassification,
    safetyRating,
    motusUrl: usdotNumber ? `https://motus.dot.gov/customer/${usdotNumber}/account` : "https://motus.dot.gov",
    retrievedAt: new Date().toISOString(),
  };
}

function parseNameList(html) {
  if (/No records matching/i.test(html)) return [];
  const out = [];
  const re =
    /query_string=(\d+)[^"]*">([^<]+)<\/a>[\s\S]{0,400}?<td[^>]*>\s*(?:<b>)?([^<]+)/gi;
  let match;
  while ((match = re.exec(html))) {
    out.push({
      usdotNumber: match[1],
      legalName: clean(match[2]),
      location: clean(match[3]),
    });
  }
  return out;
}

async function saferGet(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" },
    redirect: "follow",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    throw new Error(`Federal record request failed (${response.status})`);
  }
  return response.text();
}

async function lookupDot(dot) {
  const html = await saferGet(
    `${SAFER}?searchtype=ANY&query_type=queryCarrierSnapshot&query_param=USDOT&query_string=${encodeURIComponent(dot)}`
  );
  return parseSnapshot(html);
}

async function carrierLookup({ searchType, query }) {
  const type = String(searchType || "usdot").toLowerCase();
  const raw = String(query || "").trim();

  if (type === "usdot") {
    const dot = raw.replace(/\D/g, "");
    if (!/^\d{1,8}$/.test(dot)) {
      return { success: false, error: "Enter a numeric USDOT number (up to 8 digits)." };
    }
    const data = await lookupDot(dot);
    if (!data) return { success: false, error: "No USDOT record found for that number." };
    return { success: true, data, source: "FMCSA SAFER / Motus" };
  }

  if (type === "mc") {
    const mc = raw.replace(/\D/g, "");
    if (!/^\d{4,8}$/.test(mc)) {
      return { success: false, error: "Enter an MC or docket number, digits only." };
    }
    const html = await saferGet(
      `${SAFER}?searchtype=ANY&query_type=queryCarrierSnapshot&query_param=MC_MX&query_string=${encodeURIComponent(mc)}`
    );
    const data = parseSnapshot(html);
    if (!data) return { success: false, error: "No MC / docket record found for that number." };
    return { success: true, data, source: "FMCSA SAFER / Motus" };
  }

  if (type === "name") {
    if (raw.length < 2) return { success: false, error: "Enter at least 2 characters of the carrier name." };
    const html = await saferGet(
      `${NAME_SEARCH}?searchstring=${encodeURIComponent(raw)}&SEARCHTYPE=`
    );
    if (/Legal Name:/i.test(html)) {
      const data = parseSnapshot(html);
      if (data) return { success: true, data, source: "FMCSA SAFER / Motus" };
    }
    const results = parseNameList(html);
    if (!results.length) return { success: false, error: "No carriers matched that name." };
    if (results.length === 1) {
      const data = await lookupDot(results[0].usdotNumber);
      if (data) return { success: true, data, source: "FMCSA SAFER / Motus" };
    }
    return { success: true, results, source: "FMCSA SAFER / Motus" };
  }

  return { success: false, error: "Choose USDOT, MC, or company name." };
}

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ success: false, error: "Use POST." });
    return;
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const result = await carrierLookup(body);
    res.status(result.success ? 200 : 404).json(result);
  } catch (error) {
    res.status(502).json({
      success: false,
      error: error.message || "The federal carrier database did not respond. Try again.",
    });
  }
};

module.exports.carrierLookup = carrierLookup;
