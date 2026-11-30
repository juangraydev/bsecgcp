"use client";

import { EquipmentView, StorageView } from "@/components/character-items";
import type { CharacterProfile } from "@/lib/characters";

function raceName(race: number) {
  return ({ 0: "Bellato", 1: "Bellato", 2: "Cora", 3: "Cora", 4: "Accretia" } as Record<number, string>)[race] || `Race ${race}`;
}

function formatNumber(value: number | null) {
  return value === null ? "—" : value.toLocaleString();
}

function playTime(minutes: number | null) {
  if (minutes === null) return "—";
  return `${Math.floor(minutes / 60).toLocaleString()}h ${(minutes % 60).toLocaleString()}m`;
}

export default function CharacterProfileView({ profile }: { profile: CharacterProfile }) {
  const { character, stats } = profile;
  return <div className="character-content" key={character.serial}>
    <section className="character-profile">
      <div className="character-profile-heading">
        <div className="character-profile-identity">
          <div className="character-avatar" aria-hidden="true">◇</div>
          <div><h2>{character.name}</h2><div className="character-profile-badges"><span>{raceName(character.race)}</span><span>Class {character.class_code}</span><span>{character.guild_name?.trim() || "No guild"}</span></div></div>
        </div>
        <div className="character-level"><small>LEVEL</small><strong>{character.level}</strong></div>
      </div>
      <EquipmentView items={profile.equipment}>
        <div className="character-stats-group"><h3>Character</h3><dl>
          <div><dt>Class</dt><dd>{character.class_code}</dd></div><div><dt>Play time</dt><dd>{playTime(character.total_play_minutes)}</dd></div>
        </dl></div>
        <div className="character-stats-group"><h3>Currency</h3><dl>
          <div><dt>Dalant</dt><dd>{formatNumber(stats.dalant)}</dd></div><div><dt>Gold</dt><dd>{formatNumber(stats.gold)}</dd></div>
        </dl></div>
        <div className="character-stats-group"><h3>Vitals</h3><dl>
          <div><dt>HP</dt><dd>{formatNumber(stats.hp)}</dd></div><div><dt>FP</dt><dd>{formatNumber(stats.fp)}</dd></div><div><dt>SP</dt><dd>{formatNumber(stats.sp)}</dd></div>
        </dl></div>
        <div className="character-stats-group"><h3>Points</h3><dl>
          <div><dt>Temporary</dt><dd>{formatNumber(stats.temporary_points)}</dd></div><div><dt>Certain</dt><dd>{formatNumber(stats.certain_points)}</dd></div>
        </dl></div>
        <div className="character-stats-group"><h3>Battle record</h3><dl>
          <div><dt>Kills</dt><dd>{formatNumber(stats.kills)}</dd></div><div><dt>Deaths</dt><dd>{formatNumber(stats.deaths)}</dd></div>
        </dl></div>
      </EquipmentView>
    </section>
    <section className="character-storage-panel" aria-labelledby="inventory-title">
      <div className="character-storage-title"><span aria-hidden="true">◇</span><div><h2 id="inventory-title">Inventory</h2><p>Everything this character has on hand.</p></div></div>
      <div className="character-storage-content">{profile.inventory === null ? <p>No inventory data available.</p> : <StorageView items={profile.inventory} slots={profile.storage_slots} />}</div>
    </section>
    <section className="character-storage-panel" aria-labelledby="trunk-title">
      <div className="character-storage-title"><span aria-hidden="true">▣</span><div><h2 id="trunk-title">Trunk</h2><p>Account storage shared by this account&apos;s characters.</p></div></div>
      <div className="character-storage-content">{profile.bank === null ? <p>No bank data available.</p> : <StorageView items={profile.bank} slots={profile.storage_slots} />}</div>
    </section>
  </div>;
}
