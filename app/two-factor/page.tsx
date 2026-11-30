"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDetail, isTwoFactorSetup } from "@/lib/types";
import type { TwoFactorSetup } from "@/lib/types";

export default function TwoFactorPage() {
  const router = useRouter();
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/auth/two-factor", { cache: "no-store", signal: controller.signal });
        const result: unknown = await response.json();
        if (!response.ok) {
          setNeedsLogin(response.status === 401);
          setError(getDetail(result) || "Unable to load two-factor authentication.");
        } else if (isTwoFactorSetup(result)) {
          setSetup(result);
        } else {
          setError("The service returned an invalid response.");
        }
      } catch {
        if (!controller.signal.aborted) setError("Unable to reach the service. Please try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!/^[0-9]{6}$/.test(code)) {
      setError("Enter the 6-digit code from your authenticator app.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/two-factor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        setNeedsLogin(response.status === 401);
        setError(getDetail(result) || "Unable to verify your code.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Unable to reach the service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <section className="auth-card">
        <div className="brand"><span className="brand-mark">B</span><span>B-SECTOR <small>GAMECP</small></span></div>
        <div className="card-heading">
          <span className="eyebrow">ACCOUNT SECURITY</span>
          <h1>{setup?.setup_required ? "Set up 2FA." : "Verify your identity."}</h1>
          <p>{setup?.setup_required ? "Scan this code with your authenticator app, then enter the 6-digit code." : "Enter the 6-digit code from your authenticator app."}</p>
        </div>
        {loading && <p className="two-factor-loading">Loading...</p>}
        {error && <div className="notice" role="alert">{error}{needsLogin && <> <Link href="/">Sign in</Link></>}</div>}
        {setup?.setup_required && <div className="two-factor-setup">
          <Image src={setup.qr_code} alt="Authenticator setup QR code" width={180} height={180} unoptimized />
          <p>Can&apos;t scan? Enter this key manually:</p>
          <code>{setup.secret}</code>
          <p>Keep this key private. Anyone with it can generate your codes.</p>
        </div>}
        {setup && <form onSubmit={submit}>
          <label>Authenticator code<input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="6-digit code" required disabled={busy || needsLogin} /></label>
          <button className="primary-button" disabled={busy || needsLogin}>{busy ? "VERIFYING..." : "VERIFY & SIGN IN"} <span aria-hidden="true">→</span></button>
        </form>}
        <div className="switch-mode"><Link href="/">Back to sign in</Link></div>
      </section>
      <div className="auth-footer">B-SECTOR GAMECP <span>•</span> YOUR ACCOUNT. YOUR ADVENTURE.</div>
    </main>
  );
}
