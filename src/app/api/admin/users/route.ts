import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { hashPassword, toPublicUser } from "@/lib/auth";
import { appendAudit, mutateDb, readDb } from "@/lib/storage";
import { userCreateSchema, userUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireAdminSession();
  if (error) return error;
  const db = await readDb();
  return NextResponse.json({ users: db.users.map(toPublicUser) });
}

export async function POST(req: Request) {
  const { session, error } = await requireAdminSession();
  if (error) return error;

  try {
    const parsed = userCreateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const result = await mutateDb((db) => {
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { conflict: true as const };
      }
      db.users.push({
        id: `usr-${crypto.randomUUID().slice(0, 8)}`,
        name: parsed.data.name,
        email,
        role: parsed.data.role,
        active: parsed.data.active,
        passwordHash: hashPassword(parsed.data.password),
        createdAt: new Date().toISOString(),
      });
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "create",
        section: "Utilisateurs",
        summary: `Compte créé : ${email} (${parsed.data.role})`,
      });
      return { conflict: false as const, users: db.users.map(toPublicUser) };
    });

    if (result.conflict) {
      return NextResponse.json({ error: "Un compte existe déjà avec cet email." }, { status: 409 });
    }
    return NextResponse.json({ ok: true, users: result.users }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Création impossible." }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const { session, error } = await requireAdminSession();
  if (error) return error;

  try {
    const raw = (await req.json()) as { id?: string };
    const id = raw.id?.trim();
    if (!id) return NextResponse.json({ error: "ID manquant." }, { status: 400 });

    const parsed = userUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      const target = db.users.find((u) => u.id === id);
      if (!target) return { error: "Compte introuvable.", status: 404 as const };

      const willBeAdmin = (parsed.data.role ?? target.role) === "admin";
      const willBeActive = parsed.data.active ?? target.active;
      const otherActiveAdmins = db.users.filter(
        (u) => u.id !== id && u.role === "admin" && u.active
      ).length;

      if (target.role === "admin" && target.active && (!willBeAdmin || !willBeActive) && otherActiveAdmins === 0) {
        return {
          error: "Impossible de désactiver ou rétrograder le dernier administrateur actif.",
          status: 400 as const,
        };
      }

      if (parsed.data.name) target.name = parsed.data.name;
      if (parsed.data.role) target.role = parsed.data.role;
      if (typeof parsed.data.active === "boolean") target.active = parsed.data.active;
      if (parsed.data.password && parsed.data.password.length >= 8) {
        target.passwordHash = hashPassword(parsed.data.password);
      }

      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "update",
        section: "Utilisateurs",
        summary: `Compte modifié : ${target.email} (${target.role}, ${target.active ? "actif" : "inactif"})`,
      });
      return { users: db.users.map(toPublicUser) };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, users: result.users });
  } catch {
    return NextResponse.json({ error: "Mise à jour impossible." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { session, error } = await requireAdminSession();
  if (error) return error;

  const id = new URL(req.url).searchParams.get("id")?.trim();
  if (!id) return NextResponse.json({ error: "ID manquant." }, { status: 400 });
  if (id === session.uid) {
    return NextResponse.json(
      { error: "Vous ne pouvez pas supprimer votre propre compte connecté." },
      { status: 400 }
    );
  }

  const result = await mutateDb((db) => {
    const target = db.users.find((u) => u.id === id);
    if (!target) return { error: "Compte introuvable.", status: 404 as const };
    const remainingAdmins = db.users.filter(
      (u) => u.id !== id && u.role === "admin" && u.active
    ).length;
    if (target.role === "admin" && target.active && remainingAdmins === 0) {
      return {
        error: "Impossible de supprimer le dernier administrateur actif.",
        status: 400 as const,
      };
    }
    db.users = db.users.filter((u) => u.id !== id);
    appendAudit(db, {
      userId: session.uid,
      userName: session.name,
      userRole: session.role,
      action: "delete",
      section: "Utilisateurs",
      summary: `Compte supprimé : ${target.email}`,
    });
    return { users: db.users.map(toPublicUser) };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true, users: result.users });
}
