"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getDetail, isRecord } from "@/lib/types";

export default function TwoFactorAccountPage() {
  const [status, setStatus] = useState<"loading" | "enabled" | "error">("loading");
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/account/two-factor", { cache: "no-store", signal: controller.signal });
        const result: unknown = await response.json();
        if (!response.ok) {
          setNeedsLogin(response.status === 401);
          setError(getDetail(result) || "Unable to check two-factor authentication.");
          setStatus("error");
        } else if (isRecord(result) && result.enabled === true) {
          setStatus("enabled");
        } else {
          setError("The service returned an invalid response.");
          setStatus("error");
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to reach the service. Please try again.");
          setStatus("error");
        }
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  return (
    <main className="dashboard-page">
      <div className="dashboard-content overview-content">
        <div className="dashboard-heading account-change-page-heading"><div><span className="eyebrow">ACCOUNT SECURITY</span><h1>2FA Auth<span className="accent">.</span></h1><p>Protect your GameCP account with an authenticator app.</p></div></div>
        <section className="account-change-card">
          <div className="account-change-heading"><div className="account-change-icon" aria-hidden="true">◇</div><div><h2>Authenticator app</h2><p>Two-factor authentication is required for every GameCP login.</p></div></div>
          {status === "loading" && <p>Checking your account...</p>}
          {status === "error" && <div className="notice" role="alert">{error}{needsLogin && <> <Link href="/">Sign in</Link></>}</div>}
          {status === "enabled" && <><div className="account-change-success" role="status">Two-factor authentication is enabled.</div><p>Lost your authenticator or need to change devices? Contact an administrator to reset it. You will set up a new authenticator the next time you sign in.</p></>}
        </section>
      </div>
    </main>
  );
}
