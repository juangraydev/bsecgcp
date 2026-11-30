import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api";

export async function GET(request: Request) {
  const token = (await cookies()).get("bsector_session")?.value;
  if (!token) return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  const serials = new URL(request.url).searchParams.getAll("serial");
  if (serials.length > 1 || (serials.length === 1 && (!/^[1-9][0-9]*$/.test(serials[0]) || Number(serials[0]) > 2147483647))) {
    return NextResponse.json({ detail: "Invalid character." }, { status: 400 });
  }
  const query = serials.length ? `?serial=${serials[0]}` : "";
  const result = await apiFetch(`/character/my-characters${query}`, { headers: { Authorization: `Bearer ${token}` } });
  return NextResponse.json(result.data, { status: result.status, headers: { "Cache-Control": "no-store" } });
}
