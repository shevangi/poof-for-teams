
# 💨 Poof: Vanish on Video Calls
"(GitHub repo: poof-for-teams)"

Vanish from your Microsoft Teams (web) video with a snap of your fingers, in a puff of smoke.

Your camera stays on, but other people see a saved photo of your empty room. Snap again and you're back.

## How it works
- `main.js` wraps `getUserMedia` in the Teams page and sends Teams a canvas stream instead of the raw webcam.
- You take an "empty-room photo" (step out of frame for 5 seconds). It is kept in memory only.
- An offscreen page runs MediaPipe Hands locally to recognise a finger-snap pose (thumb meeting middle finger, ring and pinky curled) followed by the flick open.
- The gesture cross-fades you into the empty-room photo with a smoke effect. The same gesture brings you back.

Everything runs locally. No video, audio or images are sent anywhere.

## Install (developer mode)
1. Clone this repo.
2. Open `chrome://extensions` (or `edge://extensions`), enable **Developer mode**, click **Load unpacked** and pick this folder.
3. Click the extension icon, press **Start gesture detection** and allow camera access.
4. Open Teams in the browser and join a meeting with your camera ON (reload the Teams tab once after installing).
5. Click **Take empty-room photo**, step out of frame for 5 seconds, then step back in.
6. Make a snap gesture facing the camera, about 30–60 cm away.

## Limitations
- Works with Teams in the browser only (not the desktop app).
- Early version: gesture detection may need tuning for your lighting and camera.
- The fade is a whole-frame cross-fade, so keep the camera still and the lighting steady after taking the photo.
- Teams may change its page and break things. Please open an issue if it does.

## Tweaking
- Gesture sensitivity and timing: `PINCH`, `REQUIRE_RELEASE`, `HOLD_MS`, `COOLDOWN_MS` in `offscreen.js`.
- Smoke look: `spawnSmoke` and `draw` in `main.js`.

## Responsible use
Please don't use this to mislead people where honesty matters (exams, interviews, formal proceedings).

## License
Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE). Includes Google MediaPipe Hands (Apache-2.0).

Not affiliated with or endorsed by Microsoft or Google. Microsoft Teams is a trademark of Microsoft Corporation.
