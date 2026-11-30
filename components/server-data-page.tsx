"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getDetail } from "@/lib/types";

type State<T> = { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; data: T };

export default function ServerDataPage<T>({
  title, description, resource, validate, children,
}: {
  title: string;
  description: string;
  resource: "banned-users" | "status" | "wealth";
  validate: (value: unknown) => value is T;
  children: (data: T) => ReactNode;
}) {
  const router = useRouter();
  const [state, setState] = useState<State<T>>({ kind: "loading" });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`/api/server/${resource}`, { cache: "no-store", signal: controller.signal });
        if (controller.signal.aborted) return;
        if (response.status === 401) { router.replace("/"); return; }
        const data: unknown = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) setState({ kind: "error", message: getDetail(data) || "Unable to load server data." });
        else if (!validate(data)) setState({ kind: "error", message: "The service returned invalid server data." });
        else setState({ kind: "ready", data });
      } catch {
        if (!controller.signal.aborted) setState({ kind: "error", message: "Unable to reach the service. Please try again." });
      }
    }
    void load();
    return () => controller.abort();
  }, [resource, revision, router, validate]);

  function refresh() {
    setState({ kind: "loading" });
    setRevision((value) => value + 1);
  }

  return <main className="dashboard-page"><div className="dashboard-content overview-content">
    <header className="character-page-banner server-page-banner">
      <div className="account-change-icon" aria-hidden="true">{resource === "status" ?
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="7" /><rect x="3" y="14" width="18" height="7" />
          <path d="M6 6.5h2M6 17.5h2" />
        </svg> : "◇"}</div>
      <div><span className="eyebrow">SERVER</span><h1>{title}<span className="accent">.</span></h1><p>{description}</p></div>
      <button className="outline-button server-refresh" type="button" onClick={refresh} disabled={state.kind === "loading"}>Refresh</button>
    </header>
    {state.kind === "loading" && <p className="character-loading" role="status">Loading server data...</p>}
    {state.kind === "error" && <div className="notice" role="alert">{state.message}</div>}
    {state.kind === "ready" && children(state.data)}
  </div></main>;
}
