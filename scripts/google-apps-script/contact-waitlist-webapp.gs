/**
 * Famdesc contact + waitlist Google Apps Script backend.
 *
 * Apps Script PropertiesService keys:
 * - CONTACT_RECIPIENT_EMAIL: private recipient address for contact notifications
 * - TURNSTILE_SECRET_KEY: Cloudflare Turnstile secret key, required
 * - ALLOWED_ORIGINS: comma-separated origins, e.g. https://famdesc.com,https://www.famdesc.com
 * - CONTACT_SHEET_NAME: Contact Submissions
 * - WAITLIST_SHEET_NAME: Waitlist
 */

const SCRIPT_VERSION = "2026-12-06-newsletter-sheet-1";

const CONFIG = {
  contactSheetName: getProperty_("CONTACT_SHEET_NAME", "Contact Submissions"),
  waitlistSheetName: getProperty_("WAITLIST_SHEET_NAME", "Waitlist"),
  recipientEmail: getProperty_("CONTACT_RECIPIENT_EMAIL", ""),
  turnstileSecret: getProperty_("TURNSTILE_SECRET_KEY", ""),
  allowedOrigins: getProperty_("ALLOWED_ORIGINS", "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  minTimeToSubmitMs: 3000,
  rateLimitSeconds: 300,
  maxMessageLength: 5000,
};

function doGet(e) {
  const unsubscribeToken = clean_(e && e.parameter && e.parameter.unsubscribe);
  if (unsubscribeToken) return unsubscribe_(unsubscribeToken);
  return json_({
    success: true,
    service: "Famdesc contact and waitlist API",
    message: "Google Apps Script web app is running.",
  });
}

function doPost(e) {
  try {
    const data = parsePayload_(e);

    if (!isAllowedOrigin_(data.origin)) {
      return json_({
        success: false,
        code: "origin_not_allowed",
        message: "Verification failed. Please try again.",
      });
    }

    const validation = validatePayload_(data);
    if (!validation.ok) {
      return json_({
        success: false,
        code: "validation_failed",
        message: "Please check the form fields and try again.",
        errors: validation.errors,
      });
    }

    if (isSpam_(data)) {
      return json_({
        success: false,
        code: "spam_check_failed",
        message: "Verification failed. Please try again.",
      });
    }

    if (!verifyTurnstile_(data.turnstileToken)) {
      return json_({
        success: false,
        code: "turnstile_failed",
        message: "Verification failed. Please refresh the challenge and try again.",
      });
    }

    if (hasRecentSubmission_(data)) {
      return json_({
        success: false,
        code: "rate_limited",
        message: "Verification failed. Please try again.",
      });
    }

    recordSubmissionAttempt_(data);

    if (data.formType === "contact") {
      saveContactSubmission_(data);
      sendContactEmailSafely_(data);

      return json_({
        success: true,
        message:
          "Thank you. Your message has been sent successfully. We will get back to you as soon as possible.",
        formType: "contact",
      });
    }

    if (data.formType === "waitlist") {
      saveWaitlistSubmission_(data);

      return json_({
        success: true,
        message:
          "Your request was received. Selected family beta participants will receive a separate invitation.",
        formType: "waitlist",
      });
    }

    return json_({
      success: false,
      code: "invalid_form_type",
      message: "Invalid form type.",
    });
  } catch (error) {
    console.error(error);

    return json_({
      success: false,
      code: "internal_error",
      message:
        "We could not process your request right now. Please try again later.",
    });
  }
}

function parsePayload_(e) {
  const raw = e && e.postData ? e.postData.contents : "";
  const contentType = e && e.postData ? e.postData.type || "" : "";
  let data = {};

  if (contentType.indexOf("application/json") !== -1) {
    data = JSON.parse(raw || "{}");
  } else {
    raw.split("&").forEach((pair) => {
      if (!pair) return;

      const parts = pair.split("=");
      const key = decodeURIComponent((parts[0] || "").replace(/\+/g, " "));
      const value = decodeURIComponent((parts.slice(1).join("=") || "").replace(/\+/g, " "));
      data[key] = value;
    });
  }

  return normalizePayload_(data);
}

function normalizePayload_(data) {
  return {
    formType: clean_(data.formType),
    name: clean_(data.name),
    email: clean_(data.email).toLowerCase(),
    subject: clean_(data.subject),
    message: clean_(data.message),
    inquiryType: clean_(data.inquiryType),
    interest: clean_(data.interest),
    updatesConsent: clean_(data.updatesConsent).toLowerCase(),
    language: clean_(data.language || "en"),
    honeypot: clean_(data.companyFax || data.website),
    turnstileToken: clean_(data.turnstileToken),
    formStartedAt: Number(data.formStartedAt || 0),
    submittedAt: clean_(data.submittedAt || new Date().toISOString()),
    origin: clean_(data.origin),
  };
}

function validatePayload_(data) {
  const errors = {};

  if (data.formType !== "contact" && data.formType !== "waitlist") {
    errors.formType = "Invalid form type.";
  }

  if (data.name.length < 2) {
    errors.name = "Please enter your name.";
  }

  if (!isValidEmail_(data.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (Date.now() - data.formStartedAt < CONFIG.minTimeToSubmitMs) {
    errors.formStartedAt = "Please wait a moment and try again.";
  }

  if (data.formType === "contact") {
    if (data.subject.length < 2) {
      errors.subject = "Please enter a subject.";
    }

    if (data.message.length < 10) {
      errors.message = "Message must be at least 10 characters.";
    }

    if (data.message.length > CONFIG.maxMessageLength) {
      errors.message = "Message is too long.";
    }
  }

  if (data.formType === "waitlist") {
    if (["FSA Line One Pro", "Famdesc Social Platform", "Both"].indexOf(data.interest) === -1) {
      errors.interest = "Please choose an interest.";
    }
    if (data.updatesConsent !== "yes") {
      errors.updatesConsent = "Consent is required for updates.";
    }
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
  };
}

function isSpam_(data) {
  if (data.honeypot) return true;

  const text = `${data.subject} ${data.message}`.toLowerCase();
  const links = text.match(/https?:\/\//g) || [];

  if (links.length > 2) return true;

  const blockedTerms = ["casino", "crypto recovery", "viagra", "loan offer"];

  return blockedTerms.some((term) => text.indexOf(term) !== -1);
}

function getRateLimitKey_(data) {
  return `submission:${data.formType}:${data.email}`;
}

function hasRecentSubmission_(data) {
  const cache = CacheService.getScriptCache();

  return Boolean(cache.get(getRateLimitKey_(data)));
}

function recordSubmissionAttempt_(data) {
  const cache = CacheService.getScriptCache();

  cache.put(getRateLimitKey_(data), "1", CONFIG.rateLimitSeconds);
}

function verifyTurnstile_(token) {
  if (!CONFIG.turnstileSecret) return false;
  if (!token) return false;

  const response = UrlFetchApp.fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "post",
      payload: {
        secret: CONFIG.turnstileSecret,
        response: token,
      },
      muteHttpExceptions: true,
    },
  );
  const result = JSON.parse(response.getContentText() || "{}");

  return Boolean(result.success);
}

function sendContactEmail_(data) {
  const subject = `[Famdesc Contact] ${data.subject}`;
  const body = [
    "A new contact message was submitted from famdesc.com.",
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Inquiry type: ${data.inquiryType || "General"}`,
    `Language: ${data.language}`,
    `Submitted at: ${data.submittedAt}`,
    `Origin: ${data.origin || "Unknown"}`,
    `Initial status: Pending`,
    "",
    "Message:",
    data.message,
  ].join("\n");

  MailApp.sendEmail(CONFIG.recipientEmail, subject, body, {
    replyTo: data.email,
    name: "Famdesc Website",
  });
}

function sendContactEmailSafely_(data) {
  try {
    sendContactEmail_(data);
  } catch (error) {
    console.error("Contact email notification failed", error);
  }
}

function saveContactSubmission_(data) {
  const sheet = getSheet_(CONFIG.contactSheetName);
  const headers = [
    "Timestamp",
    "Name",
    "Email",
    "Subject",
    "Inquiry Type",
    "Message",
    "Language",
    "Status",
  ];

  ensureHeaders_(sheet, headers);
  sheet.appendRow([
    new Date(),
    data.name,
    data.email,
    data.subject,
    data.inquiryType || "General",
    data.message,
    data.language,
    "Pending",
  ]);
}

function saveWaitlistSubmission_(data) {
  const sheet = getSheet_(CONFIG.waitlistSheetName);

  ensureHeaders_(sheet, [
    "Timestamp",
    "Name",
    "Email",
    "Interest",
    "Language",
    "Updates Consent",
    "Consent Recorded At",
    "Unsubscribe Token",
    "Unsubscribed At",
    "Consent Source",
  ]);
  sheet.appendRow([
    new Date(),
    data.name,
    data.email,
    data.interest,
    data.language,
    data.updatesConsent,
    new Date(),
    Utilities.getUuid(),
    "",
    "Website form",
  ]);
}

/** Prepare an editorial campaign in the Newsletter Drafts sheet. This function never sends email. */
function prepareNewsletterDrafts(article) {
  if (!article || !/^https:\/\/famdesc\.com\//.test(article.url || "") ||
      !clean_(article.id) || !clean_(article.title) || !clean_(article.summary)) {
    throw new Error("Provide id, title, summary and a famdesc.com article URL.");
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const source = getSheet_(CONFIG.waitlistSheetName);
    const drafts = getSheet_("Newsletter Drafts");
    const headers = ["Campaign ID", "Email", "Subject", "Preview", "Article URL", "Unsubscribe URL", "Status", "Prepared At"];
    ensureHeaders_(drafts, headers);
    const existing = drafts.getLastRow() > 1 ? drafts.getRange(2, 1, drafts.getLastRow() - 1, 2).getValues() : [];
    const seen = new Set(existing.map((row) => clean_(row[0]) + "|" + clean_(row[1]).toLowerCase()));
    if (source.getLastRow() < 2) {
      SpreadsheetApp.flush();
      console.info(JSON.stringify({ spreadsheet: source.getParent().getUrl(), draftSheet: drafts.getName(), prepared: 0, reason: "waitlist_empty" }));
      return { prepared: 0 };
    }
    const rows = source.getRange(2, 1, source.getLastRow() - 1, Math.max(source.getLastColumn(), 9)).getValues();
    const latest = new Map();
    rows.forEach((row, index) => {
      const email = clean_(row[2]).toLowerCase();
      if (!isValidEmail_(email)) return;
      const previous = latest.get(email) || { optedIn: false, unsubscribed: false };
      previous.unsubscribed = previous.unsubscribed || Boolean(row[8]);
      if (clean_(row[5]).toLowerCase() === "yes" &&
          ["Famdesc Social Platform", "Both"].indexOf(clean_(row[3])) !== -1) {
        previous.optedIn = true;
        previous.row = row;
        previous.sheetRow = index + 2;
      }
      latest.set(email, previous);
    });
    const output = [];
    latest.forEach(({ row, sheetRow, optedIn, unsubscribed }, email) => {
      if (!optedIn || unsubscribed || seen.has(article.id + "|" + email)) return;
      let token = clean_(row[7]);
      if (!token) {
        token = Utilities.getUuid();
        source.getRange(sheetRow, 8).setValue(token);
      }
      const base = ScriptApp.getService().getUrl();
      output.push([article.id, email, article.title, article.summary, article.url,
        base + "?unsubscribe=" + encodeURIComponent(token), "draft", new Date()]);
    });
    if (output.length) drafts.getRange(drafts.getLastRow() + 1, 1, output.length, headers.length).setValues(output);
    SpreadsheetApp.flush();
    console.info(JSON.stringify({ spreadsheet: drafts.getParent().getUrl(), draftSheet: drafts.getName(), prepared: output.length, draftRows: drafts.getLastRow() - 1 }));
    return { prepared: output.length };
  } finally {
    lock.releaseLock();
  }
}

/** Run manually in the Apps Script editor; recipients always come from Waitlist. */
function prepareFamilyPilotNewsletter() {
  return prepareNewsletterDrafts({
    id: "family-pilot-guide-2026-12",
    title: "Una invitación especial a seguir Famdesc Family",
    summary: "Nardis Del Campo Soler, CEO y fundador de Famdesc, te invita personalmente a seguir los avances de nuestra prueba familiar privada.",
    url: "https://famdesc.com/es/blog/es/family-pilot-guide-2026/",
  });
}

/** Formal invitation linked to the December family beta update. */
function prepareDecemberFamilyInvitation() {
  return prepareNewsletterDrafts({
    id: "family-progress-2026-12",
    title: "Una invitación personal a Famdesc Family",
    summary: "Te invito a conocer cómo estamos construyendo, junto a las primeras familias, un espacio para preservar recuerdos, explorar nuestros árboles y mantenernos cerca. Lee los avances y acompáñanos en esta beta privada.",
    url: "https://famdesc.com/es/blog/es/famdesc-family-progress-december-2026/",
  });
}

/** Manual campaign send. Never install this function as a trigger. */
function sendPreparedFamilyNewsletter() {
  return sendPreparedNewsletterCampaign_("family-pilot-guide-2026-12");
}

/** Run manually after reviewing the December invitation drafts. */
function sendDecemberFamilyInvitation() {
  return sendPreparedNewsletterCampaign_("family-progress-2026-12");
}

function sendPreparedNewsletterCampaign_(campaignId) {
  const operator = getProperty_("NEWSLETTER_OPERATOR_EMAIL", "").toLowerCase();
  const from = getProperty_("NEWSLETTER_FROM_EMAIL", "");
  if (!operator || !isValidEmail_(operator) || !from || !isValidEmail_(from)) {
    throw new Error("Configure NEWSLETTER_OPERATOR_EMAIL and NEWSLETTER_FROM_EMAIL in Script Properties.");
  }
  if (Session.getEffectiveUser().getEmail().toLowerCase() !== operator) {
    throw new Error("Run this campaign from the configured newsletter operator account.");
  }
  if (!GmailApp.getAliases().some((alias) => alias.toLowerCase() === from.toLowerCase())) {
    throw new Error("Configure and verify " + from + " as a send-as alias on this Apps Script account first.");
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const logo = UrlFetchApp.fetch("https://famdesc.com/images/famdesc-email-logo.png").getBlob().setName("famdesc-logo.png");
    const sheet = getSheet_("Newsletter Drafts");
    if (sheet.getLastRow() < 2) return { sent: 0, skipped: 0 };
    ensureHeaders_(sheet, ["Campaign ID", "Email", "Subject", "Preview", "Article URL", "Unsubscribe URL", "Status", "Prepared At", "Sent At", "Error"]);
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 10).getValues();
    let sent = 0;
    let skipped = 0;
    rows.forEach((row, index) => {
      if (clean_(row[0]) !== campaignId || clean_(row[6]) !== "draft") return;
      const email = clean_(row[1]).toLowerCase();
      if (!isNewsletterRecipientEligible_(email)) {
        sheet.getRange(index + 2, 7).setValue("skipped");
        skipped++;
        return;
      }
      const subject = clean_(row[2]);
      const summary = clean_(row[3]);
      const articleUrl = clean_(row[4]);
      const unsubscribeUrl = clean_(row[5]);
      if (!subject || !summary || !/^https:\/\/famdesc\.com\//.test(articleUrl) || !unsubscribeUrl) throw new Error("Incomplete newsletter draft at row " + (index + 2));
      sheet.getRange(index + 2, 7).setValue("sending");
      SpreadsheetApp.flush();
      try {
        const text = "Hola,\n\nSoy Nardis Del Campo Soler, CEO y fundador de Famdesc. Te escribo personalmente porque eres parte de un pequeño grupo de invitados especiales a seguir Famdesc Family.\n\n" + summary + "\n\nLee el artículo: " + articleUrl + "\n\nLa participación en la beta se abrirá gradualmente. Gracias por acompañarnos.\n\nNardis Del Campo Soler\nCEO y fundador de Famdesc · Famdesc Family\n\nPara dejar de recibir novedades: " + unsubscribeUrl;
      const html = '<div style="font:16px/1.6 Arial,sans-serif;max-width:600px;margin:auto;color:#292522"><div style="border-bottom:3px solid #e87e6d;padding:18px 0"><img src="cid:famdescLogo" alt="Famdesc" width="64" height="64"><strong style="color:#c86251;font-size:22px">Famdesc Family</strong></div><p>Hola,</p><p>Soy Nardis Del Campo Soler, CEO y fundador de Famdesc. Te escribo personalmente porque eres parte de un pequeño grupo de <strong>invitados especiales</strong> a seguir Famdesc Family.</p><p>' + escapeNewsletterHtml_(summary) + '</p><p><a href="' + escapeNewsletterHtml_(articleUrl) + '" style="display:inline-block;background:#e87e6d;color:white;padding:12px 18px;border-radius:8px;text-decoration:none">Leer el artículo</a></p><p>La participación en la beta se abrirá gradualmente. Gracias por acompañarnos.</p><p>Nardis Del Campo Soler<br>CEO y fundador de Famdesc · Famdesc Family</p><p style="font-size:12px;color:#666">Si prefieres no recibir más novedades, <a href="' + escapeNewsletterHtml_(unsubscribeUrl) + '">date de baja aquí</a>.</p></div>';
      GmailApp.sendEmail(email, subject, text, { from, name: "Nardis Del Campo · Famdesc Family", htmlBody: html, replyTo: from, inlineImages: { famdescLogo: logo } });
        sheet.getRange(index + 2, 7).setValue("sent");
        sheet.getRange(index + 2, 9).setValue(new Date());
        sent++;
      } catch (error) {
        sheet.getRange(index + 2, 7).setValue("failed");
        sheet.getRange(index + 2, 10).setValue(String(error).slice(0, 300));
      }
    });
    return { sent, skipped };
  } finally {
    lock.releaseLock();
  }
}

function isNewsletterRecipientEligible_(email) {
  const sheet = getSheet_(CONFIG.waitlistSheetName);
  if (sheet.getLastRow() < 2) return false;
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, Math.max(sheet.getLastColumn(), 9)).getValues();
  const matching = rows.filter((row) => clean_(row[2]).toLowerCase() === email);
  return matching.length > 0 && !matching.some((row) => row[8]) && matching.some((row) =>
    clean_(row[5]).toLowerCase() === "yes" && ["Famdesc Social Platform", "Both"].indexOf(clean_(row[3])) !== -1);
}

function escapeNewsletterHtml_(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function unsubscribe_(token) {
  const sheet = getSheet_(CONFIG.waitlistSheetName);
  if (sheet.getLastRow() < 2) return json_({ success: false, message: "Link not found." });
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, Math.max(sheet.getLastColumn(), 9)).getValues();
  const match = rows.findIndex((row) => clean_(row[7]) === token);
  if (match < 0) return json_({ success: false, message: "Link not found." });
  const email = clean_(rows[match][2]).toLowerCase();
  rows.forEach((row, index) => {
    if (clean_(row[2]).toLowerCase() === email) sheet.getRange(index + 2, 9).setValue(new Date());
  });
  return ContentService.createTextOutput("You have been unsubscribed from Famdesc updates.");
}

function getSheet_(name) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();

  return spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
}

function ensureHeaders_(sheet, headers) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    return;
  }

  const lastColumn = Math.max(sheet.getLastColumn(), 1);
  const existingHeaders = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];

  headers.forEach((header) => {
    if (existingHeaders.indexOf(header) === -1) {
      sheet.getRange(1, sheet.getLastColumn() + 1).setValue(header);
    }
  });
}

function isAllowedOrigin_(origin) {
  if (!CONFIG.allowedOrigins.length) return true;
  if (!origin) return false;

  return CONFIG.allowedOrigins.indexOf(origin) !== -1;
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function clean_(value) {
  return String(value || "").trim();
}

function getProperty_(key, fallback) {
  return PropertiesService.getScriptProperties().getProperty(key) || fallback;
}

function json_(payload) {
  return ContentService.createTextOutput(
    JSON.stringify({
      version: SCRIPT_VERSION,
      ...payload,
    }),
  ).setMimeType(ContentService.MimeType.JSON);
}
