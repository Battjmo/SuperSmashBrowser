/* 
  Shared "destruction mode" controller.
  A transparent, full-viewport overlay captures every pointer event while a mode
  is active. That blocks the page's own handlers, works over iframes, and lets us
  set the cursor without injecting CSS (which strict-CSP pages can block).
*/
(function () {
  if (globalThis.ssb) return;

  const MAX_Z = 2147483647;

  const ssb = {
    modes: {},
    active: null,
    overlay: null,
    banner: null,

    register(mode) {
      ssb.modes[mode.name] = mode;
    },

    toggle(name) {
      const wasActive = ssb.active && ssb.active.name;
      ssb.stop();
      if (wasActive !== name && ssb.modes[name]) ssb.start(ssb.modes[name]);
    },

    start(mode) {
      ssb.active = mode;

      const overlay = document.createElement("div");
      overlay.id = "super-smash-overlay";
      overlay.style.cssText = `position:fixed;inset:0;z-index:${MAX_Z};background:transparent;cursor:${mode.cursor}`;
      overlay.addEventListener("mousedown", ssb.onDown, true);
      overlay.addEventListener("mouseup", ssb.onUp, true);
      for (const type of ["click", "dblclick", "contextmenu", "auxclick"]) {
        overlay.addEventListener(type, ssb.swallow, true);
      }
      ssb.overlay = overlay;

      const banner = document.createElement("div");
      banner.id = "super-smash-mode-div";
      banner.textContent = `${mode.label} (Esc to exit)`;
      banner.style.cssText =
        `position:fixed;top:10px;left:10px;z-index:${MAX_Z};padding:10px;` +
        "font:15px 'Comic Sans MS',sans-serif;color:#fff;background:#fe1a29;" +
        "border:1px solid #acadaf;border-radius:3px;pointer-events:none;" +
        "opacity:0;transition:opacity .5s";
      ssb.banner = banner;

      document.documentElement.append(overlay, banner);
      requestAnimationFrame(() => (banner.style.opacity = "0.9"));
      window.addEventListener("keydown", ssb.onKey, true);
    },

    stop() {
      if (!ssb.active) return;
      ssb.active = null;
      ssb.overlay?.remove();
      ssb.banner?.remove();
      ssb.overlay = ssb.banner = null;
      window.removeEventListener("keydown", ssb.onKey, true);
    },

    // The real page element under the pointer, looking "through" our overlay.
    targetAt(x, y) {
      ssb.overlay.style.pointerEvents = "none";
      const el = document.elementFromPoint(x, y);
      ssb.overlay.style.pointerEvents = "";
      return el;
    },

    onDown(e) {
      ssb.swallow(e);
      if (e.button !== 0 || !ssb.active) return;
      ssb.overlay.style.cursor = ssb.active.cursorDown || ssb.active.cursor;
      const target = ssb.targetAt(e.clientX, e.clientY);
      if (target) ssb.active.hit(target, e);
    },

    onUp(e) {
      ssb.swallow(e);
      if (ssb.active) ssb.overlay.style.cursor = ssb.active.cursor;
    },

    onKey(e) {
      if (e.key === "Escape") ssb.stop();
    },

    swallow(e) {
      e.preventDefault();
      e.stopPropagation();
    },

    // Set a style with !important so page stylesheets can't undo the effect.
    setStyles(el, styles) {
      for (const [prop, value] of Object.entries(styles)) {
        el.style.setProperty(prop, value, "important");
      }
    },
  };

  globalThis.ssb = ssb;
})();
