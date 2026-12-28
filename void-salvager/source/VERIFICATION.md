# Dynamic sectors verification

- Production type check and Vite build passed. The standalone build matches docs/index.html.
- All 16 simulation tests passed, including moving shadow occlusion, collision velocity, difficulty scaling, drone steering and theft, jam timing, EMP effects, combo resets and gravity gradients.
- The offline Chromium test selected Cadet, fired EMP, checked fuel, flew the opening crate to the bay for 100 points, then checked camera, flight assist, telemetry and pause. No browser errors were reported.
- An accelerated Veteran fixture positioned 35 loads in the bay to exercise five transitions. It reached sector 6 with a quota of 10, seven drones, two wells and a 28-second flare period. It verified boost, EMP, telemetry and run summary. It did not simulate full flights between all 35 deliveries.
- Rendering missed the 60 FPS target. At 1200 × 720 CSS pixels the headless SwiftShader run measured 2.04 FPS over 25 frame intervals, with 688 ms at p95. Hardware GPU performance and long-run balance remain unverified.
