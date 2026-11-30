// Relays commands from the extension to main.js (page context).
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "cmd") window.postMessage({ src: "poof-ext", cmd: msg.cmd }, "*");
});
