import { isRecord } from "@/lib/types";

export type CharacterSummary = {
  serial: number; name: string; level: number; race: number; class_code: string;
  guild_name: string | null; total_play_minutes: number | null;
};

export type CharacterItem = {
  slot: number | string; item_id: number; table_code: number; quantity: string | null;
  upgrade_data: number | null; item_name: string | null; item_code: string | null;
  item_type: string | null; required_level: number | null; icon_position: number | null; icon_path: string | null;
  attributes: Record<string, string | null>;
};

export type CharacterProfile = {
  character: CharacterSummary;
  stats: Record<"gold" | "dalant" | "hp" | "fp" | "sp" | "certain_points" | "temporary_points" | "kills" | "deaths", number | null>;
  equipment: CharacterItem[]; inventory: CharacterItem[] | null; bank: CharacterItem[] | null; storage_slots: number;
};

function numberOrNull(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value));
}

function stringOrNull(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isSummary(value: unknown): value is CharacterSummary {
  return isRecord(value) && Number.isSafeInteger(value.serial) && typeof value.serial === "number" && value.serial > 0
    && typeof value.name === "string" && typeof value.level === "number" && Number.isFinite(value.level)
    && typeof value.race === "number" && Number.isFinite(value.race) && typeof value.class_code === "string"
    && stringOrNull(value.guild_name) && numberOrNull(value.total_play_minutes);
}

function isItem(value: unknown): value is CharacterItem {
  return isRecord(value) && (typeof value.slot === "string" || Number.isSafeInteger(value.slot))
    && Number.isSafeInteger(value.item_id) && Number.isSafeInteger(value.table_code)
    && (value.quantity === null || (typeof value.quantity === "string" && /^[0-9]+$/.test(value.quantity)))
    && numberOrNull(value.upgrade_data) && stringOrNull(value.item_name) && stringOrNull(value.item_code)
    && stringOrNull(value.item_type) && numberOrNull(value.required_level) && numberOrNull(value.icon_position)
    && isRecord(value.attributes) && Object.values(value.attributes).every(stringOrNull)
    && (value.icon_path === null || (typeof value.icon_path === "string" && /^\/images\/items\/[a-z]+\/item-1-[0-9]+\.png$/.test(value.icon_path)));
}

export function isCharacterList(value: unknown): value is { characters: CharacterSummary[] } {
  return isRecord(value) && Array.isArray(value.characters) && value.characters.every(isSummary);
}

export function isCharacterProfile(value: unknown): value is CharacterProfile {
  if (!isRecord(value) || !isSummary(value.character) || !isRecord(value.stats)) return false;
  const fields = ["gold", "dalant", "hp", "fp", "sp", "certain_points", "temporary_points", "kills", "deaths"];
  const stats = value.stats;
  return fields.every((field) => numberOrNull(stats[field]))
    && Number.isSafeInteger(value.storage_slots) && typeof value.storage_slots === "number"
    && value.storage_slots > 0 && value.storage_slots <= 1000
    && Array.isArray(value.equipment) && value.equipment.every(isItem)
    && (value.inventory === null || (Array.isArray(value.inventory) && value.inventory.every(isItem)))
    && (value.bank === null || (Array.isArray(value.bank) && value.bank.every(isItem)));
}
