(async () => {
  const s = document.getElementById("s");
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    stream.getTracks().forEach((t) => t.stop());
    await chrome.storage.local.set({ camGranted: true });
    await chrome.runtime.sendMessage({ type: "start" });
    s.textContent = "Done! Gesture detection is running. You can close this tab.";
    setTimeout(() => window.close(), 1500);
  } catch (e) {
    s.textContent = "Camera access was denied. Allow it in the address bar and reload this page.";
  }
})();
