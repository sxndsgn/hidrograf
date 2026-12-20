// Cambiar esta URL por un endpoint compatible que devuelva {registros:[...]}.
const DATA_URL = "data/sequia_2026.json";
const $ = (s) => document.querySelector(s);
const fields = [
  [
    "PREC",
    "precipitacion_mm",
    "PRECIPITACIONES",
    "mm",
    "Agua recibida a través de <br>las precipitaciones.",
  ],
  [
    "HUME",
    "humedad_suelo_pct",
    "HUMEDAD DEL SUELO",
    "%",
    "Agua disponible en el suelo, expresada como porcentaje.",
  ],
  [
    "EVAP",
    "evapotranspiracion_mm",
    "EVAPOTRANSPIRACIÓN",
    "mm",
    "Transferencia de agua a la atmósfera por evaporación y transpiración.",
  ],
  [
    "EMBA",
    "embalses_pct",
    "EMBALSES",
    "%",
    "Porcentaje de agua almacenada <br>en las cuencas peninsulares.",
  ],
];
const months = [
  "ENE",
  "FEB",
  "MAR",
  "ABR",
  "MAY",
  "JUN",
  "JUL",
  "AGO",
  "SEP",
  "OCT",
  "NOV",
  "DIC",
];
const fmt = (n) =>
  n == null
    ? "—"
    : Number(n).toLocaleString("es-ES", { maximumFractionDigits: 2 });
function moduleSVG(i) {
  let shape = [
    '<rect x="5" y="5" width="10" height="10"/>',
    '<circle cx="5" cy="5" r="3.5"/><circle cx="15" cy="5" r="3.5"/><circle cx="5" cy="15" r="3.5"/><circle cx="15" cy="15" r="3.5"/>',
    '<circle cx="10" cy="10" r="6"/>',
    [3, 7, 11, 15]
      .map((y) => `<rect x="2" y="${y}" width="16" height="1.5"/>`)
      .join(""),
  ][i];
  return `<svg viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" fill="currentColor"/><g fill="var(--paper)">${shape}</g></svg>`;
}
if ($("#factors"))
  $("#factors").innerHTML = fields
    .map(
      (f, i) =>
        `<article>${moduleSVG(i)}<h3>${f[2]}</h3><p>${f[4]}</p><small>UNIDAD / ${f[3]}</small></article>`,
    )
    .join("");
document.querySelectorAll(".decor").forEach((el, k) => {
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 8; x++) {
      let cell = document.createElement("div");
      if (x + y > 5 + (k % 2) && (x * 3 + y * 7 + k) % 5 !== 0) {
        cell.innerHTML = moduleSVG((x + y * 3 + k) % 4);
        cell.firstChild.style.setProperty("--delay", `${-(x + y * 3) % 7}s`);
      }
      el.append(cell);
    }
});
async function init() {
  let data;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw Error("HTTP " + response.status);
    data = await response.json();
    if (!Array.isArray(data.registros)) throw Error("Formato incorrecto");
  } catch (error) {
    console.warn("Usando copia local de los datos", error);
    data = window.SEQUIA_DATA;
  }
  if (!Array.isArray(data?.registros)) throw Error("No hay datos disponibles");
  const r = data.registros
    .slice()
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  if (!r.length) throw Error("Sin registros");
  const maxima = fields.map((f) =>
    f[3] === "%" ? 100 : Math.max(1, ...r.map((x) => Number(x[f[1]]) || 0)),
  );
  const axes = (x) =>
    fields.map((f, i) =>
      x[f[1]] == null
        ? null
        : Math.max(0, Math.min(100, (x[f[1]] / maxima[i]) * 100)),
    );
  const variation = (x) =>
    axes(x)
      .map((v, i) => `"${fields[i][0]}" ${v ?? 0}`)
      .join(", ");

  if ($("#months")) {
    months.forEach((m, i) => {
      const x = r.filter((x) => Number(x.fecha.slice(5, 7)) === i + 1).at(-1);
      if (!x) return;
      const a = document.createElement("a");
      a.href = "explorador.html?fecha=" + encodeURIComponent(x.fecha);
      const g = document.createElement("span");
      g.className = "vf";
      g.textContent = "A";
      g.style.fontVariationSettings = variation(x);
      a.append(g, document.createTextNode(m));
      $("#months").append(a);
    });
  }
  if (!$("#time")) return;
  let index = Math.max(
      0,
      r.findIndex(
        (x) => x.fecha === new URLSearchParams(location.search).get("fecha"),
      ),
    ),
    timer = null;
  const range = $("#time");
  range.max = r.length - 1;
  for (const id of ["time", "play", "prev", "next"])
    $("#" + id).disabled = false;
  function render() {
    const x = r[index];
    range.value = index;
    $("#date").textContent = x.fecha.split("-").reverse().join(".");
    $("#origin").textContent = "";
    $("#word").style.fontVariationSettings = variation(x);
    $("#readings").innerHTML = fields
      .map(
        (f, i) =>
          `<div class="reading"><small>${f[2]}</small><strong>${fmt(x[f[1]])} ${f[3]}</strong><small>EJE ${f[0]} / ${fmt(axes(x)[i])}</small></div>`,
      )
      .join("");
    $("#count").textContent = `${index + 1} / ${r.length}`;
    $("#source").textContent =
      "Madrid/Retiro · Embalses peninsulares" +
      (x.fecha_embalses ? " · Fecha embalses: " + x.fecha_embalses : "");
    $("#prev").disabled = index === 0;
    $("#next").disabled = index === r.length - 1;
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    $("#play").textContent = "▶ REPRODUCIR";
  }
  range.addEventListener("input", () => {
    stop();
    index = +range.value;
    render();
  });
  $("#prev").onclick = () => {
    stop();
    index = Math.max(0, index - 1);
    render();
  };
  $("#next").onclick = () => {
    stop();
    index = Math.min(r.length - 1, index + 1);
    render();
  };
  $("#play").onclick = () => {
    if (timer) {
      stop();
      return;
    }
    if (index === r.length - 1) {
      index = 0;
      render();
    }
    $("#play").textContent = "Ⅱ PAUSAR";
    timer = setInterval(() => {
      if (index === r.length - 1) {
        stop();
        return;
      }
      index++;
      render();
    }, 950);
  };
  render();
}
init().catch((e) => {
  console.error(e);
  const el = $("#origin") || $("#months");
  if (el)
    el.textContent =
      "No se han podido cargar los datos. Abre el proyecto con Live Server y comprueba la URL del JSON.";
});

const hero = $(".hero-modules");
if (hero) {
  for (let y = 0; y < 12; y++)
    for (let x = 0; x < 12; x++) {
      const cell = document.createElement("div");
      if (Math.abs(x + y - 12) < 4 && (x * 7 + y * 11) % 5 !== 0) {
        cell.innerHTML = moduleSVG((x + 3 * y) % 4);
        cell.style.setProperty("--delay", `${-(x * 3 + y * 2) % 9}s`);
      }
      hero.append(cell);
    }
}
const water = $(".water-grid");
if (water) {
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const cell = document.createElement("div");
      cell.innerHTML = moduleSVG((x + y * 3) % 4);
      cell.style.setProperty("--delay", `${-(x + y) * 0.32}s`);
      water.append(cell);
    }
}
