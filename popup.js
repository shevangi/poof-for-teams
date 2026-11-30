const btn = document.getElementById("btn"), st = document.getElementById("st"), cap = document.getElementById("cap");
function render(running) {
  btn.textContent = running ? "Stop gesture detection" : "Start gesture detection";
  btn.className = running ? "on" : "";
  st.textContent = running ? "Listening for your palm gesture…" : "Gesture detection is off.";
}
chrome.storage.local.get("running").then(({ running }) => render(!!running));
btn.onclick = async () => {
  const { running } = await chrome.storage.local.get("running");
  await chrome.runtime.sendMessage({ type: running ? "stop" : "start" });
  render(!!(await chrome.storage.local.get("running")).running);
};
cap.onclick = async () => { await chrome.runtime.sendMessage({ type: "capture" }); window.close(); };
