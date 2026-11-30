import { isRecord } from "@/lib/types";

type NullableString = string | null;
type NullableNumber = number | null;

export type Ban = {
  username: NullableString;
  start_date: NullableString;
  period: NullableNumber;
  kind: NullableNumber;
  reason: NullableString;
  reason_type: NullableNumber;
};

export type BannedUsers = { banned_users: Ban[] };

export type ServerStatus = {
  last_updated: string;
  source_file: string;
  users: { average: number; max: number } | null;
  races: { accretia: number; bellato: number; cora: number; total: number } | null;
  close: number | null;
  abnormal: number | null;
  accept: { first: number; second: number } | null;
  main_fps: { average: number; max: number } | null;
  send_fps: { average: number; max: number } | null;
};

export type WealthEntry = { rank: number; serial: number; name: string; gold: number; dalant: number };
export type ServerWealth = {
  gold: WealthEntry[];
  dalant: WealthEntry[];
  totals: { gold: number; dalant: number };
};

const isStringOrNull = (value: unknown): value is NullableString => value === null || typeof value === "string";
const isInteger = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value);
const isIntegerOrNull = (value: unknown): value is NullableNumber => value === null || isInteger(value);

export function isBannedUsers(value: unknown): value is BannedUsers {
  return isRecord(value) && Array.isArray(value.banned_users) && value.banned_users.every((ban: unknown) =>
    isRecord(ban) && isStringOrNull(ban.username) && isStringOrNull(ban.start_date)
    && isIntegerOrNull(ban.period) && isIntegerOrNull(ban.kind)
    && isStringOrNull(ban.reason) && isIntegerOrNull(ban.reason_type));
}

export function isServerStatus(value: unknown): value is ServerStatus {
  if (!isRecord(value) || typeof value.last_updated !== "string" || typeof value.source_file !== "string") return false;
  const isAverageMax = (metric: unknown) => metric === null
    || (isRecord(metric) && isInteger(metric.average) && isInteger(metric.max));
  const races = value.races;
  const accept = value.accept;
  return isAverageMax(value.users) && isAverageMax(value.main_fps) && isAverageMax(value.send_fps)
    && (races === null || (isRecord(races) && isInteger(races.accretia) && isInteger(races.bellato)
      && isInteger(races.cora) && isInteger(races.total)))
    && isIntegerOrNull(value.close) && isIntegerOrNull(value.abnormal)
    && (accept === null || (isRecord(accept) && isInteger(accept.first) && isInteger(accept.second)));
}

function isWealthEntry(value: unknown): value is WealthEntry {
  return isRecord(value) && isInteger(value.rank) && isInteger(value.serial)
    && typeof value.name === "string" && isInteger(value.gold) && isInteger(value.dalant);
}

export function isServerWealth(value: unknown): value is ServerWealth {
  return isRecord(value) && Array.isArray(value.gold) && value.gold.every(isWealthEntry)
    && Array.isArray(value.dalant) && value.dalant.every(isWealthEntry)
    && isRecord(value.totals) && isInteger(value.totals.gold) && isInteger(value.totals.dalant);
}
