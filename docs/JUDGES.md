# For judges: test SafeSnap in 3 minutes

**Live app (no login, free to use):** https://safesnap-e5abf.web.app
**Source:** https://github.com/jinnat55/safesnap (MIT)

## Quick test
1. Open the link in desktop Chrome.
2. Press **Try a sample photo**, choose who will see the photo, press **Scan**.
3. **Without Gemini Nano** (most browsers): the app says the on-device model is not available and offers a per-photo **cloud check**. Consent once, and the cloud model answers. The result shows an engine badge ("Cloud").
4. **With Gemini Nano** (desktop Chrome with the model available; check at `/device-check.html`): the scan runs on device and the badge says "On-device". Nothing is uploaded.
5. Optional: use **Choose photo**, paste (Ctrl+V) or drag an image in. Use only photos you are happy to test with.

**Not sure whether your computer supports Gemini Nano?** Open https://safesnap-e5abf.web.app/device-check.html and press *Check this computer*. It explains the result in plain language. Chrome needs about 22 GB free disk space and either a GPU with more than 4 GB of video memory or a CPU with 16 GB RAM and 4 cores. Chrome may still refuse weaker machines.

If an on-device scan stalls, **Cancel check** stops it and nothing is sent anywhere; a scan with no progress for 5 minutes stops by itself.

The home page also has a **Valley / Sea** background switch. It is decorative and does not affect the app.

## Where Firebase AI Logic is used
| What | File |
| --- | --- |
| Firebase init, App Check, hybrid model setup | `src/firebase/client.ts` |
| On-device scan (ONLY_ON_DEVICE), consented cloud scan | `src/scanner/firebaseScanner.ts` |
| On-device and cloud photo description | `src/describe/describe.ts` |
| Remote Config for the cloud model name | `src/firebase/remote.ts`, `src/firebase/models.ts` |
| Measured accuracy harness | `src/eval/`, `eval.html` |

## Built during the submission period
SafeSnap was created from scratch on 26 to 29 November 2026. No code from earlier projects was reused. It was built with the help of an AI coding assistant (Claude), which the rules allow; the author directed the design and decisions.

## Honest limits
A small model can miss items, especially small ones. SafeSnap never reads text aloud, never says a photo is "safe", and shows measured results on the home page instead of claims. See the README table: Gemini Nano is a coarse private first pass (83% of items found, over-flags clean photos), the cloud model is more precise (100%, 97% in the right cell) but needs consent.
