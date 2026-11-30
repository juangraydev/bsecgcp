"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { getDetail, isRecord } from "@/lib/types";

type Credential = "pin" | "password";
const empty = { current: "", verification: "", next: "", confirm: "" };

export default function AccountChangeForm({ credential }: { credential: Credential }) {
  const isPin = credential === "pin";
  const label = isPin ? "PIN" : "password";
  const [values, setValues] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setNeedsLogin(false);
    if (values.next !== values.confirm) {
      setError(`The new ${label} and confirmation do not match.`);
      return;
    }
    if (values.current === values.next) {
      setError(`Choose a ${label} different from your current ${label}.`);
      return;
    }
    if (isPin && (!/^[0-9]{6}$/.test(values.current) || !/^[0-9]{6}$/.test(values.next))) {
      setError("PINs must be exactly 6 digits.");
      return;
    }
    if (isPin && !/^[\x21-\x7e]{1,32}$/.test(values.verification)) {
      setError("Enter a valid current password.");
      return;
    }
    if (!isPin && !/^[0-9]{6}$/.test(values.verification)) {
      setError("Your current PIN must be exactly 6 digits.");
      return;
    }
    if (!isPin && (!/^[\x21-\x7e]{1,32}$/.test(values.current) ||
      !/^[\x21-\x7e]{8,13}$/.test(values.next) ||
      !/[A-Z]/.test(values.next) || !/[a-z]/.test(values.next) ||
      !/[0-9]/.test(values.next) || !/[^A-Za-z0-9]/.test(values.next))) {
      setError("Use 8–13 characters with uppercase, lowercase, a number, and a symbol for your new password.");
      return;
    }
    setBusy(true);
    try {
      const body = isPin
        ? { current_pin: values.current, current_password: values.verification, new_pin: values.next }
        : { current_password: values.current, current_pin: values.verification, new_password: values.next };
      const response = await fetch(`/api/account/change-${credential}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        setNeedsLogin(response.status === 401);
        setError(response.status === 401 ? "Your session has expired. Please sign in again." :
          getDetail(result) || `Unable to change your ${label}.`);
        return;
      }
      if (!isRecord(result) || typeof result.message !== "string") {
        setError("The service returned an invalid response. Check your account before trying again.");
        return;
      }
      setValues(empty);
      setSuccess(result.message);
    } catch {
      setError("Unable to reach the service. Check your account before trying again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="dashboard-page">
      <div className="dashboard-content overview-content">
        <div className="dashboard-heading account-change-page-heading">
          <div><span className="eyebrow">ACCOUNT SECURITY</span><h1>Change {isPin ? "PIN" : "password"}<span className="accent">.</span></h1><p>Confirm your current password and PIN before choosing a new {label}.</p></div>
        </div>
        <section className="account-change-card">
          <div className="account-change-heading"><div className="account-change-icon" aria-hidden="true">◇</div><div><h2>Update your {label}</h2><p>{isPin ? "Your PIN must be exactly 6 digits." : "Use 8–13 characters with uppercase, lowercase, a number, and a symbol."}</p></div></div>
          {error && <div className="notice" role="alert">{error}{needsLogin && <> <Link href="/">Sign in</Link></>}</div>}
          {success && <div className="account-change-success" role="status">{success}</div>}
          <form onSubmit={submit}>
            <label>Current {label}<input type="password" value={values.current} onChange={(event) => setValues({ ...values, current: event.target.value })} autoComplete={isPin ? "off" : "current-password"} inputMode={isPin ? "numeric" : undefined} maxLength={isPin ? 6 : 32} required disabled={busy} /></label>
            <label>Current {isPin ? "password" : "PIN"}<input type="password" value={values.verification} onChange={(event) => setValues({ ...values, verification: event.target.value })} autoComplete={isPin ? "current-password" : "off"} inputMode={isPin ? undefined : "numeric"} maxLength={isPin ? 32 : 6} required disabled={busy} /></label>
            <label>New {label}<input type="password" value={values.next} onChange={(event) => setValues({ ...values, next: event.target.value })} autoComplete={isPin ? "off" : "new-password"} inputMode={isPin ? "numeric" : undefined} maxLength={isPin ? 6 : 13} required disabled={busy} /></label>
            <label>Confirm new {label}<input type="password" value={values.confirm} onChange={(event) => setValues({ ...values, confirm: event.target.value })} autoComplete={isPin ? "off" : "new-password"} inputMode={isPin ? "numeric" : undefined} maxLength={isPin ? 6 : 13} required disabled={busy} /></label>
            <button type="submit" className="primary-button account-change-submit" disabled={busy}>{busy ? "SAVING..." : `UPDATE ${label.toUpperCase()}`} <span aria-hidden="true">→</span></button>
          </form>
        </section>
      </div>
    </main>
  );
}
