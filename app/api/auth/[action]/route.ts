import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { apiFetch, originError, sameOrigin } from "@/lib/api";
import { isChallengeResponse, isLoginResponse } from "@/lib/types";

const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" };

export async function GET(_request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (action !== "two-factor") return NextResponse.json({ detail: "Not found." }, { status: 404 });
  const challenge = (await cookies()).get("bsector_challenge")?.value;
  if (!challenge) return NextResponse.json({ detail: "Sign in again to continue." }, { status: 401 });
  const result = await apiFetch("/auth/two-factor", { headers: { Authorization: `Bearer ${challenge}` } });
  return NextResponse.json(result.data, { status: result.status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  if (!sameOrigin(request)) return originError();
  const { action } = await params;
  if (!["login", "register", "logout", "two-factor"].includes(action)) {
    return NextResponse.json({ detail: "Not found." }, { status: 404 });
  }
  if (action === "logout") {
    const token = (await cookies()).get("bsector_session")?.value;
    if (token) {
      const result = await apiFetch("/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      if (result.status !== 200 && result.status !== 401) {
        return NextResponse.json(result.data, { status: result.status });
      }
    }
    const response = NextResponse.json({ message: "Signed out." });
    response.cookies.set("bsector_session", "", { ...cookieOptions, maxAge: 0 });
    response.cookies.set("bsector_challenge", "", { ...cookieOptions, maxAge: 0 });
    return response;
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid request." }, { status: 400 });
  }
  const challenge = action === "two-factor" ? (await cookies()).get("bsector_challenge")?.value : undefined;
  if (action === "two-factor" && !challenge) {
    return NextResponse.json({ detail: "Sign in again to continue." }, { status: 401 });
  }
  const result = await apiFetch(`/auth/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(challenge ? { Authorization: `Bearer ${challenge}` } : {}) },
    body: JSON.stringify(body),
  });
  if (action === "login" && result.status === 200) {
    if (!isChallengeResponse(result.data)) {
      console.error("GameCP API returned an invalid login challenge.");
      return NextResponse.json({ detail: "The GameCP API returned an invalid response." }, { status: 502 });
    }
    const response = NextResponse.json({ two_factor_required: true }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set("bsector_session", "", { ...cookieOptions, maxAge: 0 });
    response.cookies.set("bsector_challenge", result.data.challenge, { ...cookieOptions, maxAge: result.data.expires_in });
    return response;
  }
  if (action === "two-factor" && result.status === 200) {
    if (!isLoginResponse(result.data)) {
      console.error("GameCP API returned an invalid verification response.");
      return NextResponse.json({ detail: "The GameCP API returned an invalid response." }, { status: 502 });
    }
    const response = NextResponse.json({ message: "Signed in." }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set("bsector_session", result.data.token, {
      ...cookieOptions, maxAge: result.data.expires_in,
    });
    response.cookies.set("bsector_challenge", "", { ...cookieOptions, maxAge: 0 });
    return response;
  }
  return NextResponse.json(result.data, { status: result.status });
}
