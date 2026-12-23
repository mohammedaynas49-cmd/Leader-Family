"use client";

const TOKEN_STORAGE_KEY = "dak_admin_token";

type WindowWithToken = Window & { __dakAdminToken?: string | null };

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  const w = window as WindowWithToken;
  if (w.__dakAdminToken) return w.__dakAdminToken;
  try {
    const stored = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (stored) {
      w.__dakAdminToken = stored;
      return stored;
    }
  } catch {
    // Storage may be restricted in strict sandboxed iframes
  }
  return null;
}

export function setAdminToken(token: string | null) {
  if (typeof window === "undefined") return;
  const w = window as WindowWithToken;
  w.__dakAdminToken = token;
  try {
    if (token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota/security errors in restricted iframes
  }
}

export function adminFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const token = getAdminToken();
  const headers = new Headers(init?.headers);
  if (token) {
    if (!headers.has("X-DAK-Session")) {
      headers.set("X-DAK-Session", token);
    }
    if (!headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }
  return fetch(input, {
    ...init,
    credentials: "same-origin",
    headers,
  });
}

export async function adminDownload(url: string, fallbackFilename: string): Promise<void> {
  const res = await adminFetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Téléchargement impossible.");
  }
  const blob = await res.blob();
  const disposition = res.headers.get("content-disposition") || "";
  const match = /filename="([^"]+)"/.exec(disposition);
  const filename = match?.[1] || fallbackFilename;

  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
