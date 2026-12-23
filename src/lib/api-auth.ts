import { NextResponse } from "next/server";
import { getSessionFromRequest, type SessionPayload } from "./auth";
import { readDb } from "./storage";

export async function requireEditorSession(): Promise<
  { session: SessionPayload; error: null } | { session: null; error: NextResponse }
> {
  const session = await getSessionFromRequest();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: "Authentification requise." }, { status: 401 }),
    };
  }
  const db = await readDb();
  const user = db.users.find((u) => u.id === session.uid && u.active);
  if (!user) {
    return {
      session: null,
      error: NextResponse.json({ error: "Compte désactivé ou introuvable." }, { status: 401 }),
    };
  }
  return {
    session: { ...session, role: user.role, name: user.name, email: user.email },
    error: null,
  };
}

export async function requireAdminSession(): Promise<
  { session: SessionPayload; error: null } | { session: null; error: NextResponse }
> {
  const check = await requireEditorSession();
  if (check.error) return check;
  if (check.session.role !== "admin") {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Action réservée aux administrateurs." },
        { status: 403 }
      ),
    };
  }
  return check;
}
