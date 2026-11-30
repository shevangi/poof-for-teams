const REQUIRE_RELEASE = true;  // true: fire when you flick OPEN (like a real snap)
                               // false: fire when you hold the pose for HOLD_MS
const HOLD_MS = 500;           // used when REQUIRE_RELEASE = false
const MIN_POSE_FRAMES = 3;     // pose must be seen this many frames before a release counts
const COOLDOWN_MS = 3500;
const PINCH = 0.30;            // thumb-to-middle distance / hand size (lower = stricter)
const video = document.getElementById("v");

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Pre-snap pose: thumb touching middle finger, ring + pinky curled, index not pinched.
function isSnapPose(lm) {
  const hand = dist(lm[0], lm[9]);                         // wrist -> middle knuckle
  const thumbMiddle = dist(lm[4], lm[12]) / hand;
  const thumbIndex = dist(lm[4], lm[8]) / hand;
  const ringCurled = dist(lm[16], lm[0]) < dist(lm[14], lm[0]);
  const pinkyCurled = dist(lm[20], lm[0]) < dist(lm[18], lm[0]);
  return thumbMiddle < PINCH && thumbIndex > thumbMiddle * 1.8 && ringCurled && pinkyCurled;
}

let poseFrames = 0, poseStart = null, lastFire = 0;

function fire() {
  const now = Date.now();
  if (now - lastFire < COOLDOWN_MS) return;
  lastFire = now;
  chrome.runtime.sendMessage({ type: "gesture" });
}

function onResults(r) {
  const lm = r.multiHandLandmarks && r.multiHandLandmarks[0];
  if (!lm) { poseFrames = 0; poseStart = null; return; }   // hand lost: reset, don't fire

  if (isSnapPose(lm)) {
    poseFrames++;
    if (poseStart === null) poseStart = Date.now();
    if (!REQUIRE_RELEASE && Date.now() - poseStart >= HOLD_MS) { poseFrames = 0; poseStart = null; fire(); }
  } else {
    if (REQUIRE_RELEASE && poseFrames >= MIN_POSE_FRAMES) fire();   // pose -> open = "snap"
    poseFrames = 0; poseStart = null;
  }
}

async function main() {
  const hands = new Hands({ locateFile: (f) => `vendor/${f}` });
  hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.6, minTrackingConfidence: 0.5 });
  hands.onResults(onResults);
  video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
  await video.play();
  setInterval(async () => { if (video.readyState >= 2) await hands.send({ image: video }); }, 70);
}
main().catch((e) => console.error("Poof error:", e));
