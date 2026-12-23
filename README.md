# Fresco Abacus

A Renaissance-themed 2D puzzle and arithmetic game built with **HTML5 Canvas**, **CSS**, and **vanilla ES-module JavaScript**.

Join apprentice **Leonardo** and **Master Aurelio** beneath the painted dome of Florence as you master the **Plaster-Mosaic Abacus** across five progressively challenging chambers before the lime plaster hardens.

---

## Features

- **Single-Screen Responsive Canvas**: Virtual `1280×720` stage with `devicePixelRatio` scaling and automatic letterboxing.
- **Renaissance Main Menu & Opening Cinematic**: Animated cathedral dome with oculus sunbeams, stone columns, frescoes, and an illustrated intro introducing Leonardo and Master Aurelio.
- **Plaster-Mosaic Abacus Physics**:
  - Horizontal tracks with draggable numbered mosaic tiles (`1` and `5`).
  - Momentum-based sliding, strict track boundaries, tile-to-tile collision pushing, and smooth snapping.
  - Progressive hazards: alternating ebb & flood tide currents, drying lime plaster zones, linked tracks, restricted brass pegs, and collapsing scaffold effects.
- **Automatic Column-Sum Calculation Engine**: Real-time per-column balance badges (`✓` balanced, `▲` over, `▼` under).
- **Interactive Leonardo & Story Dialogue**: Walk Leonardo around the workshop, inspect nearby objects (`[E]`), and experience pre- and post-level conversations with typewriter text animations.
- **Professional HUD & Progression**: Displays level, puzzle progress, target/actual sums, countdown timer, plaster drying %, tide direction, hints, 1–3 star ratings, instant restart, and `localStorage` progress saving.
- **Procedural Web Audio**: Renaissance D-Dorian lute-style background music and tactile sound effects with mute toggle.

---

## The Five Chambers

1. **Level 1 — First Reckoning** (*Units & Tens*): 2 columns, interactive beginner tutorial, generous `03:00` timer.
2. **Level 2 — The Merchant's Ledger** (*Hundreds & Tide Currents*): 3 columns, alternating ebb & flood currents, drying lime plaster.
3. **Level 3 — Addition on the Plaster** (*4 Columns & Strong Tides*): 4 columns, linked tracks, stronger currents, shorter timer.
4. **Level 4 — Subtraction & Borrowing** (*5 Columns & Collapsing Scaffold*): 5 narrow tracks, restricted brass pegs, drying zones, swaying scaffold & falling plaster.
5. **Level 5 — Master of the Fresco** (*6 Columns & Final Ledger*): 6 interconnected columns, rapid reversing tides, critical drying plaster, and the final dome restoration.

---

## Controls

| Input | Action |
| :--- | :--- |
| **Mouse / Touch Drag** | Slide numbered mosaic tiles across the reckoning divider |
| **Click Workshop Floor** | Walk Leonardo to a target position |
| **`W` `A` `S` `D` / Arrow Keys** | Move Leonardo |
| **`E`** | Inspect nearby workshop object |
| **`R`** | Reset abacus tiles |
| **`P` / `Esc`** | Pause / Resume |
| **`M`** | Mute / Unmute audio |

---

## Project Structure

```text
├── index.html
├── styles/
│   └── main.css
└── src/
    ├── main.js
    ├── abacus/
    │   ├── AbacusModel.js
    │   ├── AbacusRenderer.js
    │   ├── CalculationEngine.js
    │   └── MosaicAbacus.js
    ├── characters/
    │   └── Leonardo.js
    ├── dialogue/
    │   ├── DialogueSystem.js
    │   └── storyData.js
    ├── engine/
    │   ├── Audio.js
    │   ├── Game.js
    │   ├── Input.js
    │   └── UI.js
    ├── environment/
    │   └── RenaissanceDome.js
    ├── levels/
    │   └── levels.js
    ├── states/
    │   ├── CinematicState.js
    │   ├── DialogueState.js
    │   ├── FailureState.js
    │   ├── FinalSummaryState.js
    │   ├── InstructionsState.js
    │   ├── LevelSelectState.js
    │   ├── MenuState.js
    │   ├── PauseState.js
    │   ├── PlayState.js
    │   ├── SettingsState.js
    │   └── VictoryState.js
    ├── tutorial/
    │   └── TutorialOverlay.js
    └── ui/
        └── GameHUD.js
```

---

## Running Locally

Because the project uses native ES modules (`<script type="module">`), serve the directory over a local HTTP server:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.
