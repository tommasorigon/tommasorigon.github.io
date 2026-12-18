(() => {
  const root = document.querySelector("#theses");
  const form = root.querySelector("form");
  const { query, degree, year, status, abroad } = form.elements;
  const table = root.querySelector("table");
  const normalize = text => text.toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "").replace(/’/g, "'").replace(/\s+/g, " ").trim();

  const groups = Array.from(table.tBodies, body => ({
    body,
    level: body.dataset.degree,
    rows: Array.from(body.querySelectorAll("tr[data-year]"), row => ({
      row,
      text: normalize(Array.from(row.cells, cell => cell.textContent).join(" "))
    }))
  }));
  const rows = groups.flatMap(group => group.rows);
  const years = [...new Set(rows.map(({ row }) => row.dataset.year))];
  for (const { level } of groups) degree.add(new Option(level, level));
  for (const y of years.sort().reverse()) year.add(new Option(y, y));
  for (const s of new Set(rows.map(({ row }) => row.dataset.status))) status.add(new Option(s, s));

  function filter() {
    const terms = normalize(query.value).split(" ");
    let total = 0;
    for (const { body, level, rows } of groups) {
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
      body.hidden = count === 0;
      body.querySelector(".group-count").textContent = " · " + count;
      total += count;
    }
    table.hidden = total === 0;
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
