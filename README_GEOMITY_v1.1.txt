GEOMITY v1.1 — CROW DEVELOPERS
================================

RELEASE CANDIDATE: FINAL BUG TESTING

UPDATES IN THIS BUILD
- Main menu and gameplay version labels updated to v1.1.
- Confirmed separate gameplay HTML and gameplay stylesheet are included.
- Added persistent look sensitivity setting (50%–150%).
- Sensitivity applies to Windows mouse look and Android drag-to-look.
- Brightness and atmospheric-effects settings remain persistent.
- Preserved the existing five maps, progression, gameplay systems, controls, and six music files.

SETTINGS
- Brightness: 50%–120%.
- Look sensitivity: 50%–150% (100% is the original control response).
- Atmospheric effects: on/off.
- Settings are stored in browser localStorage.

HOW TO RUN
- Open frontend/index.html in a modern browser.
- For local testing, use VS Code Live Server or another local static web server.
- Keep assets, frontend, and their relative folder locations unchanged.

BUG-TESTING STATUS
- JavaScript syntax checks: passed.
- Internal HTML/JavaScript element-reference check: passed (no missing required IDs).
- ZIP integrity and relative asset-path checks: pending final packaging.
- Windows and Android real-device playtesting: required; not claimed as completed.

KNOWN SCOPE
- Existing build contains five maps.
- New maps, new jumpscare events, and a redesigned ghost are not marked complete by this build.
- This is a release candidate for testing, not a claim of verified device compatibility.
