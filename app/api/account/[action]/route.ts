import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { apiFetch, originError, sameOrigin } from "@/lib/api";

export async function GET(_request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (action !== "two-factor") return NextResponse.json({ detail: "Not found." }, { status: 404 });
  const token = (await cookies()).get("bsector_session")?.value;
  if (!token) return NextResponse.json({ detail: "Please sign in again." }, { status: 401 });
  const result = await apiFetch("/account/two-factor", { headers: { Authorization: `Bearer ${token}` } });
  return NextResponse.json(result.data, { status: result.status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  if (!sameOrigin(request)) return originError();
  const { action } = await params;
  if (!["change-pin", "change-password"].includes(action)) {
    return NextResponse.json({ detail: "Not found." }, { status: 404 });
  }
  const token = (await cookies()).get("bsector_session")?.value;
  if (!token) return NextResponse.json({ detail: "Please sign in again." }, { status: 401 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid request." }, { status: 400 });
  }
  const result = await apiFetch(`/account/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  return NextResponse.json(result.data, { status: result.status, headers: { "Cache-Control": "no-store" } });
}
