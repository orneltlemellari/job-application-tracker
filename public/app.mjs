import { $, el, dateKey, label, persist } from "./ui.mjs";
import { stages, reminders, stats, update } from "./board.mjs";
const key = "shortlist-v1",
  form = $("form"),
  modal = $("dialog");
for (const stage of stages) $("select").add(new Option(stage, stage));
const examples = [
  ["Aster Labs", "Backend Engineer", 0, 0],
  ["Harbour", "Data Analyst", 0, 4],
  ["Plume", "Web Developer", 0, 6],
  ["Mosaic", "Software Intern", 1, 1],
  ["North Studio", "UI Engineer", 1, 3],
  ["Tempo", "Junior Developer", 2, 2],
  ["Orbit Works", "QA Engineer", 3, 0],
];
let rows =
  JSON.parse(localStorage.getItem(key)) ??
  examples.map(([company, role, i, d]) =>
    update(
      null,
      {
        company,
        role,
        stage: stages[i],
        cv: i === 1 ? "Web v2" : "General v1",
        interview: i === 1 ? dateKey(d) + "T11:30" : "",
        due: i === 1 ? "" : dateKey(d),
      },
      dateKey(-7),
    ),
  );
if (localStorage.getItem(key) === null) persist(key, rows);
function save(next) {
  if (!persist(key, next)) return;
  rows = next;
  modal.close();
  render();
}
function edit(row) {
  form.reset();
  for (const field of form.elements)
    if (field.name)
      field.value =
        row?.[field.name] ?? (field.name === "stage" ? stages[0] : "");
  $("#history").textContent = row?.history.join(" → ") ?? "";
  $("#remove").hidden = !row;
  $("#remove").onclick = () => {
    if (confirm("Delete this application?"))
      save(rows.filter((x) => x !== row));
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const entry = update(
      row,
      Object.fromEntries(new FormData(form)),
      dateKey(),
    );
    $("#query").value = "";
    save([entry, ...rows.filter((x) => x !== row)]);
  };
  modal.showModal();
}
function render() {
  const today = dateKey();
  $("#summary").replaceChildren(
    ...Object.entries(stats(rows, today)).map(([title, n]) => {
      const item = el("div", title);
      item.prepend(el("strong", n));
      return item;
    }),
  );
  $("main").replaceChildren(
    ...stages.map((stage) => {
      const list = el("section", "");
      const matches = rows.filter(
        (r) =>
          r.stage === stage &&
          (r.company + " " + r.role)
            .toLowerCase()
            .includes($("#query").value.trim().toLowerCase()),
      );
      list.append(el("h2", stage + " · " + matches.length));
      for (const row of matches) {
        const card = el("button", "", "card");
        card.append(el("small", row.company), el("b", row.role));
        if (row.cv) card.append(el("small", "CV · " + row.cv));
        for (const r of reminders(row, today))
          card.append(
            el("em", r.text + " · " + label(r.date), r.due ? "due" : ""),
          );
        card.onclick = () => edit(row);
        list.append(card);
      }
      if (!matches.length) list.append(el("small", "No matches"));
      return list;
    }),
  );
}
$("#query").oninput = render;
$("#add").onclick = () => edit();
$("#close").onclick = () => modal.close();
$("#clear").onclick = () => {
  if (confirm("Delete all applications including notes?")) save([]);
};
$("#export").onclick = () => {
  const a = el("a", "");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" }),
  );
  a.download = "shortlist.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
render();
setInterval(render, 60000);
