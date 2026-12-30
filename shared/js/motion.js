// Share animations and transitions across the site.
// Declare reduced to hold a value used below.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// Declare precise to hold a value used below.
const precise = matchMedia("(hover:hover) and (pointer:fine)");
// Declare easing to hold a value used below.
const easing = "cubic-bezier(.16,1,.3,1)";
// Define move so this behavior can be called by name.
function move(node, frames, duration = 420, delay = 0) {
  // Run the following action only when this condition is true.
  if (!node?.animate || reduced.matches) return;
  // Exit this function and pass any result back to its caller.
  return node.animate(frames, { duration, delay, easing, fill: "backwards" });
// Close the current block, list, or call.
}
// Define count so this behavior can be called by name.
function count(node, end, format = String, start = 0) {
  // Initialize begin to hold a value used below.
  let begin = performance.now();
  // Define tick so this behavior can be called by name.
  function tick(now) {
    // Run the following action only when this condition is true.
    if (!node.isConnected) return;
    // Declare t to hold a value used below.
    const t = reduced.matches
      // Continue the current expression, supplying this part to the surrounding statement.
      ? 1
      // Continue the current expression, supplying this part to the surrounding statement.
      : Math.min(1, Math.max(0, (now - begin) / 410));
    // Read or update the visible text on the selected element.
    node.textContent = format(
      // Update t with the value from this expression.
      t === 1 ? end : Math.round(start + (end - start) * (1 - (1 - t) ** 3)),
    // Close the current block, list, or call.
    );
    // Run the following action only when this condition is true.
    if (t < 1) requestAnimationFrame(tick);
  // Close the current block, list, or call.
  }
  // Read or update the visible text on the selected element.
  node.textContent = format(end);
  // Call requestAnimationFrame with the supplied arguments.
  requestAnimationFrame(tick);
// Close the current block, list, or call.
}
// Declare paths to hold a value used below.
const paths = {
  // Set the search property on the current object.
  search: "M18 18l4 4 M19 11a8 8 0 1 1-16 0a8 8 0 1 1 16 0",
  // Set the heart property on the current object.
  heart: "M12 21 3 12C-3 4 7 0 12 7C17 0 27 4 21 12Z",
  // Set the bag property on the current object.
  bag: "M4 7h16l1 15H3z M8 9V6a4 4 0 0 1 8 0v3",
  // Set the theme property on the current object.
  theme: "M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z",
  // Set the sun property on the current object.
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  // Set the menu property on the current object.
  menu: "M2 8h20M2 16h20",
  // Set the close property on the current object.
  close: "M5 5l14 14M5 19 19 5",
  // Set the prev property on the current object.
  prev: "M21 12H3l7-7M3 12l7 7",
  // Set the next property on the current object.
  next: "M3 12h18l-7-7m7 7-7 7",
  // Set the filter property on the current object.
  filter: "M2 7h5m4 0h11M2 17h11m4 0h5M7 4h4v6H7zM13 14h4v6h-4z",
// Close the current block, list, or call.
};
// Define paint so this behavior can be called by name.
function paint(node, name) {
  // Declare svg to hold a value used below.
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  // Call svg.setAttribute with the supplied arguments.
  svg.setAttribute("viewBox", "0 0 24 24");
  // Call svg.setAttribute with the supplied arguments.
  svg.setAttribute("aria-hidden", "true");
  // Declare path to hold a value used below.
  const path = document.createElementNS(svg.namespaceURI, "path");
  // Call path.setAttribute with the supplied arguments.
  path.setAttribute("d", paths[name]);
  // Update the selected element’s child nodes.
  svg.append(path);
  // Update the selected element’s child nodes.
  node.replaceChildren(svg);
// Close the current block, list, or call.
}
// Call all with the supplied arguments.
all("[data-icon]").forEach((n) => paint(n, n.dataset.icon));
// Declare doc to hold a value used below.
const doc = document.documentElement;
// Define theme so this behavior can be called by name.
function theme(mode) {
  // Update doc.dataset.theme with the value from this expression.
  doc.dataset.theme = mode;
  // Call all with the supplied arguments.
  all(".theme").forEach((n) => paint(n, mode === "dark" ? "sun" : "theme"));
// Close the current block, list, or call.
}
// Call theme with the supplied arguments.
theme(
  // Call localStorage.getItem with the supplied arguments.
  localStorage.getItem("theme") ||
    // Continue the current expression, supplying this part to the surrounding statement.
    (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light"),
// Close the current block, list, or call.
);
// Define transition so this behavior can be called by name.
function transition(change) {
  // Run the following action only when this condition is true.
  if (reduced.matches || !document.startViewTransition) {
    // Call change with the supplied arguments.
    change();
    // Exit this function and pass any result back to its caller.
    return;
  // Close the current block, list, or call.
  }
  // Exit this function and pass any result back to its caller.
  return document.startViewTransition(change);
// Close the current block, list, or call.
}
// Call all with the supplied arguments.
all(".theme").forEach(
  // Continue the current expression, supplying this part to the surrounding statement.
  (b) =>
    // Connect this browser event to the function that handles it.
    (b.onclick = (e) => {
      // Initialize mode to hold a value used below.
      let mode = doc.dataset.theme === "dark" ? "light" : "dark";
      // Call localStorage.setItem with the supplied arguments.
      localStorage.setItem("theme", mode);
      // Declare effect to hold a value used below.
      const effect = transition(() => theme(mode));
      // Continue the current expression, supplying this part to the surrounding statement.
      effect?.ready
        // Call .then with the supplied arguments.
        .then(() => {
          // Declare center to hold a value used below.
          const center =
            // Continue the current expression, supplying this part to the surrounding statement.
            (e.clientX || innerWidth / 2) + "px " + (e.clientY || 0) + "px";
          // Call doc.animate with the supplied arguments.
          doc.animate(
            // Continue the current expression, supplying this part to the surrounding statement.
            {
              // Set the clipPath property on the current object.
              clipPath: [
                // Continue the current expression, supplying this part to the surrounding statement.
                "circle(0 at " + center + ")",
                // Continue the current expression, supplying this part to the surrounding statement.
                "circle(160vmax at " + center + ")",
              // Close the current block, list, or call.
              ],
            // Close the current block, list, or call.
            },
            // Continue the current expression, supplying this part to the surrounding statement.
            {
              // Set the duration property on the current object.
              duration: 550,
              // Continue the current expression, supplying this part to the surrounding statement.
              easing,
              // Set the pseudoElement property on the current object.
              pseudoElement: "::view-transition-new(root)",
            // Close the current block, list, or call.
            },
          // Close the current block, list, or call.
          );
        // Close the current block, list, or call.
        })
        // Handle a failure from the preceding operation.
        .catch(() => {});
    // Close the current block, list, or call.
    }),
// Close the current block, list, or call.
);
// Declare observer to hold a value used below.
const observer =
  // Continue the current expression, supplying this part to the surrounding statement.
  window.IntersectionObserver &&
  // Continue the current expression, supplying this part to the surrounding statement.
  new IntersectionObserver((entries) => {
    // Repeat the following logic for each matching item or iteration.
    for (const item of entries)
      // Run the following action only when this condition is true.
      if (item.isIntersecting) {
        // Declare node to hold a value used below.
        const node = item.target;
        // Call observer.unobserve with the supplied arguments.
        observer.unobserve(node);
        // Call move with the supplied arguments.
        move(
          // Continue the current expression, supplying this part to the surrounding statement.
          node,
          // Continue the current expression, supplying this part to the surrounding statement.
          [
            // Continue the current expression, supplying this part to the surrounding statement.
            { opacity: 0, transform: "translateY(26px)" },
            // Continue the current expression, supplying this part to the surrounding statement.
            { opacity: 1, transform: "none" },
          // Close the current block, list, or call.
          ],
          // Continue the current expression, supplying this part to the surrounding statement.
          680,
          // Call Number with the supplied arguments.
          Number(node.dataset.delay || 0),
        // Close the current block, list, or call.
        );
      // Close the current block, list, or call.
      }
  // Close the current block, list, or call.
  });
// Define reveal so this behavior can be called by name.
function reveal(node, i = 0) {
  // Update node.dataset.delay with the value from this expression.
  node.dataset.delay = (i % 4) * 55;
  // Continue the current expression, supplying this part to the surrounding statement.
  observer?.observe(node);
// Close the current block, list, or call.
}
// Call all with the supplied arguments.
all("footer .logo,main h1,main h2").forEach((n) => reveal(n));
// Declare ring to hold a value used below.
const ring = el("div", "ring");
// Update the selected element’s child nodes.
document.body.append(ring);
// Initialize frame to hold a value used below.
let frame;
// Connect this browser event to the function that handles it.
document.addEventListener("pointermove", (e) => {
  // Run the following action only when this condition is true.
  if (reduced.matches || !precise.matches || e.pointerType !== "mouse") return;
  // Call cancelAnimationFrame with the supplied arguments.
  cancelAnimationFrame(frame);
  // Update frame with the value from this expression.
  frame = requestAnimationFrame(() => {
    // Declare target to hold a value used below.
    const target = e.target.closest(".art,.tile,.magnetic");
    // Call ring.classList.toggle with the supplied arguments.
    ring.classList.toggle("active", !!target && !e.target.closest("button,a"));
    // Run the following action only when this condition is true.
    if (!target) return;
    // Declare r to hold a value used below.
    const r = target.getBoundingClientRect();
    // Declare x to hold a value used below.
    const x = (e.clientX - r.left) / r.width - 0.5,
      // Update y with the value from this expression.
      y = (e.clientY - r.top) / r.height - 0.5;
    // Update ring.style.transform with the value from this expression.
    ring.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
    // Call target.style.setProperty with the supplied arguments.
    target.style.setProperty("--x", x);
    // Call target.style.setProperty with the supplied arguments.
    target.style.setProperty("--y", y);
  // Close the current block, list, or call.
  });
// Close the current block, list, or call.
});
// Connect this browser event to the function that handles it.
document.addEventListener("pointerout", (e) => {
  // Declare item to hold a value used below.
  const item = e.target.closest(".art,.tile,.magnetic");
  // Run the following action only when this condition is true.
  if (item && !item.contains(e.relatedTarget)) {
    // Call item.style.removeProperty with the supplied arguments.
    item.style.removeProperty("--x");
    // Call item.style.removeProperty with the supplied arguments.
    item.style.removeProperty("--y");
    // Call ring.classList.remove with the supplied arguments.
    ring.classList.remove("active");
  // Close the current block, list, or call.
  }
// Close the current block, list, or call.
});
// Declare progress to hold a value used below.
const progress = el("div", "progress");
// Update the selected element’s child nodes.
document.body.append(progress);
// Initialize last to hold a value used below.
let last = 0;
// Connect this browser event to the function that handles it.
document.addEventListener(
  // Continue the current expression, supplying this part to the surrounding statement.
  "scroll",
  // Continue the current expression, supplying this part to the surrounding statement.
  () => {
    // Call one with the supplied arguments.
    one("header").classList.toggle("compact", scrollY > 70 && last < scrollY);
    // Update progress.style.transform with the value from this expression.
    progress.style.transform =
      // Continue the current expression, supplying this part to the surrounding statement.
      "scaleX(" + scrollY / Math.max(1, doc.scrollHeight - innerHeight) + ")";
    // Update last with the value from this expression.
    last = scrollY;
  // Close the current block, list, or call.
  },
  // Continue the current expression, supplying this part to the surrounding statement.
  { passive: true },
// Close the current block, list, or call.
);
// Repeat the following logic for each matching item or iteration.
for (const b of all("nav a")) {
  // Connect this browser event to the function that handles it.
  b.onmouseenter = b.onfocus = () => {
    // Initialize nav to hold a value used below.
    let nav = b.parentNode;
    // Call nav.style.setProperty with the supplied arguments.
    nav.style.setProperty("--offset", b.offsetLeft + "px");
    // Call nav.style.setProperty with the supplied arguments.
    nav.style.setProperty("--length", b.offsetWidth + "px");
  // Close the current block, list, or call.
  };
  // Connect this browser event to the function that handles it.
  b.onmouseleave = b.onblur = () =>
    // Call b.parentNode.style.removeProperty with the supplied arguments.
    b.parentNode.style.removeProperty("--length");
// Close the current block, list, or call.
}
// Repeat the following logic for each matching item or iteration.
for (const modal of all("dialog")) {
  // Declare close to hold a value used below.
  const close = () => {
    // Run the following action only when this condition is true.
    if (!modal.open) return;
    // Declare anim to hold a value used below.
    const anim = move(
      // Continue the current expression, supplying this part to the surrounding statement.
      modal,
      // Continue the current expression, supplying this part to the surrounding statement.
      [
        // Continue the current expression, supplying this part to the surrounding statement.
        { opacity: 1 },
        // Continue the current expression, supplying this part to the surrounding statement.
        {
          // Set the opacity property on the current object.
          opacity: 0,
          // Set the transform property on the current object.
          transform:
            // Update modal.id with the value from this expression.
            modal.id === "bag" ? "translateX(100%)" : "translateY(-15px)",
        // Close the current block, list, or call.
        },
      // Close the current block, list, or call.
      ],
      // Continue the current expression, supplying this part to the surrounding statement.
      200,
    // Close the current block, list, or call.
    );
    // Run the following action only when this condition is true.
    if (anim) anim.onfinish = () => modal.close();
    // Handle the alternative when the preceding condition is false.
    else modal.close();
  // Close the current block, list, or call.
  };
  // Connect this browser event to the function that handles it.
  one(".close", modal).onclick = close;
  // Connect this browser event to the function that handles it.
  modal.oncancel = (e) => {
    // Prevent the browser’s default action so this handler can take over.
    e.preventDefault();
    // Call close with the supplied arguments.
    close();
  // Close the current block, list, or call.
  };
  // Connect this browser event to the function that handles it.
  modal.onclick = (e) => {
    // Declare r to hold a value used below.
    const r = modal.getBoundingClientRect();
    // Run the following action only when this condition is true.
    if (
      // Update e.target with the value from this expression.
      e.target === modal &&
      // Continue the current expression, supplying this part to the surrounding statement.
      (e.clientX < r.left ||
        // Continue the current expression, supplying this part to the surrounding statement.
        e.clientX > r.right ||
        // Continue the current expression, supplying this part to the surrounding statement.
        e.clientY < r.top ||
        // Continue the current expression, supplying this part to the surrounding statement.
        e.clientY > r.bottom)
    // Close the current block, list, or call.
    )
      // Call close with the supplied arguments.
      close();
  // Close the current block, list, or call.
  };
// Close the current block, list, or call.
}
