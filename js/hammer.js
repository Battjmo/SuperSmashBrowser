// Hammer: click an element a few times to crack it, then it falls off the page.
(function () {
  const { ssb } = globalThis;
  const HITS_TO_BREAK = 5;
  const SMALL_PX = 25; // anything smaller than this breaks in one hit
  const cracksImgs = ["smashed.png", "smashed_1.png", "smashed_2.png", "smashed_3.png"].map(
    (name) => chrome.runtime.getURL(`images/${name}`)
  );
  const state = new WeakMap(); // element -> { hits, cracks[] }

  function addCrack(e) {
    const img = document.createElement("img");
    img.src = cracksImgs[Math.floor(Math.random() * cracksImgs.length)];
    img.className = "super-smash-crack";
    img.style.cssText =
      `position:absolute;left:${e.pageX}px;top:${e.pageY}px;` +
      "transform:translate(-50%,-50%);pointer-events:none;" +
      `z-index:${2147483646};max-width:none`;
    document.documentElement.appendChild(img);
    return img;
  }

  function fall(el, cracks) {
    const dx = (Math.random() - 0.5) * window.innerWidth;
    const dy = window.innerHeight;
    const rot = (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 180);

    if (getComputedStyle(el).display === "inline") {
      ssb.setStyles(el, { display: "inline-block" });
    }
    ssb.setStyles(el, {
      transition: "transform 1s ease-in, opacity 1s ease-in",
      transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
      opacity: "0",
      "pointer-events": "none",
    });
    for (const crack of cracks) {
      crack.style.transition = "transform 1s ease-in, opacity 1s ease-in";
      crack.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg)`;
      crack.style.opacity = "0";
    }
    setTimeout(() => {
      ssb.setStyles(el, { display: "none" });
      cracks.forEach((c) => c.remove());
    }, 1100);
  }

  ssb.register({
    name: "SmashElement",
    label: "Smash Mode Activated!",
    cursor: `url(${chrome.runtime.getURL("images/hammer.png")}) 0 0, auto`,
    cursorDown: `url(${chrome.runtime.getURL("images/hammerSideways.png")}) 0 0, auto`,

    hit(el, e) {
      // Bold/italic/etc. wrappers are too fiddly to hit, so we smash the parent instead.
      if (["B", "I", "STRONG", "EM", "CODE"].includes(el.nodeName) && el.parentElement) {
        el = el.parentElement;
      }
      const s = state.get(el) || { hits: 0, cracks: [] };
      state.set(el, s);

      const small = el.offsetWidth < SMALL_PX || el.offsetHeight < SMALL_PX;
      if (!small) s.cracks.push(addCrack(e));
      s.hits++;

      if (small || s.hits >= HITS_TO_BREAK) fall(el, s.cracks);
    },
  });
})();
