"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ItemDetails, ItemIcon } from "@/components/character-items";
import { isCharacterList } from "@/lib/characters";
import type { CharacterSummary } from "@/lib/characters";
import { historyFileTime, historySections, historyUpgradeCodes, historyUpgradeSlots, parseHistory, parseHistoryItem } from "@/lib/history";
import type { HistoryItemMetadata } from "@/lib/history";
import { getDetail, isRecord } from "@/lib/types";

type HistoryListing = { character: string; date: string; logs: { file: string }[] };

function isHistoryListing(value: unknown): value is HistoryListing {
  return isRecord(value) && typeof value.character === "string" && typeof value.date === "string"
    && Array.isArray(value.logs) && value.logs.every((entry: unknown) => isRecord(entry) && typeof entry.file === "string");
}

function isHistoryItems(value: unknown): value is Record<string, HistoryItemMetadata> {
  return isRecord(value) && Object.entries(value).every(([code, item]) =>
    /^[a-z0-9]{3,32}$/.test(code) && isRecord(item)
    && (item.item_name === null || typeof item.item_name === "string")
    && typeof item.item_type === "string"
    && (item.item_id === undefined || (typeof item.item_id === "number" && Number.isSafeInteger(item.item_id)))
    && (item.required_level === undefined || item.required_level === null || (typeof item.required_level === "number" && Number.isFinite(item.required_level)))
    && (item.attributes === undefined || (isRecord(item.attributes) && Object.values(item.attributes).every((attribute) => attribute === null || typeof attribute === "string")))
    && (item.icon_position === null || (Number.isInteger(item.icon_position) && typeof item.icon_position === "number" && item.icon_position >= 0))
    && typeof item.icon_path === "string" && /^\/images\/items\/[a-z]+\/item-1-[0-9]+\.png$/.test(item.icon_path));
}

function localDay(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() - offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function subscribeToToday(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}
function serverDay() { return ""; }

function displayDay(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date).toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function HistoryItemRow({ value, metadata, upgradeCodes, selected, onSelect }: { value: string; metadata: Record<string, HistoryItemMetadata> | null; upgradeCodes: Record<number, string>; selected: boolean; onSelect: () => void }) {
  const item = parseHistoryItem(value);
  if (!item) return <li><code>{value}</code></li>;
  const details = metadata?.[item.code];
  const gear = details && ["Upper", "Lower", "Gauntlet", "Shoes", "Helmet", "Shield", "Weapon", "Cloak"].includes(details.item_type);
  const slots = gear && item.upgrade !== null ? historyUpgradeSlots(item.upgrade) : null;
  const upgradeName = (upgrade: number) => {
    const code = upgradeCodes[upgrade];
    return code ? metadata?.[code]?.item_name?.trim() || code : `Upgrade code ${upgrade.toString(16).toUpperCase()}`;
  };
  const displayName = details?.item_name?.trim() || item.code;
  return <li className="history-item">
    <button className="history-item-button" type="button" aria-pressed={selected} aria-label={`View details for ${displayName}`} onClick={onSelect}>
    <span className="history-item-icon"><ItemIcon item={{ icon_path: details?.icon_path ?? null, icon_position: details?.icon_position ?? null }} /></span>
    <div className="history-item-copy"><strong>{displayName}</strong>
      <small>{item.code}{item.data !== null && item.data !== "0" ? ` · Quantity / data: ${item.data}` : ""}</small>
      {slots && slots.length > 0 && <div className="history-upgrades" aria-label={`${slots.length} upgrade slots`}>
        {slots.map((upgrade, index) => {
          const name = upgrade === null ? "Empty" : upgradeName(upgrade);
          return <span key={index} className={upgrade === null ? "history-upgrade-slot" : "history-upgrade-slot history-upgrade-filled"} title={`Slot ${index + 1}: ${name}`} aria-label={`Slot ${index + 1}: ${name}`}>{upgrade === null ? "○" : "◆"}</span>;
        })}
      </div>}
      {slots && slots.some((slot) => slot !== null) && <small>Upgrades: {slots.filter((slot): slot is number => slot !== null).map(upgradeName).join(", ")}</small>}
      {gear && item.upgrade !== null && slots === null && <small>Upgrade data: {item.upgrade}</small>}
      {!details && item.upgrade !== null && <small>Recorded item data: @{item.upgrade}</small>}
    </div>
    </button>
    {selected && <div className="history-item-details"><ItemDetails item={{
      item_id: details?.item_id ?? null, table_code: null, item_code: item.code,
      item_name: details?.item_name ?? null, item_type: details?.item_type ?? null,
      icon_path: details?.icon_path ?? null, icon_position: details?.icon_position ?? null,
      quantity: item.data, upgrade_data: null, required_level: details?.required_level ?? null,
      attributes: details?.attributes ?? {},
    }}>
      {item.upgrade !== null && <dl><div><dt>Recorded item data</dt><dd>@{item.upgrade}</dd></div></dl>}
      {details && <p className="history-catalog-note">Item details reflect the current item database.</p>}
    </ItemDetails></div>}
  </li>;
}

function HistoryDetails({ content, file, items: itemsMetadata, itemError }: { content: string; file: string; items: Record<string, HistoryItemMetadata> | null; itemError: string }) {
  const parsed = useMemo(() => parseHistory(content), [content]);
  const [section, setSection] = useState("INVEN");
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  if (!parsed) return <section className="account-change-card history-details"><h2>History file</h2><p>This log could not be displayed as a snapshot. Its original contents are shown below.</p><pre className="history-log-content">{content}</pre></section>;
  const { before, after, events } = parsed;
  const upgradeCodes = historyUpgradeCodes(events);
  const races: Record<string, string> = { "0": "Bellato", "1": "Bellato", "2": "Cora", "3": "Cora", "4": "Accretia" };
  const fields = [
    ["Character", before.fields.NAME], ["World", before.fields.WORLD], ["Level", before.fields.LV],
    ["Race", races[before.fields.RACE] ?? before.fields.RACE], ["Dalant", before.fields.$D],
    ["Gold", before.fields.$G], ["PvP", before.fields.PvP], ["Contribution", before.fields.CB],
  ].filter((entry) => entry[1] !== undefined);
  const sections = historySections.filter(([key]) => key in before.sections || (after && key in after.sections));
  const current = sections.find(([key]) => key === section) ?? sections[0];
  return <section className="account-change-card history-details" aria-label="Selected history file">
    <div className="history-detail-heading"><div><span className="eyebrow">SELECTED LOG</span><h2>History information</h2><p>{file.split("/").pop()}</p></div></div>
    <dl className="history-info">{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="history-experience"><h3>Experience history</h3><div className="history-comparison">
      <div><span>BEFORE</span><p>Level {before.fields.LV ?? "—"} · XP {before.fields.XP ?? "—"}</p></div>
      <div><span>AFTER</span><p>{after ? `Level ${after.fields.LV ?? "—"} · XP ${after.fields.XP ?? "—"}` : "Not recorded"}</p></div>
    </div></div>
    <div className="history-tabs" aria-label="History sections">
      {sections.map(([key, label]) => <button key={key} type="button" aria-pressed={section === key || (section !== "events" && !sections.some(([item]) => item === section) && current?.[0] === key)} onClick={() => { setSection(key); setSelectedItem(null); }}>{label} <span>{before.sections[key]?.length ?? 0} / {after?.sections[key]?.length ?? "—"}</span></button>)}
      <button type="button" aria-pressed={section === "events"} onClick={() => { setSection("events"); setSelectedItem(null); }}>Activity <span>{events.length}</span></button>
    </div>
    {itemError && <p className="history-codes-note" role="status">{itemError} Recorded item codes are still shown.</p>}
    {section === "events" ? <div className="history-snapshot"><h3>Recorded activity</h3>{events.length ? <ul>{events.map((event, index) => <li key={index}><pre>{event}</pre></li>)}</ul> : <p>No activity recorded in this log.</p>}</div> : current && <div className="history-comparison history-snapshot-grid">
      {([["Before", before.sections[current[0]]], ["After", after?.sections[current[0]]]] as const).map(([label, items]) => <div className="history-snapshot" key={label}>
        <h3>{current[1]} · {label}</h3>
        {items === undefined ? <p>Not recorded.</p> : items.length === 0 ? <p>No entries.</p> : <ul>{items.map((item, index) =>
          <HistoryItemRow key={index} value={item} metadata={itemsMetadata} upgradeCodes={upgradeCodes}
            selected={selectedItem === `${label}-${index}`} onSelect={() => setSelectedItem(selectedItem === `${label}-${index}` ? null : `${label}-${index}`)} />
        )}</ul>}
      </div>)}
    </div>}
    <details className="history-raw"><summary>View original log</summary><pre className="history-log-content">{content}</pre></details>
  </section>;
}

export default function HistoryLogsPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [selectedDay, setDay] = useState<string | null>(null);
  const today = useSyncExternalStore(subscribeToToday, localDay, serverDay);
  const day = selectedDay ?? today;
  const [characters, setCharacters] = useState<CharacterSummary[]>([]);
  const [characterError, setCharacterError] = useState("");
  const [listing, setListing] = useState<HistoryListing | null>(null);
  const [selectedFile, setSelectedFile] = useState("");
  const [content, setContent] = useState<string | null>(null);
  const [items, setItems] = useState<Record<string, HistoryItemMetadata> | null>(null);
  const [itemError, setItemError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCharacters() {
      try {
        const response = await fetch("/api/characters", { cache: "no-store", signal: controller.signal });
        if (controller.signal.aborted) return;
        if (response.status === 401) { router.replace("/"); return; }
        const result: unknown = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) setCharacterError(getDetail(result) || "Unable to load your characters.");
        else if (!isCharacterList(result)) setCharacterError("The service returned invalid character data.");
        else setCharacters(result.characters);
      } catch {
        if (!controller.signal.aborted) setCharacterError("Unable to load your characters. You can still enter a name.");
      }
    }
    void loadCharacters();
    return () => { controller.abort(); activeRequest.current?.abort(); };
  }, [router]);

  function clearResults() {
    activeRequest.current?.abort();
    setListing(null);
    setSelectedFile("");
    setContent(null);
    setItems(null);
    setItemError("");
    setError("");
    setLoading(false);
  }

  async function loadHistory(file?: string) {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setLoading(true);
    setError("");
    setContent(null);
    setItems(null);
    setItemError("");
    if (file) setSelectedFile(file);
    else { setListing(null); setSelectedFile(""); }
    const params = new URLSearchParams({ name: name.trim(), day });
    if (file) params.set("file", file);
    try {
      const response = await fetch(`/api/history?${params}`, { cache: "no-store", signal: controller.signal });
      if (controller.signal.aborted) return;
      if (response.status === 401) { router.replace("/"); return; }
      const result: unknown = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) { setError(getDetail(result) || "Unable to load history."); if (file) setSelectedFile(""); }
      else if (file) {
        if (!isRecord(result) || result.file !== file || typeof result.content !== "string") { setError("The service returned invalid history data."); setSelectedFile(""); }
        else {
          setContent(result.content);
          if (isHistoryItems(result.items)) setItems(result.items);
          else setItemError(typeof result.item_error === "string" ? result.item_error : "Item names and icons are unavailable for this log.");
        }
      } else if (!isHistoryListing(result) || result.date !== day || result.character !== name.trim()) setError("The service returned invalid history data.");
      else setListing(result);
    } catch {
      if (!controller.signal.aborted) { setError("Unable to reach the service. Please try again."); if (file) setSelectedFile(""); }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      clearResults();
      setError("Enter a character name.");
      return;
    }
    void loadHistory();
  }

  return <main className="dashboard-page"><div className="dashboard-content overview-content">
    <section className="account-change-card history-search">
      <div className="history-intro"><span className="eyebrow">CHARACTER</span><h1>History logs<span className="accent">.</span></h1><p>Look up a day of recorded character activity.</p></div>
      <div className="history-search-body">
        <form className="history-search-form" onSubmit={submit}>
          <label htmlFor="history-character">Character name<input id="history-character" value={name} onChange={(event) => { clearResults(); setName(event.target.value); }} maxLength={17} required autoComplete="off" placeholder="Enter character name" /></label>
          <label htmlFor="history-date">Date<input id="history-date" type="date" required value={day} onChange={(event) => { clearResults(); setDay(event.target.value); }} /></label>
          <button className="primary-button" type="submit" disabled={loading}>{loading && !listing ? "SEARCHING..." : "SEARCH HISTORY"}</button>
        </form>
        {characters.length > 0 && <div className="history-quick-row"><span>YOUR CHARACTERS</span><div>{characters.map((character) => <button type="button" key={character.serial} aria-pressed={name === character.name} onClick={() => { clearResults(); setName(character.name); }}>{character.name} <small>Lv {character.level}</small></button>)}</div></div>}
        {characterError && <p className="history-character-error" role="status">{characterError}</p>}
        {day && <div className="history-quick-row"><span>DAY</span><div>{Array.from({ length: 5 }, (_, offset) => {
          const value = localDay(offset);
          const label = offset === 0 ? "Today" : offset === 1 ? "Yesterday" : new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric" });
          return <button type="button" key={value} aria-pressed={day === value} onClick={() => { clearResults(); setDay(value); }}>{label}</button>;
        })}</div></div>}
      </div>
    </section>
    {error && <div className="notice history-error" role="alert">{error}</div>}
    {loading && <p className="character-loading" role="status">{listing ? "Loading history file..." : "Searching history..."}</p>}
    {listing && <section className="account-change-card history-results" aria-labelledby="history-results-title">
      <h2 id="history-results-title">{listing.logs.length ? "History found" : "No history found"}</h2>
      <p>{listing.logs.length} {listing.logs.length === 1 ? "file" : "files"} recorded for {listing.character} · {displayDay(listing.date)}</p>
      <div className="history-file-list" aria-label="Item history files">{listing.logs.map(({ file }) => {
        const time = historyFileTime(file);
        return <button type="button" className="history-file" key={file} aria-pressed={selectedFile === file} onClick={() => void loadHistory(file)}>
          <span className="history-file-time"><strong>{time?.time ?? "—"}</strong><small>{time ? `${time.hour}:00 hour` : "History file"}</small></span>
          <span className="history-file-description"><strong>History file</strong><small>{time ? `Saved at ${time.seconds}` : file.split("/").pop()}</small></span>
          <span className="history-open">{selectedFile === file ? (content === null ? "OPENING..." : "OPENED") : "OPEN LOG"} →</span>
        </button>;
      })}</div>
    </section>}
    {content !== null && <HistoryDetails key={selectedFile} content={content} file={selectedFile} items={items} itemError={itemError} />}
  </div></main>;
}
