# PythonGlassGardenTerminal

**Web version:** https://glassgarden-three.sudarshantechlabs.com

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![Python 3](https://img.shields.io/badge/python-3-blue) ![Terminal](https://img.shields.io/badge/platform-terminal-lightgrey)

> Sunlit leaves behind cast wired garden glass, drawn with 24-bit colour upper-half blocks in your terminal.

PythonGlassGardenTerminal is the terminal twin of ThreeJSGlassGarden. It is one Python file with no dependencies, for anyone who wants to see the page's moving glass garden in a terminal.

## Overview

`glassgarden.py` ports the page's seeded garden layout, all 900 leaf transforms in `sway()`, pointer light easing, idle light drift, camera offset and per-frame time update. It uses the page's mode settings and glass controls. The terminal renderer approximates the shader and garden photo with the page's baked HDR, projected leaves, wire grid and three glass surface patterns.

Each terminal cell is an upper half block `▀` with separate top and bottom colours. The picture follows terminal size and rebuilds on resize.

## Features

- The page's 900 seeded leaves sway with the same per-frame sine and cosine formulas.
- Pebbled, reeded and frosted modes use the page's scale, refraction, blur and bump settings.
- Mouse clicks and motion aim the light; the light drifts after four seconds without pointer input.
- Mesh display toggles independently.
- Pause, quit, resize support and half-width fallback when rendering slows.
- Snapshot output uses a plain-text ramp and has no ANSI escape codes.

## Usage

```sh
python3 glassgarden.py
```

The picture fills the terminal. Quit with `Q`, `Esc` or `Ctrl-C`; the terminal is restored on exit.

## Keys

- Mouse click or motion: aim the light
- `1`, `2`, `3`: Pebbled, Reeded, Frosted
- `M`: toggle square wire mesh
- `Space`: pause or resume
- `Q` or `Esc`: quit

## Options

- `--mode 0|1|2`: choose glass mode (default 0)
- `--no-mesh`: hide the wire mesh
- `--reduced-motion`: hold the page's animation clock still
- `--seed N`: repeatable garden placement (default 20261220)
- `--at T`: render one plain-text frame at time T
- `--selftest`, `--selftest-control`: run port checks and deliberate failure
- `--dump [N]`: JSON lines of every frame and all leaf transforms for the twin check
- Hidden: `--bench N`: measure N frames at 120x40

Set `COLUMNS` and `LINES` to choose snapshot size. Minimum size is 40 × 16.

## Requirements

- Python 3, standard library only.
- A truecolour terminal. Keyboard and mouse controls need POSIX `termios` and `tty`.
- Node 18 or newer for `checks/js-twin.mjs`.

## How It Works

- **Scene logic.** The `PAGE` section ports seeded placement, `sway()`, mode changes, pointer aiming and the animation-loop calculations. The twin check evaluates `sway()` cut from the page and compares all seven transform values for all 900 leaves over 600 frames.
- **Garden.** The page's JPEG cannot be decoded with Python's standard library. The page HDR is decoded once and baked as a compact 128 × 64 RGBE environment. Projected leaf shapes and that environment form the background.
- **Glass.** Python does not run the page's WebGL fragment shader. The terminal uses its scale, refraction, blur and bump values to draw pebbled, reeded or frosted relief, a light highlight and the square mesh.
- **Rendering.** Each pixel is tone mapped and converted to sRGB, then paired into a `▀` cell with independent foreground and background colours.
- **Speed.** `python3 -B glassgarden.py --bench 90` measured 47.4 fps at 120 × 40. Live rendering is capped at 30 fps.

## Checks

```sh
python3 -B glassgarden.py --selftest
python3 -B glassgarden.py --selftest-control
node checks/js-twin.mjs
node checks/js-twin.mjs --control
COLUMNS=120 LINES=40 python3 -B glassgarden.py --at 3
COLUMNS=30 LINES=10 python3 -B glassgarden.py --at 1
COLUMNS=120 LINES=40 python3 -B glassgarden.py --bench 90
```

## Tech Stack

- **Language**: Python 3, standard library only
- **Rendering**: 24-bit ANSI colour and upper-half blocks
- **Input**: `termios`, `tty`, SGR mouse reports and escape-sequence buffering
- **Maths**: seeded mulberry32, leaf projection, glass pattern shading and ACES tone mapping
- **Build**: none

## License

MIT © 2026 Sudarshan Kishor Chaudhari (SudarshanTechLabs) — see [LICENSE](LICENSE).

---

## About

I'm Sudarshan Kishor Chaudhari, a Senior Quality Engineer, Test Automation specialist, and AI systems builder based in Bangkok, Thailand.

I have 13+ years of experience in software quality engineering, working across SaaS, fintech, gaming, web, mobile, cloud, and digital signage platforms. My background combines hands-on test automation with QA leadership, test strategy, CI/CD, release quality, production investigation, and cross-platform validation.

Alongside my professional QA career, I run [SudarshanTechLabs](https://sudarshantechlabs.com/), my independent engineering and product lab where I design, build, test, and ship software across Android, web, AI, cybersecurity, developer tooling, and cross-platform applications.

### What I work on

- ⚙️ **Quality Engineering & Test Automation** — Playwright, Selenium, Cypress, Appium, API testing, automation frameworks, end-to-end testing, CI/CD, release gates, GitHub Actions, risk-based testing, and production validation
- 🤖 **AI Systems & Automation** — AI agents, multi-agent orchestration, MCP servers, AI-assisted QA, prompt tooling, developer workflows, automation systems, and Claude Code plugins
- 📱 **Mobile & Cross-Platform Applications** — Android applications built with Kotlin and Jetpack Compose, Google Play releases, automated build and publishing pipelines, and cross-platform development spanning iOS, web, Windows, and macOS
- 🌐 **Web Applications & Platforms** — Full-stack applications using Next.js, TypeScript, Firebase, Cloudflare, REST APIs, and modern web infrastructure
- 🛠️ **Developer Tooling & CLI Engineering** — Rust, Python, TypeScript, CLI utilities, multi-repository tooling, build automation, release tooling, and engineering productivity systems
- 🛡️ **Cybersecurity & Observability** — Threat detection, log analysis, security auditing, vulnerability assessment, monitoring, and security-focused developer tools
- 📺 **Digital Signage & Device Platforms** — Content validation, playback testing, device compatibility, production investigation, monitoring, and QA across diverse hardware and operating-system environments

My work sits at the intersection of quality engineering, automation, AI, and software development. I approach products with a QA mindset from the beginning: understanding failure modes, designing for testability, automating repetitive work, and building release confidence into the engineering process.

Through SudarshanTechLabs, I also build products and tools from idea to production, covering architecture, development, testing, CI/CD, automation, monitoring, and ongoing maintenance.

🌐 [sudarshantechlabs.com](https://sudarshantechlabs.com/) · 💼 [LinkedIn](https://linkedin.com/in/sudarshan-chaudhari) · 🐙 [GitHub](https://github.com/SUDARSHANCHAUDHARI) · ✉️ [sunny.sudarshan@gmail.com](mailto:sunny.sudarshan@gmail.com)

---

## About

I'm Sudarshan Kishor Chaudhari, a Senior Quality Engineer, Test Automation specialist, and AI systems builder based in Bangkok, Thailand.

I have 13+ years of experience in software quality engineering, working across SaaS, fintech, gaming, web, mobile, cloud, and digital signage platforms. My background combines hands-on test automation with QA leadership, test strategy, CI/CD, release quality, production investigation, and cross-platform validation.

Alongside my professional QA career, I run [SudarshanTechLabs](https://sudarshantechlabs.com/), my independent engineering and product lab where I design, build, test, and ship software across Android, web, AI, cybersecurity, developer tooling, and cross-platform applications.

### What I work on

- ⚙️ **Quality Engineering & Test Automation** — Playwright, Selenium, Cypress, Appium, API testing, automation frameworks, end-to-end testing, CI/CD, release gates, GitHub Actions, risk-based testing, and production validation
- 🤖 **AI Systems & Automation** — AI agents, multi-agent orchestration, MCP servers, AI-assisted QA, prompt tooling, developer workflows, automation systems, and Claude Code plugins
- 📱 **Mobile & Cross-Platform Applications** — Android applications built with Kotlin and Jetpack Compose, Google Play releases, automated build and publishing pipelines, and cross-platform development spanning iOS, web, Windows, and macOS
- 🌐 **Web Applications & Platforms** — Full-stack applications using Next.js, TypeScript, Firebase, Cloudflare, REST APIs, and modern web infrastructure
- 🛠️ **Developer Tooling & CLI Engineering** — Rust, Python, TypeScript, CLI utilities, multi-repository tooling, build automation, release tooling, and engineering productivity systems
- 🛡️ **Cybersecurity & Observability** — Threat detection, log analysis, security auditing, vulnerability assessment, monitoring, and security-focused developer tools
- 📺 **Digital Signage & Device Platforms** — Content validation, playback testing, device compatibility, production investigation, monitoring, and QA across diverse hardware and operating-system environments

My work sits at the intersection of quality engineering, automation, AI, and software development. I approach products with a QA mindset from the beginning: understanding failure modes, designing for testability, automating repetitive work, and building release confidence into the engineering process.

Through SudarshanTechLabs, I also build products and tools from idea to production, covering architecture, development, testing, CI/CD, automation, monitoring, and ongoing maintenance.

🌐 [sudarshantechlabs.com](https://sudarshantechlabs.com/) · 💼 [LinkedIn](https://linkedin.com/in/sudarshan-chaudhari) · 🐙 [GitHub](https://github.com/SUDARSHANCHAUDHARI) · ✉️ [sunny.sudarshan@gmail.com](mailto:sunny.sudarshan@gmail.com)
