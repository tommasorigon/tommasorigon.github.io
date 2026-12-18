(() => {
  const root = document.querySelector("#theses");
  const form = root.querySelector("form");
  const table = root.querySelector("table");
  const normalize = text => text.toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "").replace(/’/g, "'").replace(/\s+/g, " ").trim();
  const shortYear = year => year.replace(/^(\d{4})\/\d{2}(\d{2})$/, "$1/$2");

  const groups = Array.from(table.tBodies, body => ({
    body,
    level: body.dataset.degree,
    headings: Array.from(body.querySelectorAll("tr[data-status-heading]")),
    rows: Array.from(body.querySelectorAll("tr[data-year]"), row => ({
      row,
      text: normalize(Array.from(row.cells, cell => cell.textContent).join(" "))
    }))
  }));
  const rows = groups.flatMap(group => group.rows);

  // Radio buttons drawn as chips; the first one ("all") is the default.
  function chips(name, values) {
    const fieldset = form.querySelector(`fieldset[data-name="${name}"]`);
    values.forEach(([value, label], i) => {
      const chip = document.createElement("label");
      chip.className = "chip";
      if (name === "degree" && value) chip.dataset.degree = value;
      const input = document.createElement("input");
      Object.assign(input, { type: "radio", name, value, defaultChecked: i === 0 });
      const text = document.createElement("span");
      text.textContent = label;
      chip.append(input, text);
      fieldset.append(chip);
    });
  }
  chips("degree", [["", "Tutti"], ...groups.map(({ level }) => [level, level])]);
  const statusLabels = { "In corso": "In corso", "Conclusa": "Concluse" };
  const statuses = [...new Set(rows.map(({ row }) => row.dataset.status))];
  chips("status", [["", "Tutte"], ...statuses.map(s => [s, statusLabels[s] || s])]);

  const { query, degree, year, status, abroad } = form.elements;
  const reset = form.querySelector("button[type=reset]");
  const years = [...new Set(rows.map(({ row }) => row.dataset.year).filter(Boolean))];
  for (const y of years.sort().reverse()) year.add(new Option(shortYear(y), y));

  function filter() {
    const terms = normalize(query.value).split(" ");
    let total = 0;
    for (const { body, level, headings, rows } of groups) {
      let count = 0;
      for (const { row, text } of rows) {
        const data = row.dataset;
        row.hidden = (degree.value && degree.value !== level) ||
          (year.value && year.value !== data.year) ||
          (status.value && status.value !== data.status) ||
          (abroad.checked && data.abroad !== "yes") ||
          !terms.every(term => text.includes(term));
        if (!row.hidden) count++;
      }
      for (const heading of headings) {
        heading.hidden = !rows.some(({ row }) =>
          !row.hidden && row.dataset.status === heading.dataset.statusHeading);
      }
      body.hidden = count === 0;
      body.querySelector(".group-count").textContent = " · " + count;
      total += count;
    }
    table.hidden = total === 0;
    reset.hidden = !(query.value || degree.value || year.value || status.value || abroad.checked);
    root.querySelector("#thesis-count").textContent = total === 0
      ? "Nessuna tesi trovata. Prova a modificare i filtri."
      : total === rows.length ? total + " tesi" : total + " tesi su " + rows.length;
  }

  form.addEventListener("input", filter);
  form.addEventListener("reset", () => setTimeout(filter, 0));
  form.addEventListener("submit", event => event.preventDefault());
  filter();
  form.hidden = false;
})();
