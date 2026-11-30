import { NextResponse } from "next/server";

const apiUrl = process.env.API_URL || "http://127.0.0.1:8000";

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function apiFetch(path: string, options: RequestInit = {}): Promise<{ status: number; data: unknown }> {
  try {
    const response = await fetch(`${apiUrl}${path}`, { ...options, cache: "no-store", signal: AbortSignal.timeout(35000) });
    const data: unknown = await response.json();
    return { status: response.status, data };
  } catch (error) {
    console.error("GameCP API request failed:", error instanceof Error ? error.message : "Unknown error");
    return { status: 503, data: { detail: "The GameCP API is unavailable." } };
  }
}

export function originError() {
  return NextResponse.json({ detail: "Invalid request origin." }, { status: 403 });
}
