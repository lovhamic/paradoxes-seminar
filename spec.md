# Project Specification: "Paradoxes in Science" — 10-Minute Animated Web Presentation

## 1. Project Overview
Build a modular, local-first, interactive web presentation for a **10-minute live science seminar** titled **"Paradoxes in Science: Where Intuition Breaks Reality."**

* **Target Feel:** High-end museum exhibition, Swiss editorial design, or Apple Keynote — calm, airy, intellectual, and razor-sharp.
* **Pacing:** ~42–45 distinct visual animation beats across **12 slides** (averaging 12–15 seconds per beat) so the presenter can smoothly scroll or click through a full 10-minute talk without dead air or cluttered walls of text.
* **Core Principle:** Every paradox must animate its **complete step-by-step experimental process** (Setup $\rightarrow$ Experiment/Action $\rightarrow$ Expected vs. Actual Twist $\rightarrow$ Scientific Resolution) using ultra-clean, thin-stroke geometric SVG/Canvas line art — paired with real, curated Pinterest editorial reference photography.

---

## 2. Modular File Architecture
Do **not** cram everything into a single HTML file. Create a clean, maintainable project structure:

```text
paradoxes-seminar/
├── index.html          # Semantic slide container, Presenter HUD, Google Fonts
├── css/
│   └── styles.css      # Editorial white design tokens, typography, layout grid, transitions
├── js/
│   ├── slides-data.js  # Structured content, speaker notes, photo metadata, step counts
│   ├── animations.js   # Modular 60fps SVG & HTML5 Canvas experiment engines (one per paradox)
│   └── app.js          # State machine, scroll/keyboard navigation, timer, notes, photo dropper
├── images/             # Empty folder ready for user's downloaded Pinterest photos
└── IMAGES.md           # Checklist of exact filenames and curated Pinterest search terms
```

---

## 3. Visual Design System: Editorial White Minimalism

### Color Tokens (`:root` in `css/styles.css`)
* `--bg-canvas`: `#F9F8F6` (Warm gallery off-white)
* `--bg-surface`: `#FFFFFF` (Crisp white cards & diagram frames)
* `--bg-placeholder`: `#F0EFEA` (Light warm stone for empty photo slots)
* `--border-hairline`: `#E6E4DF` (`1px solid` architectural dividers)
* `--text-primary`: `#151514` (Deep charcoal ink)
* `--text-secondary`: `#6E6D68` (Muted warm gray)
* `--accent-cobalt`: `#1D4ED8` (Logic, science, mathematics, reality)
* `--accent-cobalt-soft`: `rgba(29, 78, 216, 0.12)` (Subtle geometric fills)
* `--accent-terracotta`: `#C2410C` (Paradox twist, contradiction, energy)
* `--accent-terracotta-soft`: `rgba(194, 65, 12, 0.12)` (Subtle highlight fills)

### Typography (via Google Fonts with clean system fallbacks)
* **Display Headings & Pull Quotes:** `Instrument Serif` (large, expressive, tight tracking, crisp line-height `1.08`).
* **Body & Focus Text:** `Inter` (weights 300, 400, 500, 600; generous breathing room).
* **Equations, Counters & Timer:** `JetBrains Mono` (tabular numerals `font-variant-numeric: tabular-nums`).

### Layout & Motion Discipline
* **Whitespace:** Maintain at least 45–50% open whitespace on every slide.
* **Focus Text Rule:** Maximum 15–20 visible words on screen per beat. Zero bullet-point walls.
* **Motion Curves:** Use weighty, refined easing (`cubic-bezier(0.22, 1, 0.36, 1)`) for all slide and element transitions.
* **No Clutter:** No neon glows, no dark-mode gradients, no heavy drop shadows, and no bouncy cartoon easing.

---

## 4. Pinterest Reference Photo System (CRITICAL)
* **Strict Rule:** Do **NOT** draw photographic scenes, cartoons, whales, barns, potatoes, or teacups using SVG or Canvas.
* **Asymmetric Editorial Grid:** Every visual slide uses a balanced 2-column layout:
  1. **Photo Frame (Left or Right, ~40% width):** A rounded (`12px`) editorial image frame with a `1px solid var(--border-hairline)` border.
  2. **Diagram & Focus Stage (~60% width):** Houses the focus typography and the minimalist thin-stroke (`1.5px`) geometric process animation.
* **Smart Auto-Detection:** For each photo slot (e.g. `04-zeno`), `app.js` must automatically probe `./images/04-zeno.jpg`, `.jpeg`, `.png`, and `.webp` in sequence so Pinterest downloads work regardless of format.
* **Interactive Drag-and-Drop Fallback:** If no local file is found in `./images/`, display a refined stone placeholder (`#F0EFEA`) showing:
  * Expected filename (e.g., `images/04-zeno.*`)
  * Suggested Pinterest search keyword
  * A discreet **"Click or drag Pinterest photo here"** dropzone.
* **Persistence:** When the user drops or selects a photo, render it immediately with `object-fit: cover`, save it to `localStorage` (as a resized data URL so it doesn't hit quota limits), and show a subtle **"Replace / Reset"** button on hover.

---

## 5. Navigation, Scroll-Stepping & Presenter HUD
* **Step-by-Step State Machine:** Every slide has `totalSteps` (typically 3 to 5). Advancing moves `step + 1` within the current slide; once at the last step, advancing transitions smoothly to the next slide (`step = 0`).
* **Reversible Animations:** Stepping backward (`step - 1`) must cleanly reverse or reset the SVG/Canvas animation to that exact state.
* **Input Controls:**
  * **Advance:** `Right Arrow`, `Down Arrow`, `Space`, `Mouse Click` (outside interactive controls), or `Mouse Scroll Down`.
  * **Reverse:** `Left Arrow`, `Up Arrow`, or `Mouse Scroll Up`.
  * **Wheel Debounce:** Debounce mouse-wheel / trackpad scroll events by `480ms` so one scroll gesture equals exactly one crisp animation beat.
* **Minimal Chrome & Shortcuts:**
  * Ultra-thin `2px` cobalt progress bar along the very top edge of the viewport.
  * Discreet bottom-right counter in `JetBrains Mono`: `04 / 12 · STEP 2/4`.
  * Press `N` to toggle a sleek bottom **Presenter Notes** drawer showing the spoken script for the current slide/step (hidden by default).
  * Press `T` to toggle a subtle `10:00` countdown timer in the top-right corner (turns terracotta under `1:00`).
  * Press `F` to toggle Fullscreen mode.

---

## 6. Slide-by-Slide Content, Animations & Speaker Notes (12 Slides)

### Slide 1 — Title Slide *(0:00 – 0:30 | 2 Steps)*
* **Photo Slot:** `images/01-hero` | *Pinterest:* `minimalist white architecture optical illusion stairs`
* **Focus Text:**
  * Step 1: Large `Instrument Serif` title: **Paradoxes in Science**
  * Step 2: Subtle subtitle fades up: *Where human intuition collides with reality*
* **Speaker Note:** "Good morning, everyone. Have you ever been 100% sure of an answer—only to find out reality completely disagrees with you? Welcome to Paradoxes in Science."

### Slide 2 — What is a Paradox? *(0:30 – 1:15 | 3 Steps)*
* **Layout:** Pure typographic & geometric focus (no photo).
* **Thin-Stroke Animation:** Three architectural nodes connected by animated hairline arrows drawing left-to-right:
  * Step 1: `Valid Premise` fades in cleanly.
  * Step 2: Arrow draws $\rightarrow$ `Sound Logic` slides in.
  * Step 3: Arrow draws $\rightarrow$ `Impossible Conclusion` highlights in terracotta, with a quiet footnote below: *"Not a magic trick — a stress test for science."*
* **Speaker Note:** "A paradox isn't a riddle. It starts with a true premise, uses valid logic, and lands on an impossible conclusion. In science, it tells us either our intuition is broken, or our physics is incomplete."

### Slide 3 — Quine’s 3 Classifications *(1:15 – 2:15 | 3 Steps)*
* **Layout:** 3 clean vertical hairline architectural cards (no photo).
* **Thin-Stroke Animation:** Each card reveals sequentially with a subtle upward float and a minimal geometric icon:
  * Step 1: **Falsidical** — *Hidden flaw inside* (minimal broken-link line icon, terracotta).
  * Step 2: **Veridical** — *Weird, yet true* (minimal checkmark-in-circle line icon, cobalt).
  * Step 3: **Antinomy** — *Breaks the rules* (minimal continuous infinity loop, charcoal).
* **Speaker Note:** "Philosopher W.V.O. Quine sorted every paradox into three buckets: Falsidical (a hidden logical flaw), Veridical (absurd-sounding, yet 100% true), and Antinomy (breaks cause and effect itself)."

### Slide 4 — Falsidical: Zeno’s Dichotomy Paradox *(2:15 – 3:05 | 4 Steps)*
* **Photo Slot:** `images/04-zeno` | *Pinterest:* `minimalist white corridor vanishing point photography`
* **Process Animation (Clean Horizontal Axis SVG):**
  * Step 1: Horizontal hairline draws from `House (0)` to `Park (1 Mile)`.
  * Step 2: Charcoal dot travels smoothly to `1/2`, dropping a cobalt tick mark (`1/2 hr`).
  * Step 3: Dot hops to `3/4` (`+1/4`), then `7/8` (`+1/8`), then rapidly subdivides `15/16`, `31/32` — visibly slowing down, never quite touching the endpoint.
  * Step 4: Focus equation & question appear in terracotta: `1/2 + 1/4 + 1/8 + ... = ∞ ?` — *"Infinite steps = Infinite time?"*
* **Speaker Note:** "To walk 1 mile to the park, you must walk halfway, then half of what's left, forever. Zeno claimed adding infinitely many finite steps must take infinite time—meaning motion is impossible."

### Slide 5 — Zeno’s Resolution: The Unit Square *(3:05 – 3:45 | 5 Steps)*
* **Layout:** Centered geometric showcase (no photo).
* **Process Animation (1×1 Ink Square SVG):**
  * Step 1: Crisp `1 × 1` square outline draws in (`Total Area = 1`).
  * Step 2: Vertical hairline slices it; left half fills soft cobalt (`1/2`).
  * Step 3: Horizontal hairline slices the remaining half; top-right fills soft terracotta (`1/4`).
  * Step 4: Rapid geometric subdivisions cascade (`1/8`, `1/16`, `1/32`, `1/64`, `1/128`) filling the corner completely without ever crossing the outer border.
  * Step 5: Equation locks in underneath in cobalt: `1/2 + 1/4 + 1/8 + 1/16 + ... = 1 Hour`.
* **Speaker Note:** "Zeno's hidden flaw: infinitely many shrinking numbers can still add up to a finite sum. The slices never spill outside the square—proving you reach the park in exactly 1 hour."

### Slide 6 — Veridical (Math): The Potato Paradox *(3:45 – 4:45 | 4 Steps)*
* **Photo Slot:** `images/06-potato` | *Pinterest:* `minimalist still life potato white linen editorial`
* **Process Animation (Proportional Bar Diagram SVG):**
  * Step 1: Full horizontal bar draws in: `100 kg Total` — `99% Water (99 kg)` in soft cobalt + tiny `1% Solid (1 kg)` in terracotta.
  * Step 2: Audience prompt fades in: *"They dry from 99% to 98% water. New weight?"*
  * Step 3: Minimal upward evaporation lines animate; the cobalt water bar smoothly shrinks to `49 kg`, while the terracotta `1 kg Solid` block stays the **exact same physical width** and its label updates to `2%`.
  * Step 4: Large `Instrument Serif` reveal: **`50 kg`** (`1 kg ÷ 0.02 = 50 kg`).
* **Speaker Note:** "Pause and ask the room—everyone shouts 98 kg! Water evaporates, solid potato doesn't. When that exact same 1 kg of solid becomes 2% of the total weight, the total weight must be 50 kg."

### Slide 7 — Veridical (Physics): Einstein’s Tea Leaf Paradox *(4:45 – 5:55 | 4 Steps)*
* **Photo Slot:** `images/07-tea` | *Pinterest:* `minimalist white teacup overhead aesthetic`
* **Process Animation (HTML5 Canvas / SVG — Top-Down + Side Cross-Section):**
  * Step 1: Minimal top-down circle with 25 tiny charcoal dots orbiting; dashed terracotta outward arrows appear: *"Expectation: Centrifugal force flings leaves to the edge."*
  * Step 2: Side cross-section rectangle draws in; bottom edge highlights (`Bottom Friction slows water`).
  * Step 3: Clean curved cobalt streamlines animate: outward at the top $\rightarrow$ down the walls $\rightarrow$ **inward across the floor** $\rightarrow$ up the center.
  * Step 4: Back in the top-down circle, the orbiting dots smoothly spiral inward and settle into a tight cluster at the exact center (`Reality: Center`).
* **Speaker Note:** "Stir tea and leaves gather in the center, not the edges. Einstein explained why in 1926: friction slows water at the bottom, creating an inward secondary current along the floor—the same physics that shapes winding rivers."

### Slide 8 — Veridical (Biology): Peto’s Paradox *(5:55 – 7:00 | 4 Steps)*
* **Photo Slot:** `images/08-whale` | *Pinterest:* `blue whale minimalist fine art white background`
* **Process Animation (Clean Data & Ring Diagram SVG):**
  * Step 1: Minimal proportional comparison bars: `Human (1× cells)` vs. `Blue Whale (~1,000× cells)`.
  * Step 2: Expected cancer-risk bar for the whale shoots upward in terracotta (`Expected Risk ↑`).
  * Step 3: Reality flip: the whale's actual bar collapses *below* the human's in cobalt (`Actual Risk ↓`).
  * Step 4: Clean geometric shield-ring diagram animates in: `Humans: 1× TP53` vs. `Elephants/Whales: 20× TP53` tumor-suppressor armor intercepting a tiny terracotta mutation dot.
* **Speaker Note:** "A blue whale has 1,000 times more cells than a human, yet whales and elephants have lower cancer rates. Evolution gave them heavy genetic armor—around 20 copies of the tumor-suppressing TP53 gene compared to our 1."

### Slide 9 — Veridical (Relativity): Ladder in a Barn Paradox *(7:00 – 8:05 | 4 Steps)*
* **Photo Slot:** `images/09-barn` | *Pinterest:* `minimalist architectural barn monochrome light`
* **Process Animation (Split-Screen Architectural Schematic SVG):**
  * Step 1: Rest comparison: `20 ft` cobalt line segment (`Ladder`) beside a `10 ft` bracketed rectangle (`Barn`).
  * Step 2 (**Barn's Frame — `0.87c`**): Ladder Lorentz-contracts to `10 ft`, glides completely inside; both doors flash shut at the exact same timestamp (`t = 0.00s`).
  * Step 3 (**Ladder's Frame — `0.87c`**): Barn contracts to `5 ft`; the ladder doesn't fit—instead, the back door closes (`t = -1.0s`) and opens before the front door closes (`t = +1.0s`).
  * Step 4: Resolution line highlights in cobalt: *"Both are true — Simultaneity is relative."*
* **Speaker Note:** "From the barn's frame, the ladder shrinks and fits. From the ladder's frame, the barn shrinks and it doesn't. Both are right because 'at the same time' depends on your frame of reference."

### Slide 10 — Veridical (Quantum): Spooky Action at a Distance *(8:05 – 8:55 | 4 Steps)*
* **Photo Slot:** `images/10-quantum` | *Pinterest:* `glass prism light refraction white minimalist photography`
* **Process Animation (Minimal Wave Diagram Canvas/SVG):**
  * Step 1: Center point splits into two delicate concentric wave rings (`Particle A` & `Particle B`) flickering subtly between `↑` and `↓`.
  * Step 2: Particles glide to opposite ends of the diagram; dashed ruler expands between them (`Light-Years Apart`).
  * Step 3: Measurement ring snaps onto `Particle A` $\rightarrow$ locks **`↑`**; instantaneously, a crisp hairline pulse bridges the distance (outrunning a slowly expanding dashed `Speed of Light` circle) and `Particle B` snaps **`↓`**.
  * Step 4: Clean badge fades in: *"Non-local correlation — zero faster-than-light messaging."*
* **Speaker Note:** "Measure one entangled particle and its twin across the galaxy instantly locks into the opposite state. Nature is truly non-local—but because outcomes are random, no faster-than-light message can be sent."

### Slide 11 — Antinomy: The Bootstrap Paradox *(8:55 – 9:40 | 4 Steps)*
* **Photo Slot:** `images/11-bootstrap` | *Pinterest:* `minimalist vintage sheet music cream paper aesthetic`
* **Process Animation (Circular Causal Loop SVG):**
  * Step 1: Clean hairline circle draws with 3 minimal nodes: `You (2026)` $\rightarrow$ `Time Travel (1800)` $\rightarrow$ `Beethoven`.
  * Step 2: Cobalt dot travels clockwise: you hand Beethoven his own sheet music.
  * Step 3: Dot completes the closed loop: he publishes it $\rightarrow$ history preserves it $\rightarrow$ you buy it in 2026, now orbiting continuously.
  * Step 4: Center question fades in `Instrument Serif` (terracotta): *"Who wrote Beethoven’s 5th?"* (`No Origin`).
* **Speaker Note:** "You take Beethoven's 5th back to 1800 and hand it to him. He publishes it, so you can buy it in the future. Who wrote it? Information with no origin—breaking cause and effect."

### Slide 12 — Closing Slide *(9:40 – 10:00 | 2 Steps)*
* **Layout:** Pure editorial gallery typography (no photo).
* **Animation:**
  * Step 1: *"In science, a paradox isn't a dead end—"* (smooth fade in).
  * Step 2: *"it's a **signpost** pointing to new physics."* (`signpost` highlighted in cobalt), followed by a quiet footer: `Thank You · Q&A`.
* **Speaker Note:** "From a walk to the park to breaking time itself—a paradox isn't a dead end, it's a signpost pointing to the next breakthrough. Thank you!"

---

## 7. Verification & Local Preview Checklist
After generating all files, the CLI agent must:
1. Generate `IMAGES.md` with the exact list of 8 image filenames and their Pinterest search terms.
2. Verify there are zero JavaScript syntax errors (`node --check js/app.js js/animations.js js/slides-data.js`).
3. Ensure responsive 16:9 scaling with zero text overflow at `1920×1080` and `1366×768`.
4. Provide the exact one-line command to preview locally (e.g., `python3 -m http.server 8000`) so local `./images/` loading and `localStorage` work cleanly.