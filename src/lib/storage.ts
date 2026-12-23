import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { AuditEntry, PublicSiteData, SiteDatabase, UserRole } from "./types";
import { buildSeedDatabase } from "./seed";
import { buildTextMap } from "./i18n";
import { getSheetsCapabilities } from "./google-sheets";

const KV_KEY = "dar_al_karama_cms_v1";

export type StorageMode = "vercel_kv" | "local_file" | "tmp_ephemeral";

function getKvConfig(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

function getLocalDbPath(): { filePath: string; mode: StorageMode } {
  if (process.env.VERCEL === "1") {
    return { filePath: "/tmp/dar-al-karama-db.json", mode: "tmp_ephemeral" };
  }
  return {
    filePath: path.join(process.cwd(), "data", "runtime-db.json"),
    mode: "local_file",
  };
}

export function getStorageMode(): StorageMode {
  if (getKvConfig()) return "vercel_kv";
  return getLocalDbPath().mode;
}

async function kvGet(): Promise<SiteDatabase | null> {
  const kv = getKvConfig();
  if (!kv) return null;
  const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
    headers: { Authorization: `Bearer ${kv.token}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KV read failed (${res.status})`);
  const json = (await res.json()) as { result?: string | null };
  if (!json.result) return null;
  return JSON.parse(json.result) as SiteDatabase;
}

async function kvSet(db: SiteDatabase): Promise<void> {
  const kv = getKvConfig();
  if (!kv) return;
  const res = await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${kv.token}`,
      "Content-Type": "text/plain",
    },
    body: JSON.stringify(db),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KV write failed (${res.status})`);
}

function ensureDir(filePath: string) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function readLocalFile(): SiteDatabase | null {
  const { filePath } = getLocalDbPath();
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw) as SiteDatabase;
  } catch {
    return null;
  }
}

function writeLocalFile(db: SiteDatabase): void {
  const { filePath } = getLocalDbPath();
  ensureDir(filePath);
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);
}

// Keep a short-lived global cache to prevent repeated seeding during concurrent SSR calls
const g = globalThis as typeof globalThis & { __dakWriteLock?: Promise<void> };

export async function readDb(): Promise<SiteDatabase> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const existing = await kvGet();
      if (existing && Array.isArray(existing.texts)) {
        return existing;
      }
      const seeded = buildSeedDatabase();
      await kvSet(seeded);
      return seeded;
    } catch (err) {
      console.error("[storage] KV fallback to local:", err);
    }
  }

  const local = readLocalFile();
  if (local && Array.isArray(local.texts)) {
    return local;
  }

  const seeded = buildSeedDatabase();
  try {
    writeLocalFile(seeded);
  } catch (err) {
    console.error("[storage] Could not persist initial seed file:", err);
  }
  return seeded;
}

export async function writeDb(db: SiteDatabase): Promise<void> {
  db.updatedAt = new Date().toISOString();
  const kv = getKvConfig();
  if (kv) {
    await kvSet(db);
    return;
  }
  writeLocalFile(db);
}

export async function mutateDb<T>(mutator: (db: SiteDatabase) => T | Promise<T>): Promise<T> {
  const prevLock = g.__dakWriteLock ?? Promise.resolve();
  let release!: () => void;
  g.__dakWriteLock = new Promise<void>((res) => {
    release = res;
  });

  await prevLock;
  try {
    const db = await readDb();
    const result = await mutator(db);
    await writeDb(db);
    return result;
  } finally {
    release();
  }
}

export function appendAudit(
  db: SiteDatabase,
  entry: {
    userId: string;
    userName: string;
    userRole: UserRole;
    action: AuditEntry["action"];
    section: string;
    summary: string;
  }
) {
  db.audit.unshift({
    id: crypto.randomUUID(),
    ...entry,
    createdAt: new Date().toISOString(),
  });
  if (db.audit.length > 150) {
    db.audit = db.audit.slice(0, 150);
  }
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const db = await readDb();
  const caps = getSheetsCapabilities(db.sheets);

  return {
    updatedAt: db.updatedAt,
    texts: buildTextMap(db.texts),
    textsCount: db.texts.length,
    metrics: [...db.metrics].sort((a, b) => a.order - b.order),
    pillars: [...db.pillars].sort((a, b) => a.order - b.order),
    actions: [...db.actions]
      .filter((a) => a.published)
      .sort((a, b) => a.order - b.order),
    news: [...db.news]
      .filter((n) => n.published)
      .sort((a, b) => b.date.localeCompare(a.date)),
    team: [...db.team].sort((a, b) => a.order - b.order),
    testimonials: [...db.testimonials].sort((a, b) => a.order - b.order),
    partners: [...db.partners].sort((a, b) => a.order - b.order),
    children: [...db.children],
    transparency: [...db.transparency].sort((a, b) => a.order - b.order),
    milestones: [...db.milestones].sort((a, b) => a.order - b.order),
    cities: [...db.cities].sort((a, b) => a.order - b.order),
    donationTiers: [...db.donationTiers].sort((a, b) => a.order - b.order),
    sheets: {
      spreadsheetId: caps.spreadsheetId,
      tabName: caps.tabName,
      driveFolderId: caps.driveFolderId,
      lastSyncAt: db.sheets.lastSyncAt,
      lastSyncStatus: db.sheets.lastSyncStatus,
      lastSyncCount: db.sheets.lastSyncCount ?? db.texts.length,
      configuredRead: caps.canPull,
      configuredWrite: caps.canPush,
    },
  };
}
