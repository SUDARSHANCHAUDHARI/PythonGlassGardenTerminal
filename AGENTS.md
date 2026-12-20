# PythonGlassGardenTerminal Repository Instructions

## Scope

`glassgarden.py` is a single Python 3 standard-library script that renders the Glass Garden scene with terminal half blocks. `checks/js-twin.mjs` compares frame transforms with the Three.js page. Do not add third-party packages, a framework, a backend or analytics.

## Behavior contracts

- The `PAGE` section in `glassgarden.py` ports the page's random garden setup, leaf sway, mode selection, pointer aiming and animation-loop state updates. Keep its constants, random draw order and floating-point operation order aligned with `../../ThreeJS/ThreeJSGlassGarden/index.html`.
- Seeded mode uses mulberry32. The twin check runs the page's own `sway()` function against the port for every leaf and every checked frame.
- The page has 900 leaves, a 50 degree camera, a 6 mm cast glass pane and three mode parameter sets. Preserve those source values.
- The renderer approximates the WebGL shader with the page's HDR environment and glass parameters. It must draw a real 24-bit upper-half-block image, not text-only art.
- `--at T` prints two status lines and a plain-text picture sized by `COLUMNS` and `LINES`, with no escape codes. The minimum size is 40 × 16.
- Live terminal setup happens after scene construction. Every exit restores input mode, mouse reporting, cursor and alternate screen. SIGTSTP only sets a flag; suspension happens between frames.
- Resize rebuilds view tables. Live frame rate is capped at 30 fps. Below 12 fps, use half width; return to full width above 22 fps.
- Keep this repo to the six requested files plus the owner's `LICENSE`. Do not add caches or generated files.

## Verification

Run all commands after the final edit:

```sh
python3 -B glassgarden.py --selftest
python3 -B glassgarden.py --selftest-control
node checks/js-twin.mjs
node checks/js-twin.mjs --control
COLUMNS=120 LINES=40 python3 -B glassgarden.py --at 3
COLUMNS=30 LINES=10 python3 -B glassgarden.py --at 1
COLUMNS=120 LINES=40 python3 -B glassgarden.py --bench 90
```

Also run the documented PTY input sequence: mouse click, mapped keys, pause twice, special keys, split F5, resize down and back, then quit. Confirm exit 0 and terminal restoration.

## Repository safety

- Use `SUDARSHANCHAUDHARI <sunny.sudarshan@gmail.com>` for Git operations.
- Stage files explicitly; do not use `git add .`.
- Never commit `.env*`, credentials, private keys, host-local state, or generated caches.
- Visibility is not decided yet. Treat everything committed here as if it will be world-readable.
- Do not add GitHub Actions workflows.
