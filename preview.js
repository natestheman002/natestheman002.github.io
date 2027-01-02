// Zero-fetch desktop/keyboard hover preview cards for internal workbench links.
// Inspired by Ivo Velitchkov's blygoth preview.js; touch taps follow links normally.
(() => {
  const SEL = "a[data-preview-title]";
  const ID = "xref-preview";
  const EDGE = 10;
  let active = null;
  let box = null;
  let hideTimer = 0;

  function hide() {
    clearTimeout(hideTimer);
    if (box) box.remove();
    if (active) active.removeAttribute("aria-describedby");
    active = null;
    box = null;
  }

  function hideSoon() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 180);
  }

  function makeLine(cls, text) {
    const el = document.createElement("span");
    el.className = cls;
    el.textContent = text;
    return el;
  }

  function show(target, x, y) {
    clearTimeout(hideTimer);
    if (active === target) return;
    hide();
    active = target;
    box = document.createElement("div");
    box.id = ID;
    box.className = "xref-preview";
    box.setAttribute("role", "tooltip");
    box.append(makeLine("xref-preview-title", target.dataset.previewTitle || ""));
    if (target.dataset.previewDek) {
      box.append(makeLine("xref-preview-dek", target.dataset.previewDek));
    }
    if (target.dataset.previewMeta) {
      box.append(makeLine("xref-preview-meta", target.dataset.previewMeta));
    }
    document.body.append(box);
    target.setAttribute("aria-describedby", ID);

    const rects = [...target.getClientRects()];
    const at = rects.find((r) => y >= r.top && y <= r.bottom && x >= r.left && x <= r.right) || rects[0] || target.getBoundingClientRect();
    const bw = box.offsetWidth;
    const bh = box.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const left = Math.max(EDGE, Math.min(at.left, vw - bw - EDGE));
    const below = at.bottom + EDGE + bh <= window.innerHeight || at.top < bh + EDGE;
    box.style.left = `${left + window.scrollX}px`;
    box.style.top = `${(below ? at.bottom + EDGE : at.top - bh - EDGE) + window.scrollY}px`;
  }

  const isMouse = (e) => e.pointerType !== "touch";
  document.addEventListener("pointerover", (e) => {
    if (!isMouse(e)) return;
    const t = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (t) show(t, e.clientX, e.clientY);
    else if (box && box.contains(e.target)) clearTimeout(hideTimer);
  });
  document.addEventListener("pointerout", (e) => {
    if (box && isMouse(e) && ((active && active.contains(e.target)) || box.contains(e.target))) {
      hideSoon();
    }
  });
  document.addEventListener("focusin", (e) => {
    if (e.target && e.target.matches && e.target.matches(SEL) && e.target.matches(":focus-visible")) {
      const r = e.target.getBoundingClientRect();
      show(e.target, r.left, r.bottom);
    }
  });
  document.addEventListener("focusout", (e) => {
    if (active && e.target === active) hide();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && box) hide();
  });
})();
