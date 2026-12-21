(() => {
  const supportsFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!supportsFinePointer) return;

  const cursor = document.createElement("div");
  cursor.className = "tangram-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML = `
    <svg viewBox="0 0 100 72" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <polygon points="50,0 100,72 50,55 0,72" />
    </svg>
  `;

  const mount = () => {
    if (!document.body) return;
    document.body.appendChild(cursor);
    document.body.classList.add("has-custom-cursor");
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }

  let pressed = false;
  let lastX = -100;
  let lastY = -100;

  function parseRgb(colorStr) {
    const match = colorStr && colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (!match) return null;
    return {
      r: Number(match[1]),
      g: Number(match[2]),
      b: Number(match[3]),
    };
  }

  function isTangramBlue(rgb) {
    if (!rgb) return false;
    return rgb.b > rgb.r + 30 && rgb.b >= 80 && rgb.r < 95;
  }

  function isOverBlueSurface(x, y) {
    const stack = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
    for (const el of stack) {
      if (!el || el === cursor || cursor.contains(el)) continue;

      if (
        el.matches?.(".site-footer, .is-blue-surface, [data-cursor-theme='light']") ||
        el.closest?.(".site-footer, .is-blue-surface, [data-cursor-theme='light']")
      ) {
        return true;
      }

      const bg = getComputedStyle(el).backgroundColor;
      const rgb = parseRgb(bg);
      if (rgb && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
        return isTangramBlue(rgb);
      }
    }
    return false;
  }

  function renderAt(x, y) {
    lastX = x;
    lastY = y;

    const overBlue = isOverBlueSurface(x, y);
    cursor.classList.toggle("is-over-blue", overBlue);

    const scale = pressed ? 0.85 : 1;
    cursor.style.setProperty("--cursor-scale", String(scale));
    cursor.style.transform =
      `translate3d(${x}px, ${y}px, 0) translate(-50%, -25%) scale(${scale})`;
  }

  window.addEventListener(
    "mousemove",
    (e) => {
      cursor.classList.add("is-visible");
      renderAt(e.clientX, e.clientY);
    },
    { passive: true }
  );

  window.addEventListener("mousedown", (e) => {
    pressed = true;
    renderAt(e.clientX, e.clientY);
  });

  window.addEventListener("mouseup", () => {
    pressed = false;
    if (lastX >= 0 && lastY >= 0) renderAt(lastX, lastY);
  });

  window.addEventListener(
    "scroll",
    () => {
      if (lastX >= 0 && lastY >= 0) renderAt(lastX, lastY);
    },
    { passive: true }
  );

  document.addEventListener("mouseleave", () => {
    cursor.classList.remove("is-visible");
  });
})();