# Testing

| Layer | Tool | What it covers |
|---|---|---|
| Unit (22) | Vitest | Result validation, report wording, metrics, model-name guard |
| End to end (25) | Playwright + axe-core | Real browser flows on the labelled mock scanner |

Run: `npm test` and `npm run test:e2e` (builds a preview with `VITE_DESIGN_PREVIEW=true`, so no Nano or network is needed).

E2E checks: page loads with no console errors and no external requests; scan result shows the engine badge; cloud consent cancel/accept; no silent cloud fallback when Nano is missing; an old result never appears for a newly chosen photo; wrong file type, empty and corrupt files; double-click; WCAG 2 A/AA axe scan (home and result); keyboard-only flow; reduced motion; no-WebGL fallback; 6 scan/retake cycles; 20 scenery switches; no horizontal scroll at 375 px; a stuck on-device scan can be cancelled and is stopped by a 5-minute no-progress timeout.

## Not covered (honest limits)
- Real Gemini Nano and the real cloud path need Chrome 139+ with the model downloaded and a deployed Firebase project; they are measured with `/eval.html`, not CI.
- Screen reader behaviour is designed (ARIA live announcements) and axe-checked, but not tested with NVDA/VoiceOver in CI.
