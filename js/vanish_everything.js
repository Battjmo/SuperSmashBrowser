// Fade the whole page out.
(function () {
  const { ssb } = globalThis;
  ssb.vanishEverything = function () {
    ssb.stop();
    const body = document.body;
    ssb.setStyles(body, { transition: "opacity 1s", opacity: "0" });
    setTimeout(() => ssb.setStyles(body, { display: "none" }), 1100);
  };
})();
