"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import CharacterProfileView from "@/components/character-profile";
import { isCharacterProfile } from "@/lib/characters";
import type { CharacterProfile } from "@/lib/characters";
import { getDetail } from "@/lib/types";

export default function CharacterSearchPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [profile, setProfile] = useState<CharacterProfile | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => () => activeRequest.current?.abort(), []);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = name.trim();
    activeRequest.current?.abort();
    setProfile(null);
    if (!query) {
      setError("Enter a character name.");
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    activeRequest.current = controller;
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/characters/search?name=${encodeURIComponent(query)}`, { cache: "no-store", signal: controller.signal });
      if (controller.signal.aborted) return;
      if (response.status === 401) { router.replace("/"); return; }
      const result: unknown = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) setError(getDetail(result) || "Unable to search for the character.");
      else if (!isCharacterProfile(result)) setError("The service returned invalid character details.");
      else setProfile(result);
    } catch {
      if (!controller.signal.aborted) setError("Unable to reach the service. Please try again.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return <main className="dashboard-page"><div className="dashboard-content overview-content">
    <header className="character-page-banner">
      <div className="account-change-icon" aria-hidden="true">◇</div>
      <div><span className="eyebrow">CHARACTER</span><h1>Character search<span className="accent">.</span></h1><p>Search for a character by name.</p></div>
    </header>
    <section className="account-change-card character-selector">
      <div className="character-selector-heading"><div><h2>Find a character</h2><p>Enter the full character name.</p></div></div>
      {error && <div className="notice" role="alert">{error}</div>}
      <form className="character-search-form" onSubmit={search}>
        <label htmlFor="character-name">Character name<input id="character-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={17} required autoComplete="off" /></label>
        <button className="primary-button" type="submit" disabled={loading}>{loading ? "SEARCHING..." : "SEARCH"}</button>
      </form>
    </section>
    {loading && <p className="character-loading" role="status">Loading character...</p>}
    {profile && <CharacterProfileView key={profile.character.serial} profile={profile} />}
  </div></main>;
}
