# SafeSnap: submission text and demo script

## Devpost: tagline
Check a photo before you share it. A private checkpoint for blind and low-vision people, with the check running on your own device first.

## Devpost: project description

### Inspiration
People who cannot see a photo cannot tell what it shows before they send it: a bank card on the desk, a letter, an open screen, a face. Research on assistive photo services found that more than 10% of the images blind users submitted contained private content. Cloud tools that describe photos send the whole image away before the person can decide anything.

### What it does
SafeSnap is a privacy checkpoint that runs before you share a photo.
- It looks for six kinds of possibly private items: faces, card-like objects, documents, screens, address-like text, and other items that may be private.
- For each item it reports only a category, a position on a fixed 3x3 grid, a size and a confidence. It never reads or repeats any text.
- It never says a photo is "safe". The best it says is "I didn't find anything private, but I can't be certain."
- You then choose: keep it private (a short description made on the device), send it to the cloud for a detailed description (you confirm for that photo), or retake or crop.
- Every result shows which engine ran: on-device or cloud.
- SafeSnap stores nothing. The photo is processed in the browser tab.

### How we built it
Firebase AI Logic hybrid inference, with the SDK called directly in the code path:
- `ONLY_ON_DEVICE` for the check (Gemini Nano in Chrome) and `ONLY_IN_CLOUD` for the consented detailed description. We chose these on purpose instead of `PREFER_ON_DEVICE`: a privacy tool must not move a photo to the cloud on its own. If Nano is unavailable the app says so and asks first.
- One shared structured-output schema for both engines, strict validation of every model answer, and `inferenceSource` to show the real engine in the interface.
- App Check with reCAPTCHA Enterprise, Remote Config for the cloud model name, Firebase Hosting, and an API key restricted to the app's domains.
- Vite, TypeScript, Three.js scenery (lazy-loaded and decorative only), Vitest (22 unit tests) and Playwright with axe-core (25 end-to-end tests).
- Screen-reader-first design: every state change is announced in a live region, full keyboard use, visible focus, reduced-motion support.

### Challenges
- Gemini Nano runs only on capable desktop hardware. Chrome decides by a device performance class, and a weaker laptop is refused. We built a `/device-check.html` page that tells a person plainly whether their computer qualifies, and the app shows a clear message instead of failing or sending the photo to the cloud.
- Making honesty testable: a small evaluation harness (`/eval.html`) runs 40 synthetic scenes with known ground truth and reports detection, misses, false alarms and timing.
- Robustness: stale results when a new photo is chosen mid-scan, stalled scans (Cancel button and a 2-minute no-progress timeout), corrupt files, and double clicks are all covered by tests.

### Accomplishments
- A hybrid design where the privacy decision belongs to the user at every step.
- The cloud path verified end to end on the live site, with App Check.
- The evaluation reports what the model gets wrong as well as what it gets right: [FILL IN THE MEASURED NUMBERS FROM results.json].

### What we learned
Hybrid AI is not only about speed or cost. Where the model runs is a privacy decision, so the interface must show it and the user must control it.

### What's next
Real-photo evaluation with fake private data, more languages as Gemini Nano adds them, and phone support when on-device models allow it.

### Honest limits
- The on-device path needs a Chrome-supported computer. We tested its behaviour (missing model, stalled scan, cancel, no silent cloud fallback), but we did not complete a successful Gemini Nano run on the hardware available to us while building, so we report no on-device accuracy numbers. [REPLACE THIS LINE if a Nano run succeeds.]
- A small model can miss items, especially small ones, and cloud models can flag things that are not there. Results are an aid, not a guarantee.

### Built during the submission period
SafeSnap was created from scratch on 26 to 29 November 2026. No code from earlier projects was reused.

### AI assistance disclosure
Built with the help of an AI coding assistant (Claude). The author directed the idea, design and decisions and tested the live app.

### Links
- Live app: https://safesnap-e5abf.web.app
- Code (MIT): https://github.com/jinnat55/safesnap
- Judges' 3-minute guide: docs/JUDGES.md in the repo
- Device check: https://safesnap-e5abf.web.app/device-check.html

---

## Demo video script (target 2:40, with voiceover; record the voice yourself in English or add subtitles)

Rule: the voiceover must be continuous. Read it aloud once with a timer first.

**0:00 to 0:15, the problem (screen: a desk photo with a card and letter)**
"If you cannot see a photo, you cannot know what it shows. A bank card, a letter, a screen, a face. Most tools describe the photo by sending it to the cloud first. You never get to decide."

**0:15 to 0:35, the idea (screen: SafeSnap home)**
"SafeSnap is a checkpoint before you share. The check runs on your own device first. It tells you what kind of private things it found, and where, but never reads the text and never says a photo is safe."

**0:35 to 1:10, the scan (screen: choose sample photo, press Check, result with grid and engine badge)**
"I choose a photo and press Check. SafeSnap lists each finding: the category, a spot on a three by three grid, the size, and how sure it is. The badge here shows which engine ran. A screen reader announces all of this as it happens, so no animation carries meaning alone."

**1:10 to 1:45, user in control (screen: Keep it private / Send to the cloud / Retake)**
"Now I decide. Keep it private gives a short description made on this device. Retake or crop clears the photo. Or I can send it to the cloud for a detailed description. Only then does SafeSnap ask: this photo, once. If I say cancel, nothing leaves the device."

**1:45 to 2:10, hybrid honesty (screen: a computer without Nano showing the not-available message, then device-check page)**
"Gemini Nano needs a capable computer. When it is missing, SafeSnap says so plainly. It never switches to the cloud silently. This page tells you whether your computer qualifies."

**2:10 to 2:35, measured, not claimed (screen: eval page summary)**
"We built SafeSnap with Firebase AI Logic hybrid inference. Only on device for the check, only in cloud for the detailed description. And we measured it: forty test scenes with known answers. [SAY THE REAL NUMBERS FROM results.json, INCLUDING THE FALSE ALARMS.] We show the misses and the false alarms too."

**2:35 to 2:45, close (screen: logo and URL)**
"SafeSnap. Check before you share. safesnap-e5abf.web.app."

### If you record on a Nano-capable computer
Replace the 1:45 to 2:10 part with a real on-device scan: show the badge "Checked on this device", then the airplane-mode or network-tab proof that nothing was uploaded. Then update the Honest limits line above.

### Recording checklist
- Chrome, 1080p, notifications off, clean browser profile, zoom 125% so text is readable.
- Use only the built-in sample photos and the eval page. No real private photos.
- Public YouTube link, tested in a private window. Voiceover audible, no silent video.
