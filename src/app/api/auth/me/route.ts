import { NextResponse } from "next/server";
import { requireEditorSession } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, error } = await requireEditorSession();
  if (error) return error;
  return NextResponse.json({ user: session });
}
