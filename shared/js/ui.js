function formatDate(date) {
  return date
    ? new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
}
function formatPrice(value) {
  return Number(value).toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
function el(tag, cls = "", ...children) {
  const node = document.createElement(tag);
  node.className = cls;
  node.append(...children);
  return node;
}
function link(text, href, cls = "") {
  const a = el("a", cls, text);
  a.href = href;
  return a;
}
function button(label, handler, cls = "") {
  const b = el("button", cls, label);
  b.type = "button";
  b.onclick = handler;
  return b;
}
const money = (value) => formatPrice(value).replace(/\.00$/, "") + " LYD";
function fieldErrors(error) {
  for (const [name, value] of Object.entries(error.errors || {})) {
    const hint = document.getElementById(name + "-error");
    if (hint) hint.textContent = [value].flat().join(" ");
  }
}
// Local artwork is illustrative. An uploaded product photo always wins.
const illustrations = [
  /watch|smart band/i,
  /controller/i,
  /macbook|laptop|ideapad|rog strix/i,
  /iphone|pixel|galaxy s|redmi/i,
  /charger|adapter/i,
  /power bank/i,
  /speaker/i,
  /airpods|buds/i,
  /keyboard/i,
  /mouse/i,
  /playstation/i,
  /radeon|geforce/i,
  /monitor|odyssey|ultragear|dell|imac/i,
  /voltix/i,
  /pad|tab /i,
  /ssd|nvme/i,
];
function picture(p) {
  const img = el("img");
  img.loading = "lazy";
  const index = illustrations.findIndex((pattern) => pattern.test(p.name));
  function fallback() {
    img.onerror = null;
    img.alt = p.name + " (illustration)";
    img.src =
      "../assets/images/" +
      (/headphones|headset/i.test(p.name)
        ? "sony.webp"
        : index < 0
          ? "chip.svg"
          : "item" + index + ".webp");
    img.classList.toggle("paper", index >= 0);
  }
  if (/^https?:\/\//i.test(p.image_url)) {
    img.alt = p.name;
    img.onerror = fallback;
    img.src = p.image_url;
  } else fallback();
  return img;
}
