export const historySections = [
  ["EQUIP", "Equipment"], ["EMBELL", "Accessories"], ["INVEN", "Inventory"],
  ["FORCE", "Force"], ["RES", "Resource"], ["ANIMUS", "Animus"],
  ["UNIT", "Unit"], ["TRUNK", "Bank"],
] as const;

type Snapshot = { fields: Record<string, string>; sections: Record<string, string[]> };
export type ParsedHistory = { before: Snapshot; after: Snapshot | null; events: string[] };
export type HistoryItemMetadata = {
  item_name: string | null; item_type: string; icon_position: number | null; icon_path: string;
  item_id?: number; required_level?: number | null; attributes?: Record<string, string | null>;
};
export type HistoryItem = { code: string; data: string | null; upgrade: string | null };

export function parseHistoryItem(value: string): HistoryItem | null {
  const match = /^([a-z0-9]{3,32})(?:_(\d+))?(?:_@([0-9a-f]+))?\[\d+\]$/i.exec(value);
  return match ? { code: match[1].toLowerCase(), data: match[2] ?? null, upgrade: match[3]?.toLowerCase() ?? null } : null;
}

export function historyUpgradeSlots(value: string): (number | null)[] | null {
  const text = value.toLowerCase();
  if (text === "f") return [];
  if (/^[1-7]f$/.test(text)) return Array(Number(text[0])).fill(null);
  if (!/^[1-7][0-9a-f]{7}$/.test(text)) return null;
  const count = Number(text[0]);
  const digits = text.slice(1).split("").reverse();
  if (digits.slice(count).some((digit) => digit !== "f")) return null;
  return digits.slice(0, count).map((digit) => digit === "f" ? null : parseInt(digit, 16));
}

export function historyUpgradeCodes(events: string[]): Record<number, string> {
  const codes: Record<number, string> = {};
  const conflicts = new Set<number>();
  for (const event of events) {
    const match = /^UPGRADE\(SUCC\): .*_@([0-9a-f]+)\[\d+\]->([0-9a-f]+)[^\r\n]*\r?\n- T ([a-z0-9]{3,32})\s*$/i.exec(event);
    if (!match) continue;
    const before = historyUpgradeSlots(match[1]);
    const after = historyUpgradeSlots(match[2]);
    if (!before || !after || before.length !== after.length) continue;
    const changes = after.map((value, index) => ({ value, previous: before[index] })).filter(({ value, previous }) => value !== previous);
    if (changes.length !== 1 || changes[0].previous !== null || changes[0].value === null) continue;
    const upgrade = changes[0].value;
    const code = match[3].toLowerCase();
    if (codes[upgrade] && codes[upgrade] !== code) conflicts.add(upgrade);
    else codes[upgrade] = code;
  }
  for (const value of conflicts) delete codes[value];
  return codes;
}

function snapshot(text: string): Snapshot {
  const fields: Record<string, string> = {};
  const sections: Record<string, string[]> = {};
  let section = "";
  for (const line of text.split(/\r?\n/)) {
    const header = historySections.find(([key]) => line === key || (key === "TRUNK" && line.startsWith("TRUNK ")));
    if (header) {
      section = header[0];
      sections[section] = [];
    } else if (line && !/^\s/.test(line)) {
      section = "";
      const field = /^([A-Za-z$]+):\s*(.*)$/.exec(line);
      if (field && !(field[1] in fields)) fields[field[1]] = field[2];
    } else if (section && line.trim() && !/^[=\[]/.test(line.trim())) {
      sections[section].push(line.trim());
    }
  }
  return { fields, sections };
}

export function parseHistory(content: string): ParsedHistory | null {
  const levels = [...content.matchAll(/^LV:\s*.*$/gm)];
  if (!levels.length || !/^EQUIP\r?$/m.test(content)) return null;
  const afterIndex = levels[1]?.index;
  const beforeText = afterIndex === undefined ? content : content.slice(0, afterIndex);
  const post = /^POST STORAGE >> POST NUM =.*$/m.exec(beforeText);
  let events: string[] = [];
  if (post) {
    const tail = beforeText.slice(post.index + post[0].length);
    const divider = /^\s*=+\s*$/m.exec(tail);
    if (divider) {
      const activity = tail.slice(divider.index + divider[0].length);
      for (const line of activity.split(/\r?\n/)) {
        if (!line.trim() || /^\s*=+\s*$/.test(line)) continue;
        if (/^\s/.test(line) && events.length) events[events.length - 1] += `\n${line.trim()}`;
        else if (!/^\s/.test(line)) events.push(line.trim());
      }
    }
  }
  return { before: snapshot(beforeText), after: afterIndex === undefined ? null : snapshot(content.slice(afterIndex)), events };
}

export function historyFileTime(file: string): { time: string; seconds: string; hour: string } | null {
  const match = /\/(\d{1,255})\/\d+_(\d{2})(\d{2})(\d{2})\.his$/i.exec(file);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 23 || Number(match[3]) > 59 || Number(match[4]) > 59) return null;
  return { time: `${match[2]}:${match[3]}`, seconds: `${match[2]}:${match[3]}:${match[4]}`, hour: match[1].padStart(2, "0") };
}
