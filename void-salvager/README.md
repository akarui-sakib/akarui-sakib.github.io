# Void Salvager: Orbital Drift

**[Play in your browser](https://akarui-sakib.github.io/void-salvager/) · [Watch the 12-second trailer](https://akarui-sakib.github.io/void-salvager/gameplay.mp4) · [Browse source](source/) · [Flight manual](source/README.md)**

[![Watch gameplay — Void Salvager: Orbital Drift](poster.jpg)](https://akarui-sakib.github.io/void-salvager/gameplay.mp4)

A zero-gravity salvage game built with Three.js, TypeScript and GLSL. Tow cargo through a moving asteroid belt, fend off scavenger drones and follow an asteroid’s shadow through a solar flare.

### First flight

Use a desktop browser with WebGL 2. Press **Space** to latch onto the first crate, then hold **W** until the green bay registers delivery. Press **E** to repel pirates and **H** to inspect steering and gravity vectors.

### Inside the game

- [Flight dynamics](source/src/SpacePhysics.ts) and [tether simulation](source/src/TetherPhysics.ts) run at a fixed 60 Hz.
- [Pirate steering](source/src/DroneAI.ts) combines pursuit, arrival and obstacle avoidance.
- [Solar flares](source/src/SolarFlareSystem.ts) use real-time mesh raycasts to check for cover.
- [Procedural models](source/src/Models.ts) and [shader effects](source/src/ShaderVFX.ts) keep the playable build self-contained.

### Local development

Run `npm ci` in the [source directory](source/), then `npm run dev`. Run `npm test` for the simulation tests. After `npm run build`, copy `source/docs/index.html` to this directory as `index.html` to refresh the published game.

The trailer uses scripted in-engine shots captured at a fixed cadence, with added sound effects. See [verification notes](source/VERIFICATION.md) for measured performance.
