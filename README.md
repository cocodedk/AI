# AI

A project for understanding and explaining AI.

## Website

- [English](https://ai.cocode.dk/)
- [Dansk (Danish)](https://ai.cocode.dk/da/)
- [فارسی (Persian)](https://ai.cocode.dk/fa/)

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

### For agents

The page declares WebMCP tools (`describe`, `get_state`, `play`, `pause`, `seek_scene`, `set_speed`, `set_difficulty`, `set_labels`); `/llms.txt` lists them.

### Export a video

```sh
npx playwright install chromium   # once: the browser that renders the frames
npm run build
npm run export            # 1920×1080, 30 fps
npm run export -- --4k --fps 60
npm run export -- --og     # the 1200×630 social card, public/og.png
```

Each frame is rendered by `renderAt(seconds)` on `/?record`, saved to `frames/`, and encoded with ffmpeg (must be installed).

### Check

```sh
npm test
npm run coverage
```
