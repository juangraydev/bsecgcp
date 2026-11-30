"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDetail, isDashboardData, type DashboardData } from "@/lib/types";

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function maskedEmail(email: string | null | undefined) {
  if (!email || !email.includes("@")) return "—";
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}***@${domain}`;
}

export default function Dashboard() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/dashboard", { signal: controller.signal });
        if (response.status === 401) {
          router.replace("/");
          return;
        }
        const result: unknown = await response.json();
        if (!response.ok) setError(getDetail(result) || "Unable to load your dashboard.");
        else if (isDashboardData(result)) setData(result);
        else setError("The dashboard returned an invalid response.");
      } catch (err) {
        if (!(err instanceof Error && err.name === "AbortError")) setError("Unable to reach the service. Please try again.");
      }
    }
    load();
    return () => controller.abort();
  }, [router]);

  const billing = data?.billing;
  const premiumEnd = billing?.premium_end ? new Date(billing.premium_end) : null;
  const validPremiumEnd = premiumEnd && !Number.isNaN(premiumEnd.getTime());
  const premiumActive = validPremiumEnd && premiumEnd > new Date();
  const premiumStatus = validPremiumEnd ? (premiumActive ? formatDate(billing?.premium_end) : "Expired") : "No data";
  const cash = billing?.cash;
  const cashPoints = cash != null && Number.isFinite(Number(cash)) ? Number(cash).toLocaleString() : "—";

  return (
    <main className="dashboard-page">
      <div className="dashboard-content overview-content">
        {error && <div className="notice" role="alert">{error}</div>}
        {!data && !error && <p className="muted" role="status">Loading account...</p>}
        {data && <>
          <section className="profile-card" aria-label="Account summary">
            <div className="profile-identity">
              <div className="profile-avatar" aria-hidden="true">{data.account.username.charAt(0).toUpperCase()}</div>
              <div className="profile-copy">
                <span className="eyebrow">WELCOME BACK, COMMANDER</span>
                <h2>{data.account.username}</h2>
                <p><span aria-hidden="true">◷</span> Last login: {formatDate(data.account.lastlogintime)}</p>
              </div>
            </div>
            <div className="profile-stats">
              <div className="profile-stat"><span className="profile-stat-icon" aria-hidden="true">◇</span><span className="profile-stat-label">CASH POINTS</span><strong>{cashPoints}</strong></div>
              <div className="profile-stat"><span className="profile-stat-icon" aria-hidden="true">▣</span><span className="profile-stat-label">GAME CASH</span><strong>—</strong></div>
              <div className="profile-stat"><span className="profile-stat-icon" aria-hidden="true">✦</span><span className="profile-stat-label">PREMIUM</span><strong className={premiumActive ? "status-active profile-stat-date" : ""}>{premiumStatus}</strong></div>
            </div>
          </section>

          <section className="overview-metrics" aria-label="Server overview">
            {[
              { label: "PLAYERS ONLINE", icon: "⌁" },
              { label: "REGISTERED ACCOUNTS", icon: "◇" },
              { label: "ACTIVE CHARACTERS", icon: "✦" },
              { label: "MY CHARACTERS", icon: "▣" },
            ].map((metric) => (
              <div className="overview-metric" key={metric.label}>
                <span className="metric-icon" aria-hidden="true">{metric.icon}</span>
                <div><strong>—</strong><span>{metric.label}</span></div>
              </div>
            ))}
          </section>

          <div className="overview-grid">
            <section className="overview-panel">
              <div className="overview-panel-heading"><div><span className="eyebrow">YOUR ROSTER</span><h2>My characters</h2><p>Your characters, all in one place.</p></div><span className="overview-panel-symbol" aria-hidden="true">✦</span></div>
              <div className="overview-panel-body roster-body">
                <div className="roster-empty"><div className="roster-empty-icon" aria-hidden="true">◇</div><h3>No character data available</h3><p>Character information is not available yet.</p></div>
                <Link className="overview-link" href="/character/my-character">View my characters <span aria-hidden="true">→</span></Link>
              </div>
            </section>
            <section className="overview-panel">
              <div className="overview-panel-heading"><div><span className="eyebrow">YOUR DETAILS</span><h2>Account information</h2></div></div>
              <dl className="account-details"><div><dt>Username</dt><dd>{data.account.username}</dd></div><div><dt>Email</dt><dd>{maskedEmail(data.account.email)}</dd></div><div><dt>Account created</dt><dd>{formatDate(data.account.createtime)}</dd></div><div><dt>Last login</dt><dd>{formatDate(data.account.lastlogintime)}</dd></div></dl>
            </section>
          </div>
        </>}
      </div>
    </main>
  );
}
