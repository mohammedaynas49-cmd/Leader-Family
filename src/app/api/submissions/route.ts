import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { mutateDb } from "@/lib/storage";
import { submissionInputSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = submissionInputSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Formulaire incomplet." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const now = new Date().toISOString();
    const year = new Date().getFullYear();

    const created = await mutateDb((db) => {
      const seq = String(db.submissions.length + 1).padStart(4, "0");
      const reference = `DAK-${year}-${seq}`;
      const record = {
        id: crypto.randomUUID(),
        reference,
        type: input.type,
        status: "nouveau" as const,
        name: input.name,
        email: input.email,
        phone: input.phone,
        city: input.city,
        subject: input.subject,
        amountMad: input.amountMad,
        frequency: input.frequency,
        cause: input.cause,
        childId: input.childId,
        childName: input.childName,
        availability: input.availability,
        pole: input.pole,
        message: input.message || "",
        adminNote: "",
        createdAt: now,
        updatedAt: now,
      };
      db.submissions.unshift(record);

      // If someone submits a sponsorship intention for an available child, keep status intact
      // so the team confirms manually after calling the donor.
      return record;
    });

    return NextResponse.json(
      { ok: true, reference: created.reference, id: created.id },
      { status: 201 }
    );
  } catch (err) {
    console.error("[submissions]", err);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre demande pour le moment." },
      { status: 500 }
    );
  }
}
