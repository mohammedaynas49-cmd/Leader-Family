import crypto from "node:crypto";
import type { GoogleSheetsConfig, SiteTextEntry, TextGroup } from "./types";

const ALLOWED_GROUPS = new Set<TextGroup>([
  "topbar",
  "hero",
  "sections",
  "about",
  "transparency",
  "don",
  "parrainage",
  "benevolat",
  "contact",
  "documents",
  "footer",
]);

function inferGroup(key: string): TextGroup {
  if (key.startsWith("topbar_") || key.startsWith("nav_")) return "topbar";
  if (key.startsWith("hero_")) return "hero";
  if (key.startsWith("about_")) return "about";
  if (key.startsWith("transparency_")) return "transparency";
  if (key.startsWith("don_")) return "don";
  if (key.startsWith("parrainage_") || key.startsWith("sponsor_")) return "parrainage";
  if (key.startsWith("volunteer_") || key.startsWith("benevolat_")) return "benevolat";
  if (key.startsWith("contact_")) return "contact";
  if (key.startsWith("docs_") || key.startsWith("documents_")) return "documents";
  if (key.startsWith("footer_")) return "footer";
  return "sections";
}

function escapeCsvCell(value: string): string {
  // Neutralize CSV formula injection for spreadsheet apps
  const needsPrefix = /^[=+\-@\t\r]/.test(value);
  const safe = needsPrefix ? `'${value}` : value;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function textsToCsv(entries: SiteTextEntry[]): string {
  const header = ["key", "fr", "ar", "group", "label"].join(",");
  const rows = entries.map((e) =>
    [e.key, e.fr, e.ar, e.group, e.label].map((c) => escapeCsvCell(String(c ?? ""))).join(",")
  );
  return [header, ...rows].join("\r\n");
}

export function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  const text = csvText.replace(/^\uFEFF/, "");

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

function unprefixFormula(val: string): string {
  if (/^'[=+\-@\t\r]/.test(val)) {
    return val.slice(1);
  }
  return val;
}

export function mergeSheetRowsIntoTexts(
  existing: SiteTextEntry[],
  rows: string[][]
): { merged: SiteTextEntry[]; updatedCount: number; addedCount: number } {
  if (rows.length === 0) return { merged: existing, updatedCount: 0, addedCount: 0 };

  const header = rows[0].map((h) => h.trim().toLowerCase());
  let keyIdx = header.findIndex((h) => ["key", "cle", "clé", "id"].includes(h));
  let frIdx = header.findIndex((h) => ["fr", "francais", "français", "french"].includes(h));
  let arIdx = header.findIndex((h) => ["ar", "arabe", "arabic", "عربي"].includes(h));
  const groupIdx = header.findIndex((h) => ["group", "groupe", "section"].includes(h));
  const labelIdx = header.findIndex((h) => ["label", "libelle", "libellé", "description"].includes(h));

  const startRow = keyIdx >= 0 || frIdx >= 0 || arIdx >= 0 ? 1 : 0;
  if (keyIdx < 0) keyIdx = 0;
  if (frIdx < 0) frIdx = 1;
  if (arIdx < 0) arIdx = 2;

  const map = new Map<string, SiteTextEntry>();
  for (const item of existing) {
    map.set(item.key, { ...item });
  }

  const now = new Date().toISOString();
  let updatedCount = 0;
  let addedCount = 0;

  for (let i = startRow; i < rows.length; i++) {
    const row = rows[i];
    const key = (row[keyIdx] ?? "").trim();
    if (!key || !/^[a-zA-Z0-9_.-]+$/.test(key)) continue;

    const fr = unprefixFormula((row[frIdx] ?? "").trim());
    const ar = unprefixFormula((row[arIdx] ?? "").trim());
    const rawGroup = groupIdx >= 0 ? (row[groupIdx] ?? "").trim().toLowerCase() : "";
    const label = labelIdx >= 0 ? (row[labelIdx] ?? "").trim() : "";

    const prev = map.get(key);
    if (prev) {
      let changed = false;
      if (fr && fr !== prev.fr) {
        prev.fr = fr;
        changed = true;
      }
      if (ar && ar !== prev.ar) {
        prev.ar = ar;
        changed = true;
      }
      if (label && label !== prev.label) {
        prev.label = label;
        changed = true;
      }
      if (changed) {
        prev.updatedAt = now;
        updatedCount++;
      }
    } else if (fr || ar) {
      const group: TextGroup = ALLOWED_GROUPS.has(rawGroup as TextGroup)
        ? (rawGroup as TextGroup)
        : inferGroup(key);
      map.set(key, {
        key,
        group,
        label: label || key,
        fr,
        ar,
        updatedAt: now,
      });
      addedCount++;
    }
  }

  return { merged: Array.from(map.values()), updatedCount, addedCount };
}

function getServiceAccountCredentials(): { email: string; privateKey: string } | null {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim();
  if (!email || !rawKey) return null;
  const privateKey = rawKey.replace(/\\n/g, "\n");
  if (!privateKey.includes("BEGIN") || !privateKey.includes("PRIVATE KEY")) return null;
  return { email, privateKey };
}

export function getSheetsCapabilities(config: GoogleSheetsConfig) {
  const hasServiceAccount = Boolean(getServiceAccountCredentials());
  const effectiveSpreadsheetId =
    config.spreadsheetId?.trim() || process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim() || "";
  const effectiveCsvUrl =
    config.csvUrl?.trim() || process.env.GOOGLE_SHEETS_CSV_URL?.trim() || "";
  const effectiveTabName =
    config.tabName?.trim() || process.env.GOOGLE_SHEETS_TAB_NAME?.trim() || "Textes du site";

  return {
    spreadsheetId: effectiveSpreadsheetId,
    tabName: effectiveTabName,
    driveFolderId:
      config.driveFolderId?.trim() || process.env.GOOGLE_DRIVE_FOLDER_ID?.trim() || "",
    csvUrl: effectiveCsvUrl,
    hasServiceAccount,
    serviceAccountEmail: hasServiceAccount
      ? process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() || ""
      : "",
    canPull: Boolean(effectiveCsvUrl || (hasServiceAccount && effectiveSpreadsheetId)),
    canPush: Boolean(hasServiceAccount && effectiveSpreadsheetId),
  };
}

function b64url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function getGoogleAccessToken(scope: string): Promise<string> {
  const creds = getServiceAccountCredentials();
  if (!creds) {
    throw new Error(
      "Compte de service Google non configuré. Ajoutez GOOGLE_SERVICE_ACCOUNT_EMAIL et GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY dans les variables d'environnement."
    );
  }
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({
      iss: creds.email,
      scope,
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })
  );
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const signature = b64url(signer.sign(creds.privateKey));
  const assertion = `${header}.${claim}.${signature}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Authentification Google échouée (${res.status}) : ${errText.slice(0, 180)}`);
  }
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) throw new Error("Jeton Google introuvable dans la réponse OAuth.");
  return data.access_token;
}

export async function pullRowsFromGoogleSheets(
  config: GoogleSheetsConfig
): Promise<{ rows: string[][]; method: "api" | "csv" }> {
  const caps = getSheetsCapabilities(config);

  // Prefer official Sheets API v4 when Service Account is present
  if (caps.hasServiceAccount && caps.spreadsheetId) {
    const token = await getGoogleAccessToken(
      "https://www.googleapis.com/auth/spreadsheets.readonly"
    );
    const range = encodeURIComponent(`'${caps.tabName.replace(/'/g, "''")}'!A1:E1000`);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      caps.spreadsheetId
    )}/values/${range}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Lecture Google Sheets API impossible (${res.status}) : ${txt.slice(0, 200)}`);
    }
    const json = (await res.json()) as { values?: string[][] };
    return { rows: json.values ?? [], method: "api" };
  }

  // Fallback: published CSV URL (read-only)
  if (caps.csvUrl) {
    const parsedUrl = new URL(caps.csvUrl);
    if (parsedUrl.protocol !== "https:") {
      throw new Error("L'URL CSV Google Sheets doit utiliser HTTPS.");
    }
    const res = await fetch(caps.csvUrl, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Téléchargement CSV impossible (${res.status}). Vérifiez que la feuille est publiée sur le web.`);
    }
    const text = await res.text();
    if (text.trim().startsWith("<!DOCTYPE html") || text.trim().startsWith("<html")) {
      throw new Error("Google Sheets a renvoyé une page de connexion au lieu d'un CSV. Publiez la feuille au format CSV ou configurez un compte de service.");
    }
    return { rows: parseCsvRows(text), method: "csv" };
  }

  throw new Error(
    "Aucune connexion Google Sheets active. Renseignez une URL CSV publiée ou configurez GOOGLE_SERVICE_ACCOUNT_EMAIL et GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY."
  );
}

export async function pushTextsToGoogleSheets(
  config: GoogleSheetsConfig,
  entries: SiteTextEntry[]
): Promise<{ rowCount: number }> {
  const caps = getSheetsCapabilities(config);
  if (!caps.canPush) {
    throw new Error(
      "Écriture impossible : configurez un compte de service Google (GOOGLE_SERVICE_ACCOUNT_EMAIL et GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY) et partagez la feuille avec cet email en mode Éditeur."
    );
  }
  const token = await getGoogleAccessToken("https://www.googleapis.com/auth/spreadsheets");
  const safeTab = `'${caps.tabName.replace(/'/g, "''")}'`;
  const values: string[][] = [
    ["key", "fr", "ar", "group", "label"],
    ...entries.map((e) => [e.key, e.fr, e.ar, e.group, e.label]),
  ];

  // Clear existing range first so deleted keys disappear cleanly
  const clearUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    caps.spreadsheetId
  )}/values/${encodeURIComponent(`${safeTab}!A1:E2000`)}:clear`;
  await fetch(clearUrl, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    caps.spreadsheetId
  )}/values/${encodeURIComponent(`${safeTab}!A1:E${values.length}`)}?valueInputOption=RAW`;
  const res = await fetch(updateUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ values }),
    cache: "no-store",
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Écriture Google Sheets échouée (${res.status}) : ${txt.slice(0, 200)}`);
  }
  return { rowCount: entries.length };
}
