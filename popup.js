// The manifest is the single source of truth for which content scripts exist.
const CONTENT_FILES = chrome.runtime.getManifest().content_scripts[0].js;

async function activate(type) {
  const error = document.getElementById("error");
  error.hidden = true;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    try {
      await chrome.tabs.sendMessage(tab.id, { type });
    } catch {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: CONTENT_FILES });
      await chrome.tabs.sendMessage(tab.id, { type });
    }
    window.close();
  } catch {
    error.hidden = false; // e.g. chrome:// pages or the Web Store
  }
}

for (const button of document.querySelectorAll("button[id]")) {
  button.addEventListener("click", () => activate(button.id));
}
