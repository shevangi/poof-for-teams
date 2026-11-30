const HOLD_MS = 1000, COOLDOWN_MS = 3500;
const video = document.getElementById("v");
let holdStart = null, lastFire = 0;

// Open palm: four fingers extended, thumb out, hand upright.
function isOpenPalm(lm) {
  const fingersUp = [[8, 6], [12, 10], [16, 14], [20, 18]].every(([t, p]) => lm[t].y < lm[p].y);
  const thumbOut = Math.abs(lm[4].x - lm[17].x) > Math.abs(lm[3].x - lm[17].x);
  const upright = lm[0].y > lm[9].y;
  return fingersUp && thumbOut && upright;
}
function onResults(r) {
  const now = Date.now();
  const lm = r.multiHandLandmarks && r.multiHandLandmarks[0];
  if (lm && isOpenPalm(lm)) {
    if (holdStart === null) holdStart = now;
    if (now - holdStart >= HOLD_MS && now - lastFire >= COOLDOWN_MS) {
      lastFire = now; holdStart = null;
      chrome.runtime.sendMessage({ type: "gesture" });
    }
  } else holdStart = null;
}
async function main() {
  const hands = new Hands({ locateFile: (f) => `vendor/${f}` });
  hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.7, minTrackingConfidence: 0.6 });
  hands.onResults(onResults);
  video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
  await video.play();
  setInterval(async () => { if (video.readyState >= 2) await hands.send({ image: video }); }, 120);
}
main().catch((e) => console.error("Poof error:", e));
