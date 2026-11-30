# Poof for Teams

A Chrome/Edge extension that makes you vanish from your Microsoft Teams (web) video with a hand gesture, in a puff of smoke.
Your camera stays on, but others see a saved photo of your empty room.

## How it works
- `main.js` wraps `getUserMedia` in the Teams page and sends Teams a canvas stream instead of the raw webcam.
- You take an "empty-room photo" (step out of frame for 5 seconds). It is kept in memory only.
- An offscreen page runs MediaPipe Hands locally to detect an open palm held for ~1 second.
- The gesture cross-fades you into the empty-room photo with a smoke effect. Same gesture brings you back.

Everything runs locally. No video, audio or images are sent anywhere.

## Install (developer mode)
1. Clone this repo.
2. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, pick this folder.
3. Click the extension icon -> **Start gesture detection** and allow camera access.
4. Open Teams in the browser, join a meeting with your camera ON (reload the Teams tab once after installing).
5. Click **Take empty-room photo**, step out of frame for 5 seconds, step back in.
6. Hold a snap gesture up for ~1 second.

## Limitations
- Teams in the browser only (not the desktop app).
- The fade is a whole-frame cross-fade, so keep the camera still and lighting steady after taking the photo.

## Tweaking
Gesture timing: `HOLD_MS` / `COOLDOWN_MS` in `offscreen.js`. Smoke look: `spawnSmoke` / `draw` in `main.js`.

## License
MIT. MediaPipe is Apache-2.0.
