import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../lib/history.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
const { historyFileTime, parseHistory, parseHistoryItem, historyUpgradeSlots, historyUpgradeCodes } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("parses before and after snapshots and activity", () => {
  const content = `NAME: Test [11/21 01:10]
LV: 1
XP: 10 (100)
EQUIP
INVEN
\titem_1_@f[1]
POST STORAGE >> POST NUM = 0
\t[No] [Item]
\t============
PICK UP: item_2_@f[0]
UPGRADE(SUCC): item_2
\t- T material
\t============
LV: 55
XP: 0 (0)
EQUIP
INVEN
\titem_2_@f[2]
POST STORAGE >> POST NUM = 0
`;
  const history = parseHistory(content);
  assert.ok(history);
  assert.equal(history.before.fields.LV, "1");
  assert.equal(history.after.fields.LV, "55");
  assert.deepEqual(history.after.sections.INVEN, ["item_2_@f[2]"]);
  assert.ok(history.events.some((event) => event.startsWith("PICK UP:")));
  assert.ok(history.events.some((event) => event.startsWith("UPGRADE(SUCC):") && event.includes("- T material")));
  assert.ok(!history.events.some((event) => event.startsWith("POST STORAGE")));
});

test("preserves missing snapshots and rejects unrecognized logs", () => {
  const history = parseHistory("NAME: Test\nLV: 1\nXP: 10\nEQUIP\nINVEN\n\titem_2_@f[1]\n");
  assert.ok(history);
  assert.equal(history.after, null);
  assert.deepEqual(history.before.sections.INVEN, ["item_2_@f[1]"]);
  assert.deepEqual(history.events, []);
  assert.equal(parseHistory("unknown format"), null);
});

test("extracts recorded file time and rejects invalid timestamps", () => {
  assert.deepEqual(historyFileTime("Item/20261121/1/2_011047.his"), { time: "01:10", seconds: "01:10:47", hour: "01" });
  assert.equal(historyFileTime("Item/20261121/25/2_011047.his"), null);
  assert.equal(historyFileTime("Item/20261121/1/2_016047.his"), null);
});

test("parses item records and upgrade slots without guessing unsupported encodings", () => {
  assert.deepEqual(parseHistoryItem("iwpvp29_0_@7ff00000[117649665884160]"), { code: "iwpvp29", data: "0", upgrade: "7ff00000" });
  assert.deepEqual(parseHistoryItem("iachd05[123]"), { code: "iachd05", data: null, upgrade: null });
  assert.equal(parseHistoryItem("unexpected line"), null);
  assert.deepEqual(historyUpgradeSlots("7f"), Array(7).fill(null));
  assert.deepEqual(historyUpgradeSlots("3fffff00"), [0, 0, null]);
  assert.deepEqual(historyUpgradeSlots("f"), []);
  assert.equal(historyUpgradeSlots("invalid"), null);
});

test("names upgrades only when the log identifies the applied material", () => {
  const events = [
    "UPGRADE(SUCC): iwpvp29_0_@7f[123]->7ffffff0 [11/21 01:17]\n- T irtal01",
    "UPGRADE(SUCC): iwpvp29_0_@7ffffff0[123]->7fffff00 [11/21 01:17]\n- T irtal01",
  ];
  assert.deepEqual(historyUpgradeCodes(events), { 0: "irtal01" });
  assert.deepEqual(historyUpgradeCodes([...events, "UPGRADE(SUCC): iwpvp29_0_@7f[456]->7ffffff0 [11/21 01:17]\n- T irtal02"]), {});
  assert.deepEqual(historyUpgradeCodes(["UPGRADE(SUCC): iwpvp29_0_@7f[123]->7fffff00\n- T irtal01"]), {});
});
