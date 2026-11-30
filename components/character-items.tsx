"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { CharacterItem } from "@/lib/characters";

function itemName(item: CharacterItem) {
  return item.item_name?.trim() || `Unknown item #${item.item_id}`;
}

export function ItemIcon({ item }: { item: Pick<CharacterItem, "icon_path" | "icon_position"> }) {
  const [dimensions, setDimensions] = useState<{ path: string; width: number; height: number } | null>(null);
  const path = item.icon_path;
  useEffect(() => {
    if (!path) return;
    let active = true;
    const image = new window.Image();
    image.onload = () => { if (active) setDimensions({ path, width: image.naturalWidth, height: image.naturalHeight }); };
    image.onerror = () => { if (active) setDimensions({ path, width: 0, height: 0 }); };
    image.src = path;
    return () => { active = false; image.onload = null; image.onerror = null; };
  }, [path]);

  const position = item.icon_position;
  const size = dimensions?.path === path ? dimensions : null;
  const columns = size ? Math.floor(size.width / 64) : 0;
  const rows = size ? Math.floor(size.height / 64) : 0;
  if (!path || position === null || !Number.isInteger(position) || position < 0 || !size || columns < 1 || rows < 1 || position >= columns * rows) {
    return <span className="character-item-fallback" aria-hidden="true">?</span>;
  }
  return <span className="character-item-image" aria-hidden="true" style={{
    backgroundImage: `url("${path}")`,
    backgroundSize: `${size.width * 0.5}px ${size.height * 0.5}px`,
    backgroundPosition: `${-(position % columns) * 32}px ${-Math.floor(position / columns) * 32}px`,
  }} />;
}

type ItemDetail = Omit<CharacterItem, "slot" | "item_id" | "table_code"> & { item_id: number | null; table_code: number | null };

export function ItemDetails({ item, children }: { item: ItemDetail | null; children?: ReactNode }) {
  if (!item) return <p className="character-item-help">Select an item to view its details.</p>;
  return <div className="character-item-detail">
    <div className="character-item-detail-title"><ItemIcon item={item} /><div><strong>{item.item_name?.trim() || (item.item_id !== null ? `Unknown item #${item.item_id}` : item.item_code || "Unknown item")}</strong><p>{item.item_type || (item.table_code !== null ? `Unknown type (${item.table_code})` : "Unknown type")}</p></div></div>
    <dl>
      <div><dt>Item code</dt><dd>{item.item_code?.trim() || "—"}</dd></div>
      {item.item_id !== null && <div><dt>Item ID</dt><dd>{item.item_id}</dd></div>}
      {item.quantity !== null && <div><dt>Quantity / data</dt><dd>{BigInt(item.quantity).toLocaleString()}</dd></div>}
      {item.required_level !== null && <div><dt>Required level</dt><dd>{item.required_level}</dd></div>}
      {item.upgrade_data !== null && <div><dt>Upgrade data</dt><dd>{item.upgrade_data.toLocaleString()}</dd></div>}
    </dl>
    {children}
    {Object.values(item.attributes).some((value) => value !== null && value.trim() !== "") && <details className="character-item-attributes">
      <summary>Item attributes</summary>
      <dl>{Object.entries(item.attributes).filter(([, value]) => value !== null && value.trim() !== "").map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    </details>}
  </div>;
}

const leftSlots = ["helmet", "upper", "lower", "gauntlet", "shoe", "cloak"];
const rightSlots = ["accessory0", "accessory1", "accessory2", "accessory3", "accessory4", "accessory5"];
const slotLabels: Record<string, string> = {
  helmet: "Helmet", upper: "Upper", lower: "Lower", gauntlet: "Gauntlet", shoe: "Shoes",
  weapon: "Weapon", shield: "Shield", cloak: "Cloak",
  accessory0: "Accessory 1", accessory1: "Accessory 2", accessory2: "Accessory 3",
  accessory3: "Accessory 4", accessory4: "Accessory 5", accessory5: "Accessory 6",
};

export function EquipmentView({ items, children }: { items: CharacterItem[]; children: ReactNode }) {
  const [selected, setSelected] = useState<CharacterItem | null>(null);
  const bySlot = new Map(items.map((item) => [item.slot, item]));

  function renderSlot(slot: string) {
    const item = bySlot.get(slot);
    const label = slotLabels[slot];
    return item
      ? <button key={slot} type="button" className="character-gear-slot" onClick={() => setSelected(selected === item ? null : item)} aria-label={`${label}: ${itemName(item)}`} aria-pressed={selected === item} title={`${label}: ${itemName(item)}`}><ItemIcon item={item} /><span>{label}</span></button>
      : <div key={slot} className="character-gear-slot character-gear-empty" aria-label={`${label}: empty`}><span>{label}</span></div>;
  }

  return <>
    <div className="character-profile-body">
      <div className="character-equipment" aria-label="Character equipment">
        <div className="character-gear-column">{leftSlots.map(renderSlot)}</div>
        <div className="character-preview" role="group" aria-label="Character preview, intentionally blank" />
        <div className="character-gear-column">{rightSlots.map(renderSlot)}</div>
        <div className="character-hand-slots">{["weapon", "shield"].map(renderSlot)}</div>
      </div>
      <aside className="character-stats-panel" aria-label="Character information">{children}</aside>
    </div>
    {selected && <div className="character-selected-item"><ItemDetails item={selected} /></div>}
  </>;
}

export function StorageView({ items, slots }: { items: CharacterItem[]; slots: number }) {
  const [selected, setSelected] = useState<CharacterItem | null>(null);
  const bySlot = new Map(items.map((item) => [item.slot, item]));
  return <div>
    <div className="character-storage-grid">{Array.from({ length: slots }, (_, slot) => {
        const item = bySlot.get(slot);
        return item ? <button key={slot} type="button" className="character-storage-slot" aria-label={`Slot ${slot + 1}: ${itemName(item)}`} aria-pressed={selected === item} title={itemName(item)} onClick={() => setSelected(selected === item ? null : item)}><ItemIcon item={item} /><span>{slot + 1}</span></button>
          : <div key={slot} className="character-storage-slot character-storage-empty" aria-label={`Slot ${slot + 1}: empty`}><span>{slot + 1}</span></div>;
      })}</div>
    {selected && <div className="character-selected-item"><ItemDetails item={selected} /></div>}
  </div>;
}
