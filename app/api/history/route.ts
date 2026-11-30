import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const token = (await cookies()).get("bsector_session")?.value;
  if (!token) return NextResponse.json({ detail: "Authentication required." }, { status: 401, headers });
  const params = new URL(request.url).searchParams;
  const names = params.getAll("name");
  const days = params.getAll("day");
  const files = params.getAll("file");
  if (names.length !== 1 || !names[0].trim() || names[0].length > 17
      || days.length !== 1 || !/^\d{4}-\d{2}-\d{2}$/.test(days[0])
      || files.length > 1 || (files.length === 1 && (!files[0] || files[0].length > 512))) {
    return NextResponse.json({ detail: "Invalid history request." }, { status: 400, headers });
  }
  const query = new URLSearchParams({ name: names[0].trim(), day: days[0] });
  if (files.length) query.set("file", files[0]);
  const path = files.length ? "/character/history/items/file" : "/character/history/items";
  const result = await apiFetch(`${path}?${query}`, { headers: { Authorization: `Bearer ${token}` } });
  return NextResponse.json(result.data, { status: result.status, headers });
}
