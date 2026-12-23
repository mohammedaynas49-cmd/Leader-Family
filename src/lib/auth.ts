import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { buildCookieOptions } from "./cookies";
import type { AdminUser, PublicAdminUser, UserRole } from "./types";

export const SESSION_COOKIE = "dak_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getAuthSecret(): string {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16) {
    return process.env.AUTH_SECRET;
  }
  // Stable dev/preview fallback scoped to process (always set AUTH_SECRET in Vercel prod!)
  const g = globalThis as typeof globalThis & { __dakFallbackSecret?: string };
  if (!g.__dakFallbackSecret) {
    const seed = process.env.VERCEL_PROJECT_ID || process.env.HOSTNAME || "dar-al-karama-local-dev";
    g.__dakFallbackSecret = crypto
      .createHash("sha256")
      .update(`dak-session-v1:${seed}`)
      .digest("hex");
  }
  return g.__dakFallbackSecret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(keyHex, "hex");
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

export interface SessionPayload {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  exp: number;
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
}

function sign(data: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(data)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function createSessionToken(user: Pick<AdminUser, "id" | "email" | "name" | "role">): string {
  const payload: SessionPayload = {
    uid: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token?: string | null): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;
  const expectedSig = sign(encoded);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(base64UrlDecode(encoded)) as SessionPayload;
    if (!parsed.uid || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (parsed.role !== "admin" && parsed.role !== "editeur") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function toPublicUser(user: AdminUser): PublicAdminUser {
  const { passwordHash: _ignored, ...rest } = user;
  void _ignored;
  return rest;
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

/**
 * Checks the HttpOnly session cookie first, then falls back to `x-dak-session`
 * (proxy-safe custom header) and `Authorization: Bearer <token>` so embedded
 * preview iframes that block cookies or strip Authorization still work.
 */
export async function getSessionFromRequest(): Promise<SessionPayload | null> {
  const fromCookie = await getSessionFromCookies();
  if (fromCookie) return fromCookie;

  const hdrs = await headers();
  const customHeader = hdrs.get("x-dak-session")?.trim();
  if (customHeader) {
    const fromCustom = verifySessionToken(customHeader);
    if (fromCustom) return fromCustom;
  }

  const authHeader = hdrs.get("authorization") || "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    return verifySessionToken(authHeader.slice(7).trim());
  }
  return null;
}

export function getSessionCookieOptions(req?: Request) {
  return buildCookieOptions(req, {
    httpOnly: true,
    maxAge: SESSION_TTL_SECONDS,
  });
}
