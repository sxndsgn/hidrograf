(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.className = "page-transition";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 160; i++) {
    const c = document.createElement("i");
    c.style.setProperty("--d", ((i % 16) + Math.floor(i / 16)) * 12 + "ms");
    layer.append(c);
  }
  document.body.append(layer);
  try {
    if (sessionStorage.getItem("hidrograf-transition")) {
      sessionStorage.removeItem("hidrograf-transition");
      layer.classList.add("active");
      requestAnimationFrame(() =>
        requestAnimationFrame(() => layer.classList.remove("active")),
      );
    }
  } catch {}
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (
      !a ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      a.target ||
      a.hasAttribute("download")
    )
      return;
    const u = new URL(a.href, location.href);
    if (
      u.origin !== location.origin ||
      !/(index|observatorio|explorador)\.html$/.test(u.pathname) ||
      u.pathname === location.pathname
    )
      return;
    e.preventDefault();
    layer.classList.add("active");
    try {
      sessionStorage.setItem("hidrograf-transition", "1");
    } catch {}
    setTimeout(() => (location.href = u.href), 540);
  });
  window.addEventListener("pageshow", () => layer.classList.remove("active"));
})();
