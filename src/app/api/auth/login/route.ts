import { NextResponse } from "next/server";
import { z } from "zod";
import {
  SESSION_COOKIE,
  createSessionToken,
  getSessionCookieOptions,
  toPublicUser,
  verifyPassword,
} from "@/lib/auth";
import { isCrossSiteEmbedRequest } from "@/lib/cookies";
import { appendAudit, mutateDb } from "@/lib/storage";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Email et mot de passe requis." }, { status: 400 });
    }
    const email = parsed.data.email.toLowerCase();
    const password = parsed.data.password;

    const result = await mutateDb((db) => {
      const user = db.users.find((u) => u.email.toLowerCase() === email);
      if (!user || !user.active || !verifyPassword(password, user.passwordHash)) {
        return null;
      }
      user.lastLoginAt = new Date().toISOString();
      appendAudit(db, {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: "auth",
        section: "Connexion",
        summary: `Connexion réussie (${user.email})`,
      });
      return toPublicUser(user);
    });

    if (!result) {
      return NextResponse.json(
        { error: "Identifiants invalides ou compte désactivé." },
        { status: 401 }
      );
    }

    const token = createSessionToken(result);
    // On first-party Vercel production, keep token exclusively in the HttpOnly cookie.
    // On embedded cross-site previews or non-Vercel local environments, also return
    // the signed token so strict cookie-blocking iframes can authenticate via Bearer header.
    const includeBearerFallback =
      isCrossSiteEmbedRequest(req) || process.env.VERCEL !== "1";
    const res = NextResponse.json(
      includeBearerFallback
        ? { ok: true, user: result, token }
        : { ok: true, user: result }
    );
    res.cookies.set(SESSION_COOKIE, token, getSessionCookieOptions(req));
    return res;
  } catch (err) {
    console.error("[auth/login]", err);
    return NextResponse.json({ error: "Erreur lors de la connexion." }, { status: 500 });
  }
}
