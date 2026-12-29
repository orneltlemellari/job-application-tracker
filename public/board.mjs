export const stages = ["Applied", "Interview", "Offer", "Closed"];
export function reminders(row, today) {
  if (row.stage === "Closed") return [];
  const items = [];
  if (row.due) items.push({ date: row.due, text: "Follow up" });
  if (row.interview)
    items.push({
      date: row.interview.slice(0, 10),
      text: "Interview " + row.interview.slice(11),
    });
  return items
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((item) => ({ ...item, due: item.date <= today }));
}
export function stats(rows, today) {
  const count = (s) => rows.filter((r) => r.stage === s).length;
  return {
    "Total applications": rows.length,
    "At interview": count("Interview"),
    Offers: count("Offer"),
    "Actions due": rows.flatMap((r) => reminders(r, today)).filter((a) => a.due)
      .length,
  };
}
export function update(old, data, today) {
  const history = old?.history ?? [];
  return {
    ...data,
    history:
      old?.stage === data.stage
        ? history
        : [...history, today + " · " + data.stage],
  };
}
