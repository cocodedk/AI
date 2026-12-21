# AI

A project for understanding and explaining AI.

## Website

Each explanation is a short looping animation, in English, Danish and Persian.

| Explanation | English | Dansk | فارسی |
|---|---|---|---|
| Chain-of-thought vs latent reasoning | [ai.cocode.dk](https://ai.cocode.dk/) | [/da/](https://ai.cocode.dk/da/) | [/fa/](https://ai.cocode.dk/fa/) |
| Dense vs mixture of experts | [/dense-vs-moe/](https://ai.cocode.dk/dense-vs-moe/) | [/da/dense-vs-moe/](https://ai.cocode.dk/da/dense-vs-moe/) | [/fa/dense-vs-moe/](https://ai.cocode.dk/fa/dense-vs-moe/) |

The ☰ button in the control bar lists the explanations; the language links keep you on the same one.

## Thinking in tokens vs thinking in vectors

A 90-second looping animation. Two identical networks solve the same maze:

- **Left, explicit reasoning (chain of thought):** after every step the hidden state is squeezed into one written token, which is read back in. The tokens pile up underneath.
- **Right, latent reasoning (Coconut style):** the last hidden state goes straight back in as the next input. No tokens are written, so several routes stay alive until the wrong ones fade.

The run is simulated and illustrative, not a measurement of a real model. The info panel (the **i** button) explains the terms and links to the research.

### Run it

```sh
npm install
npm run dev
```

Controls: play/pause (space, when no button has focus), restart, previous/next scene, speed, maze difficulty, labels, reset view, fullscreen. Drag to pan, scroll to zoom.

## Dense vs mixture of experts

A 45-second looping animation with one short caption per scene. A dense model (left) uses all of its parts for every token; a mixture-of-experts model (right) picks 8 of 256 experts. Seven scenes show the parts at work, the memory each model needs, reading speed, writing speed, why a model that writes twice as fast finishes the whole job only 1.19 times sooner (checking the answers takes most of the time), and what each model is for.

The numbers are from one test by Joshua Warren, [Dense vs MoE on Real GPU Work](https://joshuawarren.com/blog/dense-vs-moe-head-to-head-selfforge/) (2026-12-20). The words and drawings are our own; the info panel (the **i** button) gives the rest of the results and the link.

## Working on the site

### Layout

- `src/shared/`: what every explanation uses (playback clock, control bar, info panel, list of explanations, WebMCP tools, colours, stage, languages).
- `src/explanations/<name>/`: one explanation's own constants, frame logic, drawing and texts.
- `src/catalogue.ts`: the list of explanations. A new one adds a folder, a catalogue entry, its title in `src/shared/i18n/`, and three HTML pages (`<name>/`, `da/<name>/`, `fa/<name>/`) named in `vite.config.ts`.

### For agents

Every page declares WebMCP tools (`describe`, `get_state`, `play`, `pause`, `seek_scene`, `set_speed`; the first explanation adds `set_difficulty` and `set_labels`); `/llms.txt` lists them.

### Export a video

```sh
npx playwright install chromium   # once: the browser that renders the frames
npm run build
npm run export            # 1920×1080, 30 fps
npm run export -- --4k --fps 60
npm run export -- --og     # the 1200×630 social card, public/og.png
npm run export -- --page dense-vs-moe         # the second explanation's video
npm run export -- --page dense-vs-moe --og    # its social card, public/dense-vs-moe/og.png
```

Each frame is rendered by `renderAt(seconds)` on the page with `?record`, saved to `frames/`, and encoded with ffmpeg (must be installed).

### Check

```sh
npm test
npm run coverage
```
