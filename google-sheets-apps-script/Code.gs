/**
 * PeopleSearch.im for Google Sheets (Zero-Approval Copy-Paste Apps Script)
 *
 * Setup (60 seconds):
 * 1. Open any Google Sheet -> Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs and click Save.
 * 3. Reload your Sheet -> click "PeopleSearch" in the top menu -> "Set API Key".
 *    Get a free API key (5 free verified work emails on signup; $5+ credit packs, 0 credits on misses):
 *    https://peoplesearch.im/login?mode=signup&next=/developers#api-keys
 */

var PEOPLESEARCH_BASE_URL = "https://peoplesearch.im";
var PEOPLESEARCH_KEY_PROP = "PEOPLESEARCH_API_KEY";
var PEOPLESEARCH_CACHE_TTL_SEC = 21600; // 6 hours: prevents re-charging on sheet recalculation

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("PeopleSearch")
    .addItem("Set API Key", "psPromptApiKey")
    .addSeparator()
    .addItem("Bulk Enrich Selected Rows (Company + Role)", "psEnrichSelectedRows")
    .addItem("Check Credit Balance", "psShowCredits")
    .addItem("Get API Key / Buy Credit Packs ($5+)", "psShowPricingLinks")
    .addToUi();
}

function psGetApiKey_() {
  var key = PropertiesService.getUserProperties().getProperty(PEOPLESEARCH_KEY_PROP);
  if (!key || !String(key).trim()) {
    throw new Error(
      "Missing PEOPLESEARCH_API_KEY. Open menu PeopleSearch -> Set API Key (get 5 free verified work emails at https://peoplesearch.im/login?mode=signup&next=/developers#api-keys)."
    );
  }
  return String(key).trim();
}

function psPromptApiKey() {
  var ui = SpreadsheetApp.getUi();
  var resp = ui.prompt(
    "Set PeopleSearch.im API Key",
    "Paste your API key from https://peoplesearch.im/login?mode=signup&next=/developers#api-keys (stored only in your Google user properties):",
    ui.ButtonSet.OK_CANCEL
  );
  if (resp.getSelectedButton() !== ui.Button.OK) return;
  var value = String(resp.getResponseText() || "").trim();
  if (!value) {
    ui.alert("API key was empty; nothing changed.");
    return;
  }
  PropertiesService.getUserProperties().setProperty(PEOPLESEARCH_KEY_PROP, value);
  ui.alert("PeopleSearch.im API key saved. You can now run formulas or Bulk Enrich Selected Rows.");
}

function psShowPricingLinks() {
  SpreadsheetApp.getUi().alert(
    "PeopleSearch.im Self-Serve Access",
    "API Keys (5 free verified work emails on signup):\n" +
      "https://peoplesearch.im/login?mode=signup&next=/developers#api-keys\n\n" +
      "Pay-as-you-go credit packs ($5+, no seat subscription, 0 credits charged on misses):\n" +
      "https://peoplesearch.im/pricing",
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

function psShowCredits() {
  var ui = SpreadsheetApp.getUi();
  try {
    var data = psRequest_("GET", "/api/v1/credits", null, false);
    var bal = data.credits != null ? data.credits : (data.balance != null ? data.balance : JSON.stringify(data));
    ui.alert("PeopleSearch.im Credits", "Current balance: " + bal + " credits.\nTop up anytime at https://peoplesearch.im/pricing", ui.ButtonSet.OK);
  } catch (err) {
    ui.alert("PeopleSearch.im Error", String(err.message || err), ui.ButtonSet.OK);
  }
}

function psCacheKey_(method, path, body) {
  var raw = method + ":" + path + ":" + (body ? JSON.stringify(body) : "");
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw);
  var hex = digest
    .map(function (b) {
      var v = (b < 0 ? b + 256 : b).toString(16);
      return v.length === 1 ? "0" + v : v;
    })
    .join("");
  return "ps_" + hex.slice(0, 40);
}

function psRequest_(method, path, body, useCache) {
  var cache = useCache ? CacheService.getUserCache() : null;
  var cacheKey = cache ? psCacheKey_(method, path, body) : null;
  if (cache && cacheKey) {
    var cached = cache.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }
  }

  var apiKey = psGetApiKey_();
  var options = {
    method: method.toLowerCase(),
    muteHttpExceptions: true,
    headers: {
      Authorization: "Bearer " + apiKey,
      Accept: "application/json",
      "User-Agent": "peoplesearch-google-sheets/1.0.0",
    },
  };
  if (body !== null && body !== undefined) {
    options.contentType = "application/json";
    options.payload = JSON.stringify(body);
  }

  var res = UrlFetchApp.fetch(PEOPLESEARCH_BASE_URL + path, options);
  var code = res.getResponseCode();
  var text = res.getContentText() || "";
  var parsed = {};
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      parsed = { raw: text };
    }
  }

  if (code < 200 || code >= 300) {
    var msg = parsed.message || parsed.error || "HTTP " + code;
    var buyUrl = parsed.topUp && parsed.topUp.buyUrl ? parsed.topUp.buyUrl : null;
    if (buyUrl && String(msg).indexOf(buyUrl) === -1) {
      msg = msg + " Top up: " + buyUrl;
    } else if (code === 402 && String(msg).indexOf("peoplesearch.im") === -1) {
      msg = msg + " Top up: https://peoplesearch.im/pricing";
    }
    throw new Error("PeopleSearch.im (" + code + "): " + msg);
  }

  if (cache && cacheKey) {
    var serialized = JSON.stringify(parsed);
    if (serialized.length < 95000) {
      cache.put(cacheKey, serialized, PEOPLESEARCH_CACHE_TTL_SEC);
    }
  }
  return parsed;
}

/**
 * Find the most likely hiring manager for an open job role (free preview).
 *
 * @param {string} company Company name or domain (e.g. "Stripe" or "linear.app")
 * @param {string} jobTitle Open role title (e.g. "Staff Backend Engineer")
 * @param {string=} location Optional job location (e.g. "San Francisco")
 * @return {Array<Array<string>>} Top likely hiring manager preview rows
 * @customfunction
 */
function PEOPLESEARCH_HIRING_MANAGER(company, jobTitle, location) {
  if (!company || !jobTitle) return [["Provide company and job title"]];
  var body = { company: String(company).trim(), job: String(jobTitle).trim() };
  if (location) body.place = String(location).trim();
  var data = psRequest_("POST", "/api/v1/hiring-manager", body, true);
  var list = data.candidates || data.managers || data.people || [];
  if (!list.length) return [["No likely hiring manager found"]];
  return list.slice(0, 3).map(function (c) {
    return [
      c.name || c.maskedName || "Preview",
      c.title || "",
      c.company || String(company),
      c.confidence || c.likelihood || "",
      c.revealToken || c.token || "",
    ];
  });
}

/**
 * Find decision makers and live SMTP-verified work emails at a company domain or name.
 * Spills columns: [Name, Title, Verified Work Email, LinkedIn URL].
 *
 * @param {string} company Company domain or name (e.g. "linear.app")
 * @param {string} role Target role (e.g. "VP Sales or Head of Growth")
 * @param {number=} perCompany People to return (1-10, default 2)
 * @return {Array<Array<string>>} Matching decision makers with verified work emails
 * @customfunction
 */
function PEOPLESEARCH_DECISION_MAKERS(company, role, perCompany) {
  if (!company || !role) return [["Provide company and target role"]];
  var n = Number(perCompany) || 2;
  if (n < 1) n = 1;
  if (n > 10) n = 10;
  var data = psRequest_(
    "POST",
    "/api/v1/companies/people",
    {
      companies: [String(company).trim()],
      who: String(role).trim(),
      perCompany: n,
      withEmail: true,
    },
    true
  );
  var people = [];
  if (Array.isArray(data.people)) {
    people = data.people;
  } else if (Array.isArray(data.companies)) {
    data.companies.forEach(function (c) {
      if (c && Array.isArray(c.people)) {
        people = people.concat(c.people);
      }
    });
  }
  if (!people.length) return [["No verified match (0 credits charged on misses)"]];
  return people.map(function (p) {
    return [
      p.name || p.fullName || "",
      p.title || p.headline || "",
      p.email || p.workEmail || "",
      p.linkedinUrl || p.linkedin_url || "",
    ];
  });
}

/**
 * Deliver people matching a plain-English query (supports new-in-role filtering via maxRoleMonths).
 * Spills columns: [Name, Title, Company, Verified Work Email, LinkedIn URL].
 *
 * @param {string} query Plain-English search (e.g. "VP Marketing at B2B SaaS in US")
 * @param {number=} count Number of contacts (1-25, default 5)
 * @param {number=} maxRoleMonths Optional maximum months in current role (e.g. 6 for new Q1 hires)
 * @return {Array<Array<string>>} Delivered contacts
 * @customfunction
 */
function PEOPLESEARCH_NEW_LEADERS(query, count, maxRoleMonths) {
  if (!query) return [["Provide a plain-English query"]];
  var n = Number(count) || 5;
  if (n < 1) n = 1;
  if (n > 25) n = 25;
  var body = {
    query: String(query).trim(),
    count: n,
    withEmail: true,
    newOnly: true,
  };
  if (maxRoleMonths && Number(maxRoleMonths) > 0) {
    body.filters = { maxRoleMonths: Number(maxRoleMonths) };
  }
  var data = psRequest_("POST", "/api/v1/deliver", body, true);
  var people = data.people || [];
  if (!people.length) return [["No matches found"]];
  return people.map(function (p) {
    return [
      p.name || p.fullName || "",
      p.title || p.headline || "",
      p.company || p.companyName || "",
      p.email || p.workEmail || "",
      p.linkedinUrl || p.linkedin_url || "",
    ];
  });
}

/**
 * Find and live SMTP-verify a single person's work email (0 credits charged if not found).
 *
 * @param {string} firstName Person's first name
 * @param {string} lastName Person's last name
 * @param {string} companyOrDomain Company domain or name (e.g. "stripe.com")
 * @return {string} Verified work email or not-found message
 * @customfunction
 */
function PEOPLESEARCH_EMAIL(firstName, lastName, companyOrDomain) {
  if (!firstName || !lastName || !companyOrDomain) return "";
  var data = psRequest_(
    "POST",
    "/api/v1/tools",
    {
      tool: "work-email-finder",
      input: {
        firstname: String(firstName).trim(),
        lastname: String(lastName).trim(),
        domainOrCompany: String(companyOrDomain).trim(),
      },
    },
    true
  );
  var email = data.email || (data.result && data.result.email) || "";
  return email || "Not found (0 credits charged)";
}

/**
 * Live SMTP-verify an email address.
 *
 * @param {string} email Email address to check
 * @return {string} Deliverability status (deliverable, undeliverable, risky, unknown)
 * @customfunction
 */
function PEOPLESEARCH_VERIFY_EMAIL(email) {
  if (!email) return "";
  var data = psRequest_(
    "POST",
    "/api/v1/tools",
    { tool: "email-verifier", input: { email: String(email).trim() } },
    true
  );
  return data.status || data.result || data.deliverability || "unknown";
}

/**
 * Pull live ATS job postings (Greenhouse, Lever, Ashby, Workday) for a company domain.
 *
 * @param {string} domain Company domain (e.g. "linear.app")
 * @return {Array<Array<string>>} Open job titles, locations, and URLs
 * @customfunction
 */
function PEOPLESEARCH_COMPANY_JOBS(domain) {
  if (!domain) return [["Provide a company domain"]];
  var q = encodeURIComponent(String(domain).trim());
  var data = psRequest_("GET", "/api/v1/tools/company-jobs?domain=" + q, null, true);
  var jobs = data.jobs || (data.result && data.result.jobs) || [];
  if (!jobs.length) return [["No public ATS openings detected"]];
  return jobs.slice(0, 15).map(function (j) {
    return [j.title || "", j.location || "", j.url || j.applyUrl || ""];
  });
}

/**
 * Return your current PeopleSearch.im credit balance.
 *
 * @return {number|string} Remaining credits
 * @customfunction
 */
function PEOPLESEARCH_CREDITS() {
  var data = psRequest_("GET", "/api/v1/credits", null, false);
  return data.credits != null ? data.credits : (data.balance != null ? data.balance : 0);
}

/**
 * Menu action: Bulk-enrich selected rows.
 * Expected columns in active sheet starting from the selected range:
 *   Col 1: Company domain or name
 *   Col 2: Target role (e.g. "VP Sales" or "Head of Recruiting")
 * Writes into Columns 3-7 (skipping any row where Col 5 already has an email):
 *   Col 3: Name | Col 4: Title | Col 5: Verified Work Email | Col 6: LinkedIn URL | Col 7: Status
 */
function psEnrichSelectedRows() {
  var sheet = SpreadsheetApp.getActiveSheet();
  var range = sheet.getActiveRange();
  var ui = SpreadsheetApp.getUi();
  if (!range) {
    ui.alert("Select rows containing Company (col 1) and Target Role (col 2) first.");
    return;
  }

  var startRow = range.getRow();
  var startCol = range.getColumn();
  var numRows = range.getNumRows();
  var values = sheet.getRange(startRow, startCol, numRows, 7).getValues();

  // Group pending rows by target role so we can batch up to 25 companies per API call
  var byRole = {};
  for (var i = 0; i < values.length; i++) {
    var company = String(values[i][0] || "").trim();
    var role = String(values[i][1] || "").trim();
    var existingEmail = String(values[i][4] || "").trim();
    if (!company || !role || existingEmail) continue;
    if (!byRole[role]) byRole[role] = [];
    byRole[role].push({ rowOffset: i, company: company });
  }

  var enrichedCount = 0;
  var roles = Object.keys(byRole);
  for (var r = 0; r < roles.length; r++) {
    var roleName = roles[r];
    var items = byRole[roleName];
    for (var start = 0; start < items.length; start += 25) {
      var chunk = items.slice(start, start + 25);
      var companies = chunk.map(function (item) {
        return item.company;
      });
      var resp = psRequest_(
        "POST",
        "/api/v1/companies/people",
        { companies: companies, who: roleName, perCompany: 1, withEmail: true },
        false
      );
      var resultCompanies = Array.isArray(resp.companies) ? resp.companies : [];
      for (var c = 0; c < chunk.length; c++) {
        var rowIdx = chunk[c].rowOffset;
        var entry = resultCompanies[c] || {};
        var person = Array.isArray(entry.people) && entry.people.length ? entry.people[0] : null;
        if (person) {
          values[rowIdx][2] = person.name || person.fullName || "";
          values[rowIdx][3] = person.title || person.headline || "";
          values[rowIdx][4] = person.email || person.workEmail || "";
          values[rowIdx][5] = person.linkedinUrl || person.linkedin_url || "";
          values[rowIdx][6] = values[rowIdx][4] ? "Verified" : "Profile only (0 email credits)";
          enrichedCount++;
        } else {
          values[rowIdx][6] = "No match (0 credits charged)";
        }
      }
    }
  }

  sheet.getRange(startRow, startCol, numRows, 7).setValues(values);
  ui.alert("Bulk enrichment complete", "Enriched " + enrichedCount + " row(s). Existing email rows were skipped.", ui.ButtonSet.OK);
}
