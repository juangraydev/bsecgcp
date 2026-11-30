import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api";

export async function GET() {
  const token = (await cookies()).get("bsector_session")?.value;
  if (!token) return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  const result = await apiFetch("/dashboard", { headers: { Authorization: `Bearer ${token}` } });
  return NextResponse.json(result.data, { status: result.status });
}
