"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getDetail, isRecord } from "@/lib/types";

const empty = { username: "", password: "", confirmPassword: "", email: "", confirmEmail: "", pin: "" };

export default function Home() {
  const router = useRouter();
  const [register, setRegister] = useState(false);
  const [values, setValues] = useState(empty);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function change(event: ChangeEvent<HTMLInputElement>) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  function switchMode(next: boolean) {
    setRegister(next);
    setValues(empty);
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (register && values.password !== values.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }
    if (register && values.email !== values.confirmEmail) {
      setMessage("Email addresses do not match.");
      return;
    }
    setBusy(true);
    try {
      const body = register
        ? { username: values.username, password: values.password, email: values.email, pin: values.pin }
        : { username: values.username, password: values.password };
      const response = await fetch(`/api/auth/${register ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        setMessage(getDetail(result) || "Unable to complete your request.");
      } else if (register) {
        setRegister(false);
        setValues(empty);
        setMessage("Account created. You can now sign in.");
      } else {
        if (!isRecord(result) || result.two_factor_required !== true) {
          setMessage("The service returned an invalid response. Please try again.");
          return;
        }
        router.push("/two-factor");
        router.refresh();
      }
    } catch {
      setMessage("Unable to reach the service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <section className={`auth-card ${register ? "auth-card-wide" : ""}`}>
        <div className="brand"><span className="brand-mark">B</span><span>B-SECTOR <small>GAMECP</small></span></div>
        <div className="card-heading">
          <span className="eyebrow">PLAYER CONTROL PANEL</span>
          <h1>{register ? "Join the fight." : "Welcome back."}</h1>
          <p>{register ? "Create your game account and get ready to deploy." : "Sign in with your existing game account."}</p>
        </div>
        {message && <div className="notice" role="status">{message}</div>}
        <form onSubmit={submit}>
          <div className={register ? "fields-grid" : ""}>
            <label>Username<input name="username" value={values.username} onChange={change} autoComplete="username" required maxLength={register ? 12 : 13} placeholder="Your account name" /></label>
            {register && <label>Email address<input name="email" type="email" value={values.email} onChange={change} autoComplete="email" required maxLength={50} placeholder="you@example.com" /></label>}
            {register && <label>Confirm email<input name="confirmEmail" type="email" value={values.confirmEmail} onChange={change} required maxLength={50} placeholder="Repeat your email" /></label>}
            <label>Password<input name="password" type="password" value={values.password} onChange={change} autoComplete={register ? "new-password" : "current-password"} required maxLength={register ? 13 : 32} placeholder="Your password" /></label>
            {register && <label>Confirm password<input name="confirmPassword" type="password" value={values.confirmPassword} onChange={change} autoComplete="new-password" required maxLength={13} placeholder="Repeat your password" /></label>}
            {register && <label>Security PIN<input name="pin" type="password" inputMode="numeric" pattern="[0-9]{6}" value={values.pin} onChange={change} required maxLength={6} placeholder="6 digits" /></label>}
          </div>
          {register && <p className="form-hint">Username: 4–12 letters, numbers or underscores. Password: 8–13 characters with uppercase, lowercase, a number and a symbol. PIN: 6 digits.</p>}
          <button className="primary-button" disabled={busy}>{busy ? "Please wait..." : register ? "CREATE ACCOUNT" : "SIGN IN"} <span>→</span></button>
        </form>
        <div className="switch-mode">{register ? "Already have an account?" : "New to B-Sector?"} <button type="button" onClick={() => switchMode(!register)}>{register ? "Sign in" : "Create account"}</button></div>
      </section>
      <div className="auth-footer">B-SECTOR GAMECP <span>•</span> YOUR ACCOUNT. YOUR ADVENTURE.</div>
    </main>
  );
}
