// Entry point: listens for popup messages. Guarded so injecting twice is harmless.
if (!globalThis.ssbListening) {
  globalThis.ssbListening = true;
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    const { ssb } = globalThis;
    if (request.type === "ZapEverything") {
      ssb.vanishEverything();
    } else if (request.type === "ZapElement" || request.type === "SmashElement") {
      ssb.toggle(request.type);
    }
    sendResponse({ ok: true });
  });
}
