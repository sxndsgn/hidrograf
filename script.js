// Ejes reales de Hidrograf-VF.ttf.
const TAGS = ["PREC", "HUME", "EVAP", "EMBA"];
const names = [
  "PRECIPITACIONES",
  "HUMEDAD DEL SUELO",
  "EVAPOTRANSPIRACIÓN",
  "EMBALSES",
];
const descriptions = [
  "Cantidad de agua recibida a través de distintas formas de precipitación.",
  "Agua presente en las distintas capas del terreno.",
  "Transferencia de agua a la atmósfera por evaporación y transpiración.",
  "Reservas de agua almacenadas en embalses.",
];
const values = [65, 65, 65, 65];
let real = false,
  lower = false;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);
function moduleShape(k, v) {
  let a = v / 100;
  let base = '<rect width="20" height="20" fill="currentColor"/>';
  let shape = "";
  if (k === 0) {
    let s = 3 + 14 * a;
    shape = `<rect x="${10 - s / 2}" y="${10 - s / 2}" width="${s}" height="${s}" fill="var(--paper)"/>`;
  }
  if (k === 1) {
    for (let x of [5, 15])
      for (let y of [5, 15])
        shape += `<circle cx="${x}" cy="${y}" r="${1 + 3.4 * a}" fill="var(--paper)"/>`;
  }
  if (k === 2)
    shape = `<circle cx="10" cy="10" r="6" fill="var(--paper)" opacity="${0.08 + 0.92 * a}"/>`;
  if (k === 3) {
    for (let i = 0; i < 4; i++)
      shape += `<rect x="2" y="${3 + i * 4.5}" width="16" height="${0.5 + 3 * a}" fill="var(--paper)"/>`;
  }
  return base + shape;
}
function moduleSVG(k, v) {
  return `<svg viewBox="0 0 20 20" aria-hidden="true">${moduleShape(k, v)}</svg>`;
}
function variation(v) {
  return TAGS.map((tag, i) => `"${tag}" ${Math.round(v[i])}`).join(", ");
}
function render() {
  $("#edit").style.fontVariationSettings = variation(values);
}
$("#modules").innerHTML = names
  .map(
    (n, i) =>
      `<article><h3>${n}</h3><div id="module${i}"></div><p>${descriptions[i]}</p></article>`,
  )
  .join("");
$("#controls").innerHTML = names
  .map(
    (n, i) =>
      `<div><label for="axis${i}">${n}<output id="out${i}">${values[i]}</output></label><input id="axis${i}" type="range" min="0" max="100" value="${values[i]}"></div>`,
  )
  .join("");
values.forEach((_, i) =>
  $("#axis" + i).addEventListener("input", (e) => {
    values[i] = +e.target.value;
    $("#out" + i).textContent = values[i];
    render();
  }),
);
$("#edit").addEventListener("input", render);
$("#edit").addEventListener("keydown", (e) => {
  if (e.key === "Enter") e.preventDefault();
});
function charset() {
  let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  if (lower) chars = chars.toLowerCase();
  $("#glyphs").replaceChildren();
  for (const c of chars) {
    let el = document.createElement("div");
    el.setAttribute("aria-label", c);
    let span = document.createElement("span");
    span.textContent = c;
    el.append(span);
    $("#glyphs").append(el);
  }
}
$("#toggle").onclick = () => {
  lower = !lower;
  $("#toggle").setAttribute("aria-pressed", lower);
  charset();
};
function animate(t) {
  for (let i = 0; i < 4; i++)
    $("#module" + i).innerHTML = moduleSVG(
      i,
      50 + 48 * Math.sin(t * 0.001 + i),
    );
  const a = Array.from({ length: 4 }, (_, i) =>
    reduced
      ? 100
      : 50 +
        50 * Math.sin(t * [0.00055, 0.00073, 0.00091, 0.00042][i] + i * 1.3),
  );
  $("#examples span").style.fontVariationSettings = variation(a);
}

// Composiciones dibujadas sobre una retícula común, sin desplazamientos aleatorios.
const motifs = [
  [
    [0, 2],
    [1, 1],
    [1, 3],
    [2, 2],
    [3, 2],
    [4, 1],
    [5, 0],
  ],
  [
    [0, 0],
    [1, 1],
    [0, 2],
    [2, 2],
    [3, 1],
    [4, 2],
    [5, 3],
  ],
  [
    [0, 3],
    [1, 2],
    [2, 1],
    [2, 3],
    [3, 2],
    [4, 1],
    [5, 0],
  ],
];
function decorativeShape(k) {
  const b = '<rect width="20" height="20" fill="currentColor"/>';
  const ink = "var(--paper)";
  if (k === 0)
    return b + `<rect x="3.5" y="3.5" width="13" height="13" fill="${ink}"/>`;
  if (k === 1)
    return (
      b +
      [5.5, 14.5]
        .flatMap((x) =>
          [5.5, 14.5].map(
            (y) => `<circle cx="${x}" cy="${y}" r="3.8" fill="${ink}"/>`,
          ),
        )
        .join("")
    );
  if (k === 2) return b + `<circle cx="10" cy="10" r="4.8" fill="${ink}"/>`;
  return (
    b +
    [3.5, 7.8, 12.1, 16.4]
      .map(
        (y) => `<rect x="2" y="${y}" width="16" height="1.1" fill="${ink}"/>`,
      )
      .join("")
  );
}
function decorate() {
  document.querySelectorAll(".decor").forEach((el, j) => {
    const probe = document.createElement("div");
    probe.style.width = "var(--tile)";
    el.append(probe);
    const size = probe.getBoundingClientRect().width;
    probe.remove();
    const cols = Math.floor(el.clientWidth / size),
      rows = Math.floor(el.clientHeight / size);
    const cells = new Map();
    function place(m, ox, oy, flip = false) {
      m.forEach(([x, y], i) => {
        const xx = ox + (flip ? 5 - x : x),
          yy = oy + y;
        if (xx >= 0 && xx < cols && yy >= 0 && yy < rows)
          cells.set(`${xx},${yy}`, [xx, yy, (i + j) % 4]);
      });
    }
    if (j === 0) {
      place(motifs[0], cols - 12, 0);
      place(motifs[2], cols - 6, 0);
      place(motifs[1], cols - 8, Math.floor(rows * 0.45));
      place(motifs[2], Math.floor(cols * 0.38), rows - 4);
      place(motifs[0], Math.floor(cols * 0.38) + 5, rows - 7);
    } else {
      place(motifs[j % 3], j % 2 ? 0 : cols - 6, rows - 4, j % 2 === 0);
      place(motifs[(j + 1) % 3], j % 2 ? cols - 6 : 0, 1, j % 2 === 1);
    }
    el.innerHTML = [...cells.values()]
      .filter(([x, y]) => !(j === 1 && y === 1))
      .map(
        ([x, y, k]) =>
          `<svg viewBox="0 0 20 20" style="--x:${x};--y:${y};--cycle:${5 + ((x*7+y*3+j)%5)}s;--delay:-${((x*13+y*7+j*3)%17)/2}s" aria-hidden="true">${decorativeShape(k)}</svg>`,
      )
      .join("");
  });
}
window.addEventListener("resize", decorate);
decorate();
render();
charset();
animate(0);
if (!reduced) setInterval(() => animate(performance.now()), 90);
document.fonts
  .load("40px Hidrograf", "A")
  .then((f) => {
    if (!f.length || !f.every((x) => x.status === "loaded"))
      throw Error("Fuente no cargada");
    document.body.classList.add("real");
  })
  .catch(() => {
    document.querySelector("#font-status").hidden = false;
  });

let specimenMax = true;
$("#extremes").addEventListener("click", () => {
  specimenMax = !specimenMax;
  $("#glyphs").classList.toggle("minimum", !specimenMax);
  $("#extremes").textContent = specimenMax ? "100 → 0" : "0 → 100";
  $("#extremes").setAttribute("aria-pressed", String(!specimenMax));
  const state = $("#specimen-state");
  if (state) state.textContent = "TODOS LOS EJES: " + (specimenMax ? 100 : 0);
});
