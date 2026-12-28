# Void Salvager: Orbital Drift

A desktop Three.js salvage run through the Vesper Belt. Clear escalating sectors, defend your tether and end the run from the pause menu to review your telemetry. Every mesh, particle, shader and sound is generated locally.

## Play

Open **docs/index.html** directly in a WebGL 2 desktop browser. The standalone Void-Salvager.html is identical. Use hardware acceleration. The embedded game makes no asset requests.

Start with **Space** to lock the orange crate directly ahead. Hold **W** until the score changes to 100. Let go to brake with assist. Find the next target on radar, point the reticle toward it and press Space within 40 metres. Pull the cargo inside the green field, within 11.5 m of its center. The tug can fly through the ring.

| Control | Function |
|---|---|
| W / S | Ahead / reverse |
| A / D | Left / right |
| R / V | Up / down |
| Arrow keys or right drag | Pitch and yaw |
| Space or left click | Lock or release |
| Shift + translation | Boost in the commanded direction |
| E | EMP shockwave, 10 fuel |
| F | Toggle flight assist |
| C | Chase or angled overview |
| H, Tab, F1 or HUD button | Flight computer |
| Esc | Pause, review controls, resume |

Assist damps idle axes, including forward motion. With assist off, counter-thrust and counter-steer manually. The 1.5× bonus applies when banking with assist off. Gravity and tether tension still act. A successful delivery restores 15 hull and 25 fuel up to 100 each.

| Load | Value | Mass | Risk |
|---|---:|---:|---|
| Crate | 100 | 1 t | Standard |
| Escape pod | 250 | 1.5 t | Lost on flare exposure or rock impact above 6 m/s normal speed |
| Fusion core | 500 | 2.5 t | Towing above 14 m/s raises heat. Release before 100% and let it cool. |

The blue cover marker appears 13 seconds before each flare. Get behind a large asteroid early. The alarm sounds for the last five seconds. Match the moving cover marker and keep **IN SHADOW** visible for all three seconds of radiation. Each pod has its own shadow check. Rocks on the distant sky perimeter are scenery. Losing hull, overheating, exhausting fuel, leaving the 380 m sector or losing too many loads ends the mission.

## Sector survival

The score, hull, fuel and assist setting carry forward. Each quota sends the tug to the next deployment point with a fresh timer, changed salvage positions and new orbits. Crates replenish when accessible supplies run low. Use Esc and **End run** to bank the current summary.

| Sector | Quota | Flare interval | Wells | Veteran drones |
|---|---:|---:|---:|---:|
| 1 | 5 | 45 s | 0 | 2 |
| 2 | 6 | 40 s | 1 | 3 |
| 3 | 7 | 35 s | 2 | 4 |
| 4 | 8 | 30 s | 2 | 5 |
| 5 | 9 | 28 s | 2 | 6 |

Each subsequent sector adds one delivery and one pirate, and increases orbital speed. Cadet has one fewer pirate and slower hazards. Veteran is the default. Newtonian Ace adds one pirate, speeds up hazards and starts with assist off. F remains available.

- Drones patrol, steal cores and escape. If a drone closes to 18 m with your tether active, leave its range or pulse before it finishes charging. The red jam warning lasts about 1.55 seconds on Veteran.
- **E** spends 10 fuel even when it misses. All drones within 38 m drop any stolen cores and shut down for six seconds. Nearby meteors are pushed away. Wait for the meteor warning before firing.
- Purple wells attract ships and drifting cargo within 34 m. Hold Shift with a directional thrust key to break free. Boost adds 32 m/s² and costs 3 extra fuel per second.
- Deliver another load within 25 seconds to add 0.25× to the base multiplier, up to 3×. Each second left adds four bonus points, rounded up. Docking preserves the chain. Release, theft by tether cut, loss of a towed load, timeout or a sector change resets it.
- In the flight computer, red arrows show desired pursuit velocity and yellow arrows show obstacle avoidance. Pink arrows indicate the pull toward a well. Their length reflects local acceleration.

## Build and publish

Use Node 22.12+ or 24 and npm. Run `npm ci`, then `npm run dev`. Run `npm run build` to type-check, bundle and regenerate both offline copies. For GitHub Pages, commit the project and select the main branch and /docs folder in Pages settings.

## Engineering

- SpacePhysics runs fixed 1/60 s semi-implicit Euler steps with a 250 ms frame catch-up cap. PIDController limits integral windup. The angular loop tracks body rates and the linear loop damps idle axes.
- TetherPhysics applies equal and opposite tension with a slack region, force cap and moving rest length. Main handles the ventral attachment, cargo contact, mission rules and HUD.
- SolarFlareSystem uses triangle intersections toward the directional sun. The renderer uses real-time shadow maps. ShaderVFX bakes layered noise through five depths into a sky texture at startup and applies HDR bloom, localized core shimmer and a flare sweep.
- Flight computer vectors show velocity, thrust correction and the sun ray. The purple five-second prediction includes current rock gravity and pulsing singularity forces and excludes future input, contact, PID and tether forces. Radar plots local horizontal offsets with vertical altitude ticks.
- End-of-run efficiency is deliveries divided by successful locks. Fuel per tonne uses gross consumption before refills. The plot samples speed and linear PID acceleration at 6 Hz.

## Verification

Run `npm test` for the physics, drone and progression suite. Run `npm run sectors` for an accelerated browser check of five sector transitions using a temporary test fixture. After a build, `npm run verify` launches Playwright offline, flies the first delivery, tests controls and reports frame cadence. It defaults to Linux headless Chromium with SwiftShader. Set CHROME to a local Chromium executable for a different host. Set REQUIRE_60=1 to fail the run below 59 mean FPS or above 18 ms at the 95th percentile. Performance depends on the GPU, browser and display. Fixed step size does not guarantee real-time speed under overload.

Three.js is bundled under its MIT license. See THREE-LICENSE.txt.
