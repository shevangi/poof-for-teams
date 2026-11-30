const TEAMS_URLS = ["https://teams.microsoft.com/*", "https://teams.live.com/*", "https://teams.cloud.microsoft/*"];

async function hasOffscreen() {
  const ctx = await chrome.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"] });
  return ctx.length > 0;
}
async function start() {
  if (!(await hasOffscreen())) {
    await chrome.offscreen.createDocument({
      url: "offscreen.html", reasons: ["USER_MEDIA"],
      justification: "Webcam hand-gesture detection, processed locally"
    });
  }
  await chrome.storage.local.set({ running: true });
}
async function stop() {
  if (await hasOffscreen()) await chrome.offscreen.closeDocument();
  await chrome.storage.local.set({ running: false });
}
async function sendToTeams(cmd) {
  const tabs = await chrome.tabs.query({ url: TEAMS_URLS });
  for (const t of tabs) chrome.tabs.sendMessage(t.id, { type: "cmd", cmd }).catch(() => {});
}

chrome.runtime.onMessage.addListener((msg, _s, sendResponse) => {
  (async () => {
    if (msg.type === "start") {
      const { camGranted } = await chrome.storage.local.get("camGranted");
      if (!camGranted) {
        chrome.tabs.create({ url: chrome.runtime.getURL("permission.html") });
        return sendResponse({ ok: true, needsPermission: true });
      }
      await start();
    } else if (msg.type === "stop") {
      await stop();
    } else if (msg.type === "gesture") {
      await sendToTeams("toggle");
    } else if (msg.type === "capture") {
      await sendToTeams("capture");
    }
    sendResponse({ ok: true });
  })();
  return true;
});
