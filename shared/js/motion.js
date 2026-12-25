const reduced =
  location.pathname.includes("/admin/") &&
  localStorage.getItem("ehab-admin-motion") === "reduce"
    ? { matches: true }
    : matchMedia("(prefers-reduced-motion: reduce)");
const precise = matchMedia("(hover:hover) and (pointer:fine)");
const easing = "cubic-bezier(.16,1,.3,1)";
function move(node, frames, duration = 420, delay = 0) {
  if (!node?.animate || reduced.matches) return;
  return node.animate(frames, { duration, delay, easing, fill: "backwards" });
}
function count(node, end, format = String, start = 0) {
  let begin = performance.now();
  function tick(now) {
    if (!node.isConnected) return;
    const t = reduced.matches
      ? 1
      : Math.min(1, Math.max(0, (now - begin) / 410));
    node.textContent = format(
      t === 1 ? end : Math.round(start + (end - start) * (1 - (1 - t) ** 3)),
    );
    if (t < 1) requestAnimationFrame(tick);
  }
  node.textContent = format(end);
  requestAnimationFrame(tick);
}
const paths = {
  search: "M18 18l4 4 M19 11a8 8 0 1 1-16 0a8 8 0 1 1 16 0",
  heart: "M12 21 3 12C-3 4 7 0 12 7C17 0 27 4 21 12Z",
  bag: "M4 7h16l1 15H3z M8 9V6a4 4 0 0 1 8 0v3",
  theme: "M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  menu: "M2 8h20M2 16h20",
  close: "M5 5l14 14M5 19 19 5",
  prev: "M21 12H3l7-7M3 12l7 7",
  next: "M3 12h18l-7-7m7 7-7 7",
  filter: "M2 7h5m4 0h11M2 17h11m4 0h5M7 4h4v6H7zM13 14h4v6h-4z",
};
function paint(node, name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", paths[name]);
  svg.append(path);
  node.replaceChildren(svg);
}
all("[data-icon]").forEach((n) => paint(n, n.dataset.icon));
const doc = document.documentElement;
function theme(mode) {
  doc.dataset.theme = mode;
  all(".theme").forEach((n) => paint(n, mode === "dark" ? "sun" : "theme"));
}
theme(
  localStorage.getItem("theme") ||
    (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light"),
);
function transition(change) {
  if (reduced.matches || !document.startViewTransition) {
    change();
    return;
  }
  return document.startViewTransition(change);
}
all(".theme").forEach(
  (b) =>
    (b.onclick = (e) => {
      let mode = doc.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("theme", mode);
      const effect = transition(() => theme(mode));
      effect?.ready
        .then(() => {
          const center =
            (e.clientX || innerWidth / 2) + "px " + (e.clientY || 0) + "px";
          doc.animate(
            {
              clipPath: [
                "circle(0 at " + center + ")",
                "circle(160vmax at " + center + ")",
              ],
            },
            {
              duration: 550,
              easing,
              pseudoElement: "::view-transition-new(root)",
            },
          );
        })
        .catch(() => {});
    }),
);
const observer =
  window.IntersectionObserver &&
  new IntersectionObserver((entries) => {
    for (const item of entries)
      if (item.isIntersecting) {
        const node = item.target;
        observer.unobserve(node);
        move(
          node,
          [
            { opacity: 0, transform: "translateY(26px)" },
            { opacity: 1, transform: "none" },
          ],
          680,
          Number(node.dataset.delay || 0),
        );
      }
  });
function reveal(node, i = 0) {
  node.dataset.delay = (i % 4) * 55;
  observer?.observe(node);
}
all("footer .logo,main h1,main h2").forEach((n) => reveal(n));
const ring = el("div", "ring");
document.body.append(ring);
let frame;
document.addEventListener("pointermove", (e) => {
  if (reduced.matches || !precise.matches || e.pointerType !== "mouse") return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const target = e.target.closest(".art,.tile,.magnetic");
    ring.classList.toggle("active", !!target && !e.target.closest("button,a"));
    if (!target) return;
    const r = target.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    ring.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
    target.style.setProperty("--x", x);
    target.style.setProperty("--y", y);
  });
});
document.addEventListener("pointerout", (e) => {
  const item = e.target.closest(".art,.tile,.magnetic");
  if (item && !item.contains(e.relatedTarget)) {
    item.style.removeProperty("--x");
    item.style.removeProperty("--y");
    ring.classList.remove("active");
  }
});
const progress = el("div", "progress");
document.body.append(progress);
let last = 0;
document.addEventListener(
  "scroll",
  () => {
    one("header").classList.toggle("compact", scrollY > 70 && last < scrollY);
    progress.style.transform =
      "scaleX(" + scrollY / Math.max(1, doc.scrollHeight - innerHeight) + ")";
    last = scrollY;
  },
  { passive: true },
);
for (const b of all("nav a")) {
  b.onmouseenter = b.onfocus = () => {
    let nav = b.parentNode;
    nav.style.setProperty("--offset", b.offsetLeft + "px");
    nav.style.setProperty("--length", b.offsetWidth + "px");
  };
  b.onmouseleave = b.onblur = () =>
    b.parentNode.style.removeProperty("--length");
}
for (const modal of all("dialog")) {
  const close = () => {
    if (!modal.open) return;
    const anim = move(
      modal,
      [
        { opacity: 1 },
        {
          opacity: 0,
          transform:
            modal.id === "bag" ? "translateX(100%)" : "translateY(-15px)",
        },
      ],
      200,
    );
    if (anim) anim.onfinish = () => modal.close();
    else modal.close();
  };
  one(".close", modal).onclick = close;
  modal.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  modal.onclick = (e) => {
    const r = modal.getBoundingClientRect();
    if (
      e.target === modal &&
      (e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom)
    )
      close();
  };
}
