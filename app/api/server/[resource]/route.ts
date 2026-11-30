import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { apiFetch } from "@/lib/api";

const paths: Record<string, string> = {
  "banned-users": "/server/banned-users",
  status: "/server/status",
  wealth: "/server/wealth",
};
const headers = { "Cache-Control": "no-store" };

export async function GET(_request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  if (!Object.hasOwn(paths, resource)) {
    return NextResponse.json({ detail: "Not found." }, { status: 404, headers });
  }
  const token = (await cookies()).get("bsector_session")?.value;
  if (!token) return NextResponse.json({ detail: "Authentication required." }, { status: 401, headers });
  const session = await apiFetch("/dashboard", { headers: { Authorization: `Bearer ${token}` } });
  if (session.status === 401) return NextResponse.json({ detail: "Authentication required." }, { status: 401, headers });
  if (session.status !== 200) return NextResponse.json({ detail: "Unable to verify your session." }, { status: 503, headers });

  const configuredUrl = process.env.DESKTOP_API_URL;
  if (!configuredUrl) {
    console.error("DESKTOP_API_URL is not configured.");
    return NextResponse.json({ detail: "Server data API is not configured." }, { status: 503, headers });
  }
  try {
    const base = new URL(configuredUrl);
    if (!["http:", "https:"].includes(base.protocol) || base.username || base.password
      || base.pathname !== "/" || base.search || base.hash) {
      console.error("DESKTOP_API_URL must be an HTTP(S) origin without credentials or a path.");
      return NextResponse.json({ detail: "Server data API configuration is invalid." }, { status: 503, headers });
    }
    const response = await fetch(new URL(paths[resource], base), {
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      console.error(`Desktop API returned HTTP ${response.status}.`);
      return NextResponse.json({ detail: "Server data is unavailable." }, { status: 503, headers });
    }
    const data: unknown = await response.json();
    return NextResponse.json(data, { headers });
  } catch (error) {
    console.error("Desktop API request failed:", error instanceof Error ? error.name : "Unknown error");
    return NextResponse.json({ detail: "Server data is unavailable." }, { status: 503, headers });
  }
}
