// Magic wand: click an element to make it disappear.
(function () {
  const { ssb } = globalThis;
  const wand = chrome.runtime.getURL("images/wand1.png");
  const wandActive = chrome.runtime.getURL("images/wand2.png");

  ssb.register({
    name: "ZapElement",
    label: "Wand Mode Activated!",
    cursor: `url(${wand}), auto`,
    cursorDown: `url(${wandActive}) 3 13, auto`,

    hit(el) {
      ssb.setStyles(el, {
        transition: "opacity .6s, transform .6s",
        opacity: "0",
        transform: "scale(0.8)",
        "pointer-events": "none",
      });
      setTimeout(() => ssb.setStyles(el, { display: "none" }), 700);
    },
  });
})();
