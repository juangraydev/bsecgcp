"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CharacterProfileView from "@/components/character-profile";
import { isCharacterList, isCharacterProfile } from "@/lib/characters";
import type { CharacterProfile, CharacterSummary } from "@/lib/characters";
import { getDetail } from "@/lib/types";

export default function MyCharacterPage() {
  const router = useRouter();
  const [characters, setCharacters] = useState<CharacterSummary[] | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [profile, setProfile] = useState<CharacterProfile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/characters", { cache: "no-store", signal: controller.signal });
        if (controller.signal.aborted) return;
        if (response.status === 401) { router.replace("/"); return; }
        const result: unknown = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) setError(getDetail(result) || "Unable to load your characters.");
        else if (!isCharacterList(result)) setError("The service returned invalid character data.");
        else { setCharacters(result.characters); setSelected(result.characters[0]?.serial ?? null); }
      } catch {
        if (!controller.signal.aborted) setError("Unable to reach the service. Please try again.");
      }
    }
    void load();
    return () => controller.abort();
  }, [router]);

  useEffect(() => {
    if (selected === null) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`/api/characters?serial=${selected}`, { cache: "no-store", signal: controller.signal });
        if (controller.signal.aborted) return;
        if (response.status === 401) { router.replace("/"); return; }
        const result: unknown = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) setError(getDetail(result) || "Unable to load character details.");
        else if (!isCharacterProfile(result) || result.character.serial !== selected) setError("The service returned invalid character details.");
        else setProfile(result);
      } catch {
        if (!controller.signal.aborted) setError("Unable to reach the service. Please try again.");
      }
    }
    void load();
    return () => controller.abort();
  }, [selected, router]);

  function chooseCharacter(serial: number) {
    if (serial === selected) return;
    setSelected(serial);
    setProfile(null);
    setError("");
  }

  return <main className="dashboard-page"><div className="dashboard-content overview-content">
    <header className="character-page-banner">
      <div className="account-change-icon" aria-hidden="true">◇</div>
      <div><span className="eyebrow">CHARACTER</span><h1>My character<span className="accent">.</span></h1><p>View your characters, equipment, inventory and bank.</p></div>
    </header>
    <section className="account-change-card character-selector">
      <div className="character-selector-heading"><div><h2>Your characters</h2><p>Select a character from your account.</p></div>
        {characters && characters.length > 0 && <span>{characters.length} {characters.length === 1 ? "character" : "characters"}</span>}
      </div>
      {error && <div className="notice" role="alert">{error}</div>}
      {!characters && !error && <p role="status">Loading your characters...</p>}
      {characters?.length === 0 && <div className="roster-empty"><div className="roster-empty-icon" aria-hidden="true">◇</div><h3>No characters found</h3><p>There are no active characters on this account.</p></div>}
      {characters && characters.length > 0 && <label htmlFor="character-select">Select character<select id="character-select" value={selected ?? ""} onChange={(event) => chooseCharacter(Number(event.target.value))}>{characters.map((entry) => <option key={entry.serial} value={entry.serial}>{entry.name} · Level {entry.level}</option>)}</select></label>}
    </section>
    {selected !== null && !profile && !error && <p className="character-loading" role="status">Loading character...</p>}
    {profile && <CharacterProfileView key={profile.character.serial} profile={profile} />}
  </div></main>;
}
