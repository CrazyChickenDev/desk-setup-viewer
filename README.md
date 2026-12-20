# Desk Setup Viewer

A small 3D desk setup viewer built with Three.js and TypeScript. Change the desk size, finish and monitor layout, and switch between day and night lighting.

| Day | Night |
| --- | --- |
| ![Day mode](docs/day.png) | ![Night mode](docs/night.png) |

## Features

- **Parametric desk:** width from 100 to 200 cm and height from 65 to 120 cm (sitting to standing). The frame, monitors and accessories follow the desk.
- **Monitor layouts:** single, dual, or stacked (one above two) on a pole arm.
- **Finishes:** oak, walnut, white and black desktops.
- **Day and night lighting:** night mode turns off the sun and switches on the desk lamp and screen glow.
- **Orbit camera:** drag to orbit, scroll to zoom.

All furniture is built in code from Three.js primitives, so there are no model files to load.

## Run it

```bash
npm install
npm run dev
```

Then open the local address Vite prints. To make a production build:

```bash
npm run build
```

## How it works

| File | What it does |
| --- | --- |
| `src/main.ts` | Sets up the renderer, camera and controls, and wires the UI to the scene. |
| `src/furniture.ts` | Builds the desk, monitors, accessories and chair from a `DeskConfig`. |
| `src/lighting.ts` | Holds the day and night presets and applies them to lights and glowing materials. |

When a setting changes, the desk group is disposed and rebuilt from the config. The scene is small, so a full rebuild is simpler than patching meshes in place.

## Stack

Three.js, TypeScript and Vite.

## License

MIT
