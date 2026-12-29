import test from "node:test";
import assert from "node:assert/strict";
import { stats, update, reminders } from "../public/board.mjs";
const today = "2026-02-02",
  row = { stage: "Interview", interview: today + "T12:30", due: "2026-01-31" };
test("includes overdue and same-day actions", () =>
  assert.equal(stats([row], today)["Actions due"], 2));
test("closed roles stop reminding", () =>
  assert.deepEqual(reminders({ ...row, stage: "Closed" }, today), []));
test("changing a note does not duplicate a transition", () => {
  const old = update(null, row, today);
  const same = update(old, { ...row, notes: "x" }, today);
  assert.deepEqual(same.history, old.history);
  assert.equal(update(same, { stage: "Offer" }, today).history.length, 2);
});
