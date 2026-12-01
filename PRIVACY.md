# Privacy Policy for Poof: Vanish on Video Calls

_Last updated: December 1, 2026_

Poof is an open-source browser extension that lets you hide yourself in Microsoft Teams (web) video calls with a hand gesture, by replacing your video with a saved photo of your room.

**Short version: everything happens on your computer. The extension collects no personal data and sends nothing to any server.**

## What the extension accesses

- **Your camera.** The extension uses your webcam for two things, both processed locally in your browser:
  1. Detecting your hand gesture (using Google MediaPipe Hands, bundled inside the extension).
  2. Producing the video that Teams sends to other participants (your live video, or the saved empty-room photo with a smoke effect).
- **Your microphone audio.** The extension passes your microphone audio through to Teams unchanged. It does not record, analyse or store it.
- **Teams pages.** The extension runs on `teams.microsoft.com`, `teams.live.com` and `teams.cloud.microsoft` so it can modify the video stream inside the Teams page. It does not read your messages, files, contacts or meeting content.

## What the extension stores

- **Empty-room photo:** kept only in your browser tab's memory. It is never written to disk or uploaded, and it is discarded when you close or reload the Teams tab.
- **Settings:** two simple flags in your browser's extension storage (`chrome.storage.local`): whether gesture detection is switched on, and whether camera permission has been granted. No personal data is stored.

## What the extension does NOT do

- It does not collect, record, save or transmit video, audio, images or personal information.
- It does not use analytics, advertising, tracking or cookies.
- It does not contact any server or download any code. All code, including MediaPipe and its model files, is packaged in the extension.
- It does not sell or share data, because it has no data to share.

## Microsoft Teams

The video that the extension outputs is delivered to Microsoft Teams, like any other camera feed. What Teams does with that video is governed by Microsoft's privacy policy, not this one.

## Permissions explained

- `offscreen`: runs the camera gesture detection in a background page.
- `storage`: remembers the two settings described above.
- Access to the Teams domains: needed to replace the video stream in the Teams page.

## Open source

The full source code is available at https://github.com/shevangi/poof-for-teams so you can verify everything stated here.

## Changes to this policy

If this policy changes, the updated version will be posted in this repository with a new "last updated" date.

## Contact

Questions or concerns: please open an issue at https://github.com/shevangi/poof-for-teams/issues.
