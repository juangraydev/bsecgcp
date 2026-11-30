import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const token = (await cookies()).get("bsector_session")?.value;
  if (!token) return NextResponse.json({ detail: "Authentication required." }, { status: 401, headers });
  const names = new URL(request.url).searchParams.getAll("name");
  if (names.length !== 1 || !names[0].trim() || names[0].length > 17) {
    return NextResponse.json({ detail: "Enter a valid character name." }, { status: 400, headers });
  }
  const result = await apiFetch(`/character/search?name=${encodeURIComponent(names[0].trim())}`, { headers: { Authorization: `Bearer ${token}` } });
  return NextResponse.json(result.data, { status: result.status, headers });
}
