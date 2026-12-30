# Escape the Impossible Room

A first-person mystery in five rooms for desktop keyboard and mouse.

## Play

[Play in your browser](https://akarui-sakib.github.io/impossible-room/) or open the bundled `index.html` in a current desktop Chrome or Edge browser with WebGL 2 enabled. Everything is embedded. Click Play, then move the mouse and use WASD. Click inside the scene to recapture the pointer, or drag to look if capture is unavailable.

## Develop

Use Node 22.12+ and npm. From the `source` directory run:

    npm ci
    npm run dev

Open the local URL printed by Vite. Run `npm run build` for the hosted site in dist and a self-contained dist/Impossible-Room.html. The project uses Three.js under the included MIT license. Furniture and surface textures are generated in the browser. The five supplied MP3 effects and three fonts are bundled locally. Font licenses are in source/assets/. Jersey 10 is used for titles, Chakra Petch for controls, signs and labels, and Bubblegum Sans for the closing passage.

Saves are local to this browser and origin. A downloaded file and a development server have separate storage. For reliable persistence, use the same local server address each time. Browser privacy settings may disable saving.

## Controls

| Input | Action |
| --- | --- |
| WASD, mouse | Walk, look |
| Left Shift | Sprint |
| Space | Jump in Room III |
| E | Use the object under the reticle |
| Tab | Inspect inventory |
| J | Review discoveries |
| H | Observation, direction, then stronger hint |
| Escape | Pause or return |
 
## Design

The room builders and puzzle handlers share a scene toolkit, a first-person controller, Web Audio synthesis and a single local save slot. Quality adjusts pixel density and shadow rendering. Gravity uses two fixed surface orientations with a short fade between them. The echo samples position and yaw during an armed take and records the PAST switch as its end event. It holds the switch for 15 seconds on every loop. Journal and menu time is excluded. Other actions outside an armed take are not replayed.

<details><summary>Walkthrough (spoilers)</summary>

1. Read the desk book and inspect the picture to the left. Face the chair toward the right wall as seen from the foot of the bed. Set the clock to three and take the brass key below the face.
2. Read the path before crossing a mirror. Move the light to Star, Moon, Sun, then cross back.
3. Use the wheel, wait for the weight to raise the bars, and take the floating prism. Return with the wheel and put the prism in the socket by the door.
4. Start RECORD. Approach PAST and activate it. While the echo holds it, read the far wall and press III, I, II on PRESENT.
5. Ignore the waking inscription. Cross the glass and select Moon, Star, Moon. Cross back and turn the wheel. Repeat the recording puzzle on the wall. Reverse the displayed order to press I, III, II. Return to the floor and leave.

Each numbered door has a turquoise indicator when unlocked. Restart room is available from the pause menu. Starting over replaces the single save.
 
</details>

## Verification

Run `node --test` after npm ci. The seven included Node tests cover mirror recovery, the prism lock, echo requirements, the final wheel and save validation.

Use the Effects slider to adjust interaction sounds, including the recorder. The desk lamp flickers on the menu and stays lit during play.
