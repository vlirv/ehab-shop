// Share DOM builders, display formatting, and form error helpers.
// Define formatDate so this behavior can be called by name.
function formatDate(date) {
  // Exit this function and pass any result back to its caller.
  return date
    // Continue the current expression, supplying this part to the surrounding statement.
    ? new Date(date).toLocaleDateString("en-GB", {
        // Set the day property on the current object.
        day: "numeric",
        // Set the month property on the current object.
        month: "short",
        // Set the year property on the current object.
        year: "numeric",
      // Close the current block, list, or call.
      })
    // Continue the current expression, supplying this part to the surrounding statement.
    : "—";
// Close the current block, list, or call.
}
// Define formatPrice so this behavior can be called by name.
function formatPrice(value) {
  // Exit this function and pass any result back to its caller.
  return Number(value).toLocaleString("en-GB", {
    // Set the minimumFractionDigits property on the current object.
    minimumFractionDigits: 2,
    // Set the maximumFractionDigits property on the current object.
    maximumFractionDigits: 2,
  // Close the current block, list, or call.
  });
// Close the current block, list, or call.
}

// Declare one to find the matching HTML element.
const one = (selector, root = document) => root.querySelector(selector);
// Declare all to hold a value used below.
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
// Define el so this behavior can be called by name.
function el(tag, cls = "", ...children) {
  // Declare node to hold a value used below.
  const node = document.createElement(tag);
  // Update node.className with the value from this expression.
  node.className = cls;
  // Update the selected element’s child nodes.
  node.append(...children);
  // Exit this function and pass any result back to its caller.
  return node;
// Close the current block, list, or call.
}
// Define link so this behavior can be called by name.
function link(text, href, cls = "") {
  // Declare a to hold a value used below.
  const a = el("a", cls, text);
  // Update a.href with the value from this expression.
  a.href = href;
  // Exit this function and pass any result back to its caller.
  return a;
// Close the current block, list, or call.
}
// Define button so this behavior can be called by name.
function button(label, handler, cls = "") {
  // Declare b to hold a value used below.
  const b = el("button", cls, label);
  // Update b.type with the value from this expression.
  b.type = "button";
  // Connect this browser event to the function that handles it.
  b.onclick = handler;
  // Exit this function and pass any result back to its caller.
  return b;
// Close the current block, list, or call.
}
// Declare money to hold a value used below.
const money = (value) => formatPrice(value).replace(/\.00$/, "") + " LYD";
// Define fieldErrors so this behavior can be called by name.
function fieldErrors(error) {
  // Repeat the following logic for each matching item or iteration.
  for (const [name, value] of Object.entries(error.errors || {})) {
    // Declare hint to hold a value used below.
    const hint = document.getElementById(name + "-error");
    // Declare field to hold a value used below.
    const field = hint?.closest("form")?.elements.namedItem(name);
    // Run the following action only when this condition is true.
    if (hint) hint.textContent = [value].flat().join(" ");
    // Continue the current expression, supplying this part to the surrounding statement.
    field?.setAttribute("aria-invalid", "true");
  // Close the current block, list, or call.
  }
// Close the current block, list, or call.
}
// Local artwork is illustrative. An uploaded product photo always wins.
// Declare illustrations to hold a value used below.
const illustrations = [
  // Continue the current expression, supplying this part to the surrounding statement.
  /watch|smart band/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /controller/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /macbook|laptop|ideapad|rog strix/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /iphone|pixel|galaxy s|redmi/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /charger|adapter/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /power bank/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /speaker/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /airpods|buds/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /keyboard/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /mouse/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /playstation/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /radeon|geforce/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /monitor|odyssey|ultragear|dell|imac/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /voltix/i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /pad|tab /i,
  // Continue the current expression, supplying this part to the surrounding statement.
  /ssd|nvme/i,
// Close the current block, list, or call.
];
// Define picture so this behavior can be called by name.
function picture(p) {
  // Declare img to hold a value used below.
  const img = el("img");
  // Update img.loading with the value from this expression.
  img.loading = "lazy";
  // Declare index to hold a value used below.
  const index = illustrations.findIndex((pattern) => pattern.test(p.name));
  // Define fallback so this behavior can be called by name.
  function fallback() {
    // Connect this browser event to the function that handles it.
    img.onerror = null;
    // Update img.alt with the value from this expression.
    img.alt = p.name + " (illustration)";
    // Update img.src with the value from this expression.
    img.src =
      // Continue the current expression, supplying this part to the surrounding statement.
      "../assets/images/" +
      // Continue the current expression, supplying this part to the surrounding statement.
      (/headphones|headset/i.test(p.name)
        // Continue the current expression, supplying this part to the surrounding statement.
        ? "sony.webp"
        // Continue the current expression, supplying this part to the surrounding statement.
        : index < 0
          // Continue the current expression, supplying this part to the surrounding statement.
          ? "chip.svg"
          // Continue the current expression, supplying this part to the surrounding statement.
          : "item" + index + ".webp");
    // Call img.classList.toggle with the supplied arguments.
    img.classList.toggle("paper", index >= 0);
  // Close the current block, list, or call.
  }
  // Initialize source to hold a value used below.
  let source;
  // Run the operation here so failures can be handled below.
  try {
    // Run the following action only when this condition is true.
    if (typeof p.image_url === "string" && p.image_url.trim()) {
      // Declare candidate to hold a value used below.
      const candidate = new URL(p.image_url, location.href);
      // Run the following action only when this condition is true.
      if (candidate.protocol === "https:" || candidate.protocol === "http:")
        // Update source with the value from this expression.
        source = candidate.href;
    // Close the current block, list, or call.
    }
  // Close the current block or expression and continue the statement.
  } catch {
    // Keep the local illustration when the API image URL is malformed.
  // Close the current block, list, or call.
  }
  // Run the following action only when this condition is true.
  if (source) {
    // Update img.alt with the value from this expression.
    img.alt = p.name;
    // Connect this browser event to the function that handles it.
    img.onerror = fallback;
    // Update img.src with the value from this expression.
    img.src = source;
  // Close the current block or expression and continue the statement.
  } else fallback();
  // Exit this function and pass any result back to its caller.
  return img;
// Close the current block, list, or call.
}
