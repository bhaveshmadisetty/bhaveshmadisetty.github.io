# BAZAAR-WAVE — bhavesh.me Master Design Doc

**Project:** Interactive side-scroller portfolio for Bhavesh
**Target:** D2C founders (Mokobara/Snitch/Mamaearth tier) who want their founder-led shorts to look premium
**Aesthetic:** Bazaar-Wave — lived-Indian 90s × Celeste-tier pixel craft
**Stack:** Phaser 3.80+ / Vite 5 / vanilla JS / GitHub Pages → bhavesh.me
**Window:** 30 days strict (Jun 6 → Jul 5)
**Author lock-in:** Bhavesh. Solo build.

---

## TABLE OF CONTENTS

1. [Strategic Reframe — Read This First](#0-strategic-reframe)
2. [The Big Idea — Bazaar-Wave](#1-the-big-idea)
3. [Positioning + Copy Lock](#2-positioning--copy-lock)
4. [Buyer's 8-Second Test](#3-buyers-8-second-test)
5. [The Credibility Ladder](#4-the-credibility-ladder)
6. [Zone Architecture (revised — 4 zones, not 5)](#5-zone-architecture)
7. [Color System](#6-color-system)
8. [Typography](#7-typography)
9. [Per-Zone Art Direction](#8-per-zone-art-direction)
10. [Character Bible](#9-character-bible)
11. [Loader Screen](#10-loader-screen)
12. [Motion Language](#11-motion-language)
13. [Anti-Patterns](#12-anti-patterns)
14. [Shareability Hooks](#13-shareability-hooks)
15. [Technical Architecture (Phaser)](#14-technical-architecture)
16. [The /pitch Escape Hatch](#15-the-pitch-escape-hatch)
17. [CTA, Pricing, OG Image](#16-cta-pricing-og)
18. [30-Day Build Plan (revised)](#17-30-day-build-plan)
19. [Week-1 Day-by-Day](#18-week-1-day-by-day)
20. [Kill Switches + Scope Cuts](#19-kill-switches)
21. [First 10 Outreach DMs](#20-first-10-outreach-dms)
22. [Top Traps](#21-top-traps)
23. [The Uncomfortable Questions](#22-uncomfortable-questions)

---

<a name="0-strategic-reframe"></a>
## 0. STRATEGIC REFRAME — READ THIS FIRST

You went to sleep imagining a 5-zone Robby-Leonardi-style site. The D2C buyer specialist pressure-tested it and forced **three structural changes** before a single line of code is written. These changes are not optional. They are why the site will earn money instead of applause.

### Change 1 — Build `/pitch` BEFORE the game.
A static, fast, sub-2-second page lives at `bhavesh.me/pitch`. Logos, hero number, 6 best shorts, pricing, WhatsApp CTA. **This is what you DM to founders starting Monday.** The game at `bhavesh.me` (root) is for cold inbound and Twitter share traffic — built afterward.

> **Why:** D2C founders close on WhatsApp showreels, not interactive games. A founder will pay you ₹60k/mo off the `/pitch` page on Day 8. The game wins them on Day 30 — but only if `/pitch` is already paying for the build.

### Change 2 — Kill "The Process" zone. Replace with "The Turnaround."
Founders don't care how you edit. They care that you ship on time. One screen, three numbers:
- 24-hour first cut on shorts under 60s
- 2 revision rounds standard, then hourly
- Async-first — Frame.io, Notion, WhatsApp. No calls unless they want them.

### Change 3 — Demote Saferena to a footnote.
A mental-wellness chatbot on a video editor's portfolio reads as "unfocused side projects" to a D2C founder. Saferena becomes ONE LINE in About:
> "Also ship AI tools on the side (Saferena, a mental-wellness chatbot)."
Hyperlinked. If they care, they click. If they don't, you don't dilute your editor positioning.

**The "AI-native editor" pitch survives** — but proves itself through editing-adjacent AI (auto-captions, AI color match, voice clone B-roll), not through an unrelated chatbot.

### Result: revised structure
- `bhavesh.me/pitch` — static, ships Day 7. Income-generating from Day 8.
- `bhavesh.me/` — 4-zone game. Ships Day 30. Brand-building / inbound generator.
- 4 zones, not 5: **Origin → Editing Floor → Turnaround → Booth.**
- Saferena = small Easter-egg-tier mention, not a headline zone.

---

<a name="1-the-big-idea"></a>
## 1. THE BIG IDEA — "BAZAAR-WAVE"

We're not making "Indian retro pixel." We're making **Bazaar-Wave**: the visual memory of a 90s Indian kid who grew up between a Doordarshan TV set, a kirana shop's hand-painted shutter, and his nana's Ambassador. **Lived-Indian, not festival-Indian.** Faded sun-bleached pigments, hand-lettered signage, the specific yellow of an old IRCTC reservation chart, the hum of a tubelight.

Pixel art rendered the way Celeste honored Mt. Celeste — reverence, dramatic rim light, atmospheric particles — but the world being honored is Bharat 1996.

**Pitch line:** *"A side-scroller built like a Doordarshan title card and rendered like a Celeste cutscene."*

Nobody is doing this in 2026. That's the moat. The site becomes shareable on Twitter because the art alone is post-worthy.

---

<a name="2-positioning--copy-lock"></a>
## 2. POSITIONING + COPY LOCK

### Hero tagline (locked)
> **"I edit founder shorts that don't look like founder shorts."**

### Alternates (rejected, recorded for reference)
- "Shorts editor for D2C brands tired of looking like every other D2C brand." — too long, reads defensive.
- "I make your founder content look like Mokobara made it." — sharper but parasitic on one brand.

**Why this wins:** Names buyer pain ("their founder shorts look amateur"), implies competitive positioning (against the LinkedIn-tier editor pool), promise of taste in the second clause — which is what they're actually buying.

### Words BANNED from site copy
*story, motion, passion, craft, magic, journey, vibes, storytelling, "I tell ___ with ___"*

These mean nothing to a CFO-brained founder. Every other editor's site uses them. Don't.

---

<a name="3-buyers-8-second-test"></a>
## 3. THE BUYER'S 8-SECOND TEST

A D2C founder lands on bhavesh.me at 11:47pm between Shopify dashboards. They ask 3 questions:

| Question | Site answer | Where |
|---|---|---|
| "Has this person edited content I'd want?" | 4-second muted autoplay loop of best Padhle work, edge-to-edge, BEHIND the loader. | Loader background |
| "Who has paid them?" | 60px greyscale logo strip — Padhle, Vedantu, Truemeds — top-right, persistent. | Fixed top bar, OUTSIDE canvas |
| "Can I contact them in <10 sec?" | "WhatsApp Bhavesh" pill, top-right, fixed. | Fixed top bar |

**If any of these requires playing the game, you've lost.** The game is dessert. These three are the appetizer that has to hit the table before the founder sits down.

**Persistent top-bar across every scene:** [logos] ......... [Skip the game →] ......... [WhatsApp pill]

---

<a name="4-the-credibility-ladder"></a>
## 4. THE CREDIBILITY LADDER

Order matters. Specificity matters more.

1. **Logo strip, always visible.** Padhle, Vedantu, Truemeds. Greyscale. No "Trusted by." Just logos. Bigger than feels comfortable.
2. **One hero number.** Use real numbers. Round DOWN, never up. Format: *"Edited 400+ shorts. 80M+ collective views."* Place under tagline.
3. **The Padhle anchor.** *"Editor on Padhle (4.2M subs, Akshay Maheshwari)."* Named human + named channel + sub count. Single strongest line of copy on the site.
4. **Vedantu currency.** *"Currently editing Vedantu Tamil + Telugu shorts."* Present-tense = you're shipping NOW, not coasting on old work.
5. **Truemeds discretion.** *"Series-B D2C health brand (under NDA)."* NDA framing is MORE premium than naming. Use it.

**No testimonial? Substitute:**
- A WhatsApp screenshot from Akshay (with permission, blur his number). Un-fakeable in tone.
- OR a screenshot of a comment in the wild — "edited by my guy Bhavesh" — on a Padhle short. Social proof in the wild > polished testimonial.

**Do not** show view counts on individual videos unless they cleared 500k. Anything under that hurts more than it helps.

---

<a name="5-zone-architecture"></a>
## 5. ZONE ARCHITECTURE (REVISED — 4 ZONES)

The character walks left → right through 4 zones. Each zone = one purchase argument.

| # | Name | Setting | Purchase argument |
|---|---|---|---|
| 1 | The Origin | Terrace at dusk, Coimbatore | Who he is + first vibe hit |
| 2 | The Editing Floor | Lamington Road electronics market, 1994 | THE PROOF — Padhle/Vedantu work on CRTs |
| 3 | The Turnaround | (replaces "The Process") — STD booth or kirana wall with the 3 numbers painted on it | THE TRUST — operational reliability |
| 4 | The Booth | STD/PCO booth at night | THE CLOSE — single CTA |

Saferena: NOT a zone. Hyperlink in About + one Easter egg interactable in Zone 2 (a side terminal on the editing bench).

Easter eggs: chess piece (single pixel signature in Zone 4 footer area — no interaction needed), LeetCode terminal (KILL — signals "smart student" not "professional editor," which is exactly what a ₹60k/mo buyer is trying to avoid hiring).

---

<a name="6-color-system"></a>
## 6. COLOR SYSTEM

### Primary palette (the world)
| Role | Hex | Name |
|---|---|---|
| Base sky / cream wash | `#F2E3C6` | Reservation-Chart Cream |
| Mustard | `#D4A017` | Padmini Mustard |
| Maroon | `#7A2230` | Doordarshan Maroon |
| Deep Teal | `#1F5E5B` | Ambassador Teal |
| Ink Black | `#1A1410` | Matchbox Ink |
| Sun Ochre | `#C46A1F` | Kirana Ochre |
| Off-White Highlight | `#FFF6E2` | Tubelight Glow |

### Accent palette (UI / CTAs / particles)
| Role | Hex |
|---|---|
| Postbox Red (CTAs ONLY) | `#B0202A` |
| IRCTC Blue (links, info) | `#2D5C8A` |
| Madhubani Magenta (rare pops) | `#9C2A6B` |

### Ramps
- **Shadow:** `#1A1410` → `#3B2A22` → `#5C3F30` (warm, never cool-grey)
- **Highlight:** `#FFF6E2` → `#FCD98A` → `#D4A017` (sun-soaked, never white)

### Hierarchy rule (non-negotiable)
60% cream + ochre · 25% teal + maroon · 10% ink · 5% accent.

**Postbox Red is forbidden outside CTAs.** That's how the eye learns "click here."

---

<a name="7-typography"></a>
## 7. TYPOGRAPHY

| Role | Font | Why |
|---|---|---|
| Display / Headlines | **Rye** (Google Fonts) | Chunky serif-with-flourish energy of hand-painted hoarding signage |
| Zone titles (largest hits) | **Bungee** | Brutalist signage |
| Body | **Fraunces** 400/500 (Google Fonts) | Warm literary serif, matches printed-matter feel without being precious |
| Mono / Terminal | **JetBrains Mono** | Small UI callouts |
| In-game dialogue/HUD | **VT323** | CRT-monitor flavor. *NOT* Press Start 2P (too gamer) |
| Devanagari (sparingly) | **Mukta** or **Hind** | One-off bilingual zone names, never body copy |

**Bilingual rule:** Zone names render as "THE BOOTH / दुकान". The bilingual signage is the move. The bilingual paragraph is the death.

---

<a name="8-per-zone-art-direction"></a>
## 8. PER-ZONE ART DIRECTION

### Zone 1 — The Origin: "Terrace at Dusk, Coimbatore"
- **Motifs:** Concrete parapet wall (paint peeling to brick), tulsi plant in brass pot, kite snagged on TV antenna, drying chillies on a mat, steel tumbler, cassette deck.
- **Lighting:** Long warm rim light camera-left. Deep maroon-teal sky gradient. Dust motes catching light.
- **Parallax:**
  - **BG:** silhouetted coconut palms + temple gopuram against gradient sky
  - **MG:** neighboring terraces with laundry lines, water tanks
  - **FG:** parapet wall, tulsi pot, cassette
- **References:** Wes Anderson *Darjeeling Limited* rooftop, Satyajit Ray *Apu Trilogy* stills, Raghubir Singh photography (Tamil Nadu rooftops).

### Zone 2 — The Editing Floor: "Lamington Road, Bombay 1994"
- **Motifs:** Stacked Onida/BPL CRTs (each plays a real Padhle/Vedantu short), tangled cable spaghetti, ceiling fan with one bent blade, hand-painted "TV REPAIR" sign in two languages.
- **Lighting:** Dim ambient. Every CRT throws a different colored glow on Bhavesh's face. The floor and walls flicker with the cut rhythm of his edits.
- **Parallax:**
  - **BG:** alley vanishing point, hanging bulbs
  - **MG:** stacked TV wall (INTERACTIVE — each screen is real video)
  - **FG:** workbench with soldering iron, chai glass, screwdrivers
- **Saferena Easter egg:** small beige PC terminal on the workbench. Click → opens iframe modal of saferena.vercel.app inside a CRT-bezel PNG frame.
- **References:** Lamington Road Mumbai 90s, Raghu Rai electronics market, *Blade Runner* CRT walls but warmer.

### Zone 3 — The Turnaround (replaces "The Process"): "Painted Wall, Kirana Side-Alley"
- **Concept:** A single horizontal hand-painted wall — like a chai-shop ad. Three giant Bazaar-Wave-style numbers painted on it.
- **Content of the wall (the only copy in this zone):**
  - **24h** — first cut, shorts under 60s
  - **2** — revision rounds standard, then hourly
  - **Async** — Frame.io · Notion · WhatsApp · No calls unless you want them
- **Motifs:** Painted Madhubani borders around each number panel, peacock + fish bullets, paan stain on the wall, a goat chewing at the edge.
- **Lighting:** Flat midday sun. The wall IS the spectacle. Minimal depth — this is the "interlude" zone that re-anchors trust.
- **Parallax:**
  - **BG:** sky, distant rooftops
  - **MG:** the painted wall (3 panels)
  - **FG:** goat, discarded chai cup, brick fragments
- **References:** Mithila painting tradition, Bharti Dayal, hand-painted Mumbai shop signage.

### Zone 4 — The Booth: "STD/PCO Booth, 1998"
- **Concept:** Yellow STD/ISD/PCO booth at night = the CTA. Receiver in cradle = WhatsApp. Open rate-card notebook = email.
- **Motifs:** Hand-painted yellow signage with black lettering, CRT-orange clock above the booth, single moth circling the bulb, chess piece pixel signature in the corner.
- **Lighting:** Single bare bulb over the booth — heavy dramatic rim light, deep teal night background, sodium-vapor streetlamp in distance.
- **Parallax:**
  - **BG:** shuttered shops, distant scooter headlight
  - **MG:** the booth itself
  - **FG:** a stray dog asleep, a discarded chai cup
- **References:** PCO booth 1990s photography, Raghubir Singh nighttime street, Hopper's *Nighthawks* but Old Delhi.

---

<a name="9-character-bible"></a>
## 9. CHARACTER BIBLE — "BHAVESH"

**Final call: oversized 90s shirt.** Kurta-pajama reads "wedding/festival." The 90s shirt reads "cool uncle's hand-me-down." More honest, more universal, pairs better with the headphones-around-neck silhouette.

| Element | Spec |
|---|---|
| Shirt | Faded teal `#1F5E5B` with thin cream pinstripe, one chest pocket, pen clipped |
| Pants | Loose pleated khaki `#A88A5C` |
| Footwear | Brown leather chappals |
| Hair | Thick, slightly unkempt, parted left. Black with one ochre rim-light pixel ridge |
| Headphones | Chunky 90s over-ears, cream cushions, **around the neck — never on the head** (signal: he's available, not zoned out) |
| Sketchbook | Spiral-bound, mustard cover, tucked under right arm |
| Posture | Slight forward lean — walking toward something specific |

**Walk cycle:** 8 frames. Unhurried but deliberate. Sketchbook bounces subtly on the down-step.

**Idle animation:** After 4 sec of inactivity → pulls out sketchbook, scribbles 2 sec, looks up, tucks it back. Every third idle: foot taps to a beat only he hears. **Never swats flies** (slapstick kills the dignity).

---

<a name="10-loader-screen"></a>
## 10. LOADER SCREEN

A Doordarshan-style ident rebuilt for Bhavesh. 2.5 seconds.

| Time | What happens |
|---|---|
| 0.0–0.5s | Black screen. One cream pixel blinks at center, then radiates outward in a Madhubani-geometric mandala (DD logo's spiraling petals, redrawn) |
| 0.5–1.8s | Mandala completes, holds. Sub-bass synth pad — one note, that DD sitar-meets-VHS-hum nostalgia frequency |
| 1.8–2.3s | Cream wash sweeps L→R like a CRT power-on. Title card reveals: **"BHAVESH / भवेश — A PORTFOLIO IN FOUR ACTS"** |
| 2.3–2.5s | Card dissolves into Zone 1's first frame |

**Audio:** One synthesized tanpura drone + one Casio-keyboard "ding." No voiceover. The silence after is the hook.

**BEHIND the loader (per buyer critique):** a 4-second muted autoplay loop of the best Padhle work, edge-to-edge. The loader paints on top of proof.

---

<a name="11-motion-language"></a>
## 11. MOTION LANGUAGE — AMBIENT DETAILS

The world breathes. Each zone runs 2–3 of these at all times:

1. Ceiling fan rotating at slightly-too-slow RPM (bent blade wobbles)
2. Steam curling off a chai glass on the workbench
3. Pigeon lands on parapet, pecks twice, flies off (every 18 sec)
4. Cassette tape reels spinning when Zone 1's deck is in frame
5. CRT scanlines drifting on every TV — subtle, not gimmicky
6. A passing cyclist silhouette across Zone 2's deep background (once per minute)
7. Tubelight flicker on first entering a zone — stabilizes after 1 sec
8. Dust motes catching rim light in Zones 1 and 4 (never in Zone 3 — that's "clean trust")

---

<a name="12-anti-patterns"></a>
## 12. ANTI-PATTERNS — NEVER DO THIS

1. **No Holi color-throw explosions.** That's Indian-ness foreigners cosplay. We're after the Indian-ness Indians lived.
2. **No Devanagari in Comic-Sans-adjacent or Bollywood-poster stylized fonts.** Clean Mukta/Hind only.
3. **No elephants, no Taj Mahal, no rickshaws as set dressing.** Lazy shorthand.
4. **No om symbols, lotus chakras, "spiritual India" mysticism.** This is a working portfolio, not an incense ad.
5. **No saturated neon. No vaporwave purple/cyan.** Our palette is sun-bleached, not screen-burned.
6. **No glitch effects on the CRTs.** They display crisp 1996 broadcast. Reverence, not irony.
7. **No "Namaste" copy, no "chai-and-code" jokes.** No pandering to western gaze or desi-meme gaze.
8. **No anti-aliased pixel art.** Every pixel intentional and crisp. Sub-pixel rendering is a crime.

---

<a name="13-shareability-hooks"></a>
## 13. SHAREABILITY HOOKS — SCREENSHOT MOMENTS

5 designed-to-be-shared moments. Each is a free distribution channel.

1. **The Terrace Wide Shot (Zone 1):** Golden-hour rim light, character silhouetted against gradient sky, kite on antenna. → Desktop wallpaper screenshot.
2. **The CRT Wall (Zone 2):** All 9+ TVs playing different cuts at once. → Founders GIF this.
3. **The Painted Wall (Zone 3):** Single painterly horizontal mural with the 3 trust numbers. → Designers repost for the craft.
4. **The PCO Booth at Night (Zone 4):** Single bulb, moth, deep teal — pure mood. → Twitter banner material.
5. **The Loader Mandala:** 2-second loop GIF of the DD-style ident resolving. → Brand-people save to inspiration folders.

---

<a name="14-technical-architecture"></a>
## 14. TECHNICAL ARCHITECTURE (PHASER)

### Project structure

```
D:\portfolio website\
├── .github/workflows/deploy.yml      # Pages CI on main push
├── public/
│   ├── CNAME                          # "bhavesh.me"
│   ├── favicon.ico
│   ├── og.png                         # 1200x630 static OG card
│   └── pitch/
│       └── index.html                 # the /pitch escape hatch (static)
├── src/
│   ├── main.js                        # Phaser.Game config, scene registry
│   ├── index.html                     # canvas mount + mobile gate div
│   ├── style.css                      # body bg, modal overlay
│   ├── config/
│   │   ├── gameConfig.js              # width/height/physics consts
│   │   └── zones.js                   # zone metadata
│   ├── scenes/
│   │   ├── BootScene.js               # font + 1 logo only
│   │   ├── PreloadScene.js            # global atlas + audio, progress bar
│   │   ├── WorldScene.js              # ONE world scene, all 4 zones
│   │   ├── UIScene.js                 # mute btn, hint text, zone label
│   │   └── ModalScene.js              # transparent overlay
│   ├── systems/
│   │   ├── PlayerController.js
│   │   ├── InteractableObject.js
│   │   ├── ParallaxManager.js
│   │   ├── AudioBus.js                # Howler wrapper
│   │   └── ModalBridge.js             # DOM ↔ Phaser pause/resume
│   ├── interactables/
│   │   ├── CRTTv.js                   # YouTube short modal
│   │   ├── SaferenaTerminal.js        # iframe modal (Zone 2 easter egg)
│   │   ├── BoothReceiver.js           # WhatsApp deeplink
│   │   └── BoothNotebook.js           # mailto: deeplink
│   └── assets/
│       ├── atlases/
│       │   ├── player.png + .json
│       │   └── world.png + .json
│       ├── bg/                        # per-zone parallax (3 layers × 4 zones)
│       ├── audio/
│       │   ├── loop_8bit.webm + .mp3
│       │   └── sfx_sprite.webm + .json
│       └── fonts/VT323.woff2
├── vite.config.js                     # base: '/', assetsInlineLimit: 0
├── package.json
└── README.md
```

### Dependencies
- `phaser ^3.80`
- `howler ^2.2`
- `vite ^5`
- Dev: `vite-plugin-compression`, `texturepacker-cli` (optional)

### Scene strategy
**ONE WorldScene** for all 4 zones. Reasons:
- Player walks L→R continuously — scene swaps cause jank, asset reload, camera reset.
- Camera bounds + parallax math stay coherent.
- "Zone" is just an x-range with a label fade-in, not a scene boundary.

Scene registry: `[BootScene, PreloadScene, WorldScene, UIScene, ModalScene]`

- **BootScene** — font + loader bg (~50KB) → start PreloadScene
- **PreloadScene** — world atlas, audio sprite, all parallax bgs. Progress bar = DD mandala fill. On complete → launch WorldScene + UIScene parallel.
- **WorldScene** — builds tilemap-free world from `zones.js`. Ticks player + parallax.
- **UIScene** — `scene.launch`'d alongside; never pauses. Mute btn, zone-name toast, "Skip the game" link. `setScrollFactor(0)`.
- **ModalScene** — launched with `{ type, payload }`. Pauses WorldScene, ducks audio. Renders semi-transparent rect + delegates iframe to DOM.

### World scrolling
**Single-image parallax + camera follow. NO tilemaps.** Tilemaps are for repeating-tile platformers. Hand-crafted illustrated zones will fight tilemaps for 3 days.

- World width: ~10,000px (each zone ~2,500px × 4 zones)
- Camera viewport: 1280×720
- `cameras.main.setBounds(0, 0, 10000, 720)`
- `cameras.main.startFollow(player, true, 0.1, 0.1)`
- Physics world bounds same as camera bounds

Parallax layers per zone:

| Layer | scrollFactor | Content |
|---|---|---|
| Far | 0.2 | Sky, distant skyline |
| Mid | 0.5 | Buildings, trees |
| Near | 1.0 | Ground, interactables |

`TileSprite` for repeating far layers (sky). Static `Image` with `setScrollFactor()` for mid/near. Player clamped via arcade physics body — no manual clamp.

### Character system
- Sprite sheet: 64×64 frames, atlas (TexturePacker), NOT strip
- Animations:
  - `idle` — 4 frames @ 6fps
  - `walk` — 8 frames @ 12fps, use `setFlipX` for left (don't duplicate)
  - `interact` — 6 frames @ 10fps, no repeat
- Physics: **Arcade** (not Matter). Body ~40×60, offset to feet.
- Input: arrow + WASD via `input.keyboard.addKeys`. Click-to-walk: on background `pointerdown`, store `targetX`, walk until `|player.x - targetX| < 5`.

### Interactable system
Base class extending `Phaser.GameObjects.Sprite`. Hover scale tween, pointerdown → `activate()`. Subclasses override.

Glow on proximity = setTint pulse tween (cheap, no shaders).

### Modal / iframe overlay
**HTML DOM overlay, NOT Phaser-native.** Iframes can't render inside canvas.

- Sibling `<div id="modal-root">` absolutely positioned over canvas
- ModalBridge: pause WorldScene + duck audio + inject template
- YouTube: `youtube-nocookie.com/embed/{id}?autoplay=1`
- Saferena: `<iframe src="https://saferena.vercel.app" loading="lazy">` inside CSS "CRT bezel" PNG frame
- Esc + click-outside both close

### Asset loading
**Target: <1.8MB gz initial.** Phaser itself ~1.1MB min+gz → ~700KB budget for your assets upfront.

- BootScene: font + 1 logo (~80KB)
- PreloadScene: player atlas (~150KB), zone 1+2 bgs (~250KB), audio loop intro 5s (~80KB)
- Lazy-load zones 3–4 when player crosses x-thresholds
- TexturePacker → single `world.png` atlas for all static props (1 draw call)
- WebP for backgrounds, PNG only when alpha-AA needed
- Squoosh CLI all images

### Audio
**Howler.js, NOT Phaser audio.** Howler handles autoplay-unlock + format fallback + sprite seeking better. +7KB.

- Mute state in `localStorage.bhv_muted`
- ONE loop throughout — no crossfade (Day 28 polish you won't reach)
- Defaults: 0.3 music, 0.6 SFX
- **Start muted-by-default** on first visit (dodges autoplay penalty + respects users)

### Performance budget
- FPS: 60 desktop (`fps: { target: 60 }`)
- TTI on Indian 4G (~5 Mbps): ≤4s realistic, 3s aspirational
- Texture memory: <16MP total (one 4096² atlas max)
- Draw calls: ≤30/frame
- Lazy threshold: load next zone's assets when player enters previous zone's last 25%

### Deploy pipeline

```yaml
# .github/workflows/deploy.yml
on: { push: { branches: [main] } }
permissions: { pages: write, id-token: write }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci && npm run build
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: github-pages
    steps: [{ uses: actions/deploy-pages@v4 }]
```

**DNS:** Namecheap nameservers → Cloudflare. CF: A records `@` → 185.199.108.153/109/110/111. CNAME `www` → `bhaveshxxx.github.io`. CF SSL "Full". `public/CNAME` contains `bhavesh.me`. Repo Pages settings → Enforce HTTPS. Build: `npm run build`. Output: `dist`.

**Skip Cloudflare initially** — Pages gives free HTTPS directly. Add CF only if you need analytics/cache headers later.

### Analytics + SEO
- **Plausible** (1KB script, no cookie banner). $9/mo or self-host. Broke? **Cloudflare Web Analytics** — free, cookieless.
- OG: **static `og.png` 1200×630** designed once in Figma. Per-page canvas rendering = over-engineering.
- `<head>`: description, OG tags, Twitter `summary_large_image`, Schema.org `Person` JSON-LD with `jobTitle: "Video Editor & AI Engineer"`, `sameAs: [github, linkedin, lichess]`.

### Mobile strategy
**Desktop-only gate.** Detect `window.innerWidth < 900 || /Mobi/i.test(navigator.userAgent)` → render full-screen DOM (no Phaser boot) with:
- 15-second autoplay-muted MP4 trailer of the world
- Tagline + logo strip
- WhatsApp + email CTAs
- "Open on desktop for the full experience"

Reasoning: Full responsive port = 7+ days of touch UX. You have 30 days. D2C founders pitch decks on laptops. Mobile gate ships in 4 hours and converts equally well for the CTA goal.

---

<a name="15-the-pitch-escape-hatch"></a>
## 15. THE `/pitch` ESCAPE HATCH

**This ships FIRST. Day 7. Income-generating from Day 8.**

`bhavesh.me/pitch` — static page, sub-2-sec load, mobile-first. The page you DM to founders.

### Structure
```
[Hero]
  Tagline: "I edit founder shorts that don't look like founder shorts."
  WhatsApp button (primary)
  30-sec showreel embed (autoplay muted)

[Logo strip — Padhle, Vedantu, Truemeds — greyscale]

[6 best shorts in 2×3 grid, autoplay muted]
  Each with 1-line caption: "Padhle — 4.2M subs — edited 80+ shorts, avg 200k views"

[The Turnaround band — 3 numbers]
  24h first cut · 2 revisions · Async-first

[Pricing band]
  "Shorts editing from ₹8,000/video. Retainers from ₹60,000/month."

[CTA — WhatsApp pill repeated]
  + Download CV (PDF, one page) button

[Tiny footer — "Also ship AI tools (Saferena ↗)"]
```

### Also build `bhavesh.me/work`
Just the videos. No fluff. For the founder who texts "send me your reel" at 1am.

---

<a name="16-cta-pricing-og"></a>
## 16. CTA, PRICING, OG IMAGE

### CTA — WhatsApp direct
NOT Calendly. NOT form. **Indian D2C founders close on WhatsApp.** Calendly asks for calendar commitment to a 19yo they've never met. Friction.

**WhatsApp deeplink pre-fill:**
```
"Hey Bhavesh — saw bhavesh.me. I run [brand]. Looking at shorts editing
 for our founder content. Got a sec?"
```
The `[brand]` blank is intentional — forces one-character typing = micro-commitment without friction.

**Public SLA under CTA:**
> "I reply within 4 hours, 9am–11pm IST."

Don't promise instant. Promise something you'll actually hit while editing 6 hours/day. **Missed SLAs kill trust faster than slow SLAs.**

**Secondary smaller CTA:** "Or email bhavesh@bhavesh.me" — for the founder who hates WhatsApp-with-strangers.

### Pricing — SHOWN
> **"Shorts editing from ₹8,000/video. Retainers from ₹60,000/month."**

Hidden pricing filters OUT serious buyers and filters IN time-wasters.
A starting price:
1. Qualifies the buyer instantly
2. Anchors UP — when they see ₹60k/mo, the ₹40k counter feels generous to YOU
3. Signals you're not desperate

**Anchor at the aspirational price, NOT the current one.** Highest gig today = ₹5k/video? Write ₹8k. The site is for the NEXT tier of buyer, not the last one.

### OG image (1200×630)
- **Left 60%:** single freeze-frame from your best Padhle short — high contrast, recognizable face, large text overlay visible
- **Right 40%:** black background. White text: *"Bhavesh — Shorts editor. Padhle. Vedantu. Truemeds."* Below: *"bhavesh.me"*. Tiny pixel-art chess piece in corner as signature.

**Do NOT put your face on the OG.** Put your WORK on the OG. Founders share this in their team's Slack — work has to be the hook.

**Test on WhatsApp Web before launch.** WhatsApp crops differently than Twitter.

---

<a name="17-30-day-build-plan"></a>
## 17. 30-DAY BUILD PLAN (REVISED)

| Week | Dates | Deliverable | Status check |
|---|---|---|---|
| **W1** | Jun 6–12 | **`/pitch` page LIVE at bhavesh.me/pitch.** Phaser skeleton in repo. | Jun 12: Can you DM a founder a link that converts? |
| **W2** | Jun 13–19 | Zone 1 (Origin) + Zone 2 (Editing Floor) playable with real assets | Jun 19: Founder can play through 2 zones |
| **W3** | Jun 20–26 | Zone 3 (Turnaround) + Zone 4 (Booth) + Saferena easter egg | Jun 26: Full 4-zone walkthrough works |
| **W4** | Jun 27–Jul 5 | Polish: audio, OG, mobile gate, analytics, easter eggs, perf pass | Jul 5: SHIPS publicly |

### Critical sequence change
Original plan: build game first, ship Jul 5, start outreach Jul 6.
**Revised plan:** ship `/pitch` Jun 12, start outreach Jun 13 using `/pitch` link, build game in parallel.

**Why:** A founder reply on Jun 14 → ₹60k retainer signed Jun 25 → portfolio site has paid for itself BEFORE it ships.

---

<a name="18-week-1-day-by-day"></a>
## 18. WEEK 1 — DAY BY DAY

### Day 1 (Sat Jun 6) — Skeleton + `/pitch` start
- `npm create vite@latest "D:\portfolio website" --template vanilla`
- Install: `phaser howler`
- `git init`, push to GitHub repo `bhavesh-portfolio`
- Add `.github/workflows/deploy.yml` (template above)
- Add `public/CNAME` with `bhavesh.me`
- Activate Namecheap free `.me` domain from the GitHub Pack → point to GitHub Pages
- Deploy "Hello World" — verify bhavesh.me serves it
- **Start `/pitch` HTML** — hero + logo strip + WhatsApp pill (no styling yet)

**Output:** Live blank canvas at bhavesh.me, `/pitch` shell deployed

### Day 2 (Sun Jun 7) — `/pitch` finish + outreach DMs
- Finish `/pitch` styling — Bazaar-Wave palette but static HTML/CSS, no Phaser
- Embed 6 best shorts (you owe URLs)
- Pricing band, CV download
- **SHIP `/pitch` publicly tonight**
- **Send 5 upmarket outreach DMs using `/pitch` link** (the original Sunday commitment)

**Output:** `bhavesh.me/pitch` live + 5 DMs sent

### Day 3 (Mon Jun 8) — Player + movement
- Placeholder sprite (itch.io free pixel asset pack)
- `PlayerController` with idle/walk anims + arrow keys + arcade physics
- Flat ground, blank world

**Output:** Square character walks across blank screen

### Day 4 (Tue Jun 9) — Camera + parallax
- 3 placeholder color-gradient layers as `TileSprite`
- `scrollFactor` per layer
- Camera bounds 10,000px, `startFollow`

**Output:** Walking scrolls world, parallax visible

### Day 5 (Wed Jun 10) — Zone scaffolding + InteractableObject
- Build base class
- Drop 4 colored rectangles at zone x-positions as placeholder interactables
- Hover scale, click `console.log`

**Output:** Clickable props in world

### Day 6 (Thu Jun 11) — ModalScene + DOM bridge
- ModalBridge with YouTube + iframe templates
- Wire ONE CRT to open a real YouTube short
- Esc/click-outside close, pause WorldScene

**Output:** Working modal with real content

### Day 7 (Fri Jun 12) — UIScene + AudioBus + asset pipeline rehearsal
- Mute button (top-right, fixed in UIScene)
- Zone-name toast on entry
- Howler loop + localStorage mute persistence
- Generate Zone 1 in Midjourney, clean ONE prop in Aseprite, run through TexturePacker, swap a placeholder
- **CHECKPOINT MEETING WITH YOURSELF Saturday morning**

**Output:** Full UX shell + one real asset in-game + pipeline confidence

### Days 8–24 — Content
Ship one zone every 3 days. Order: Origin → Editing Floor → Turnaround → Booth.

### Days 25–28 — Easter eggs + Saferena embed + polish
### Days 29–30 — Perf pass + mobile gate + deploy hardening

---

<a name="19-kill-switches"></a>
## 19. KILL SWITCHES + SCOPE CUTS

**Pre-decided cuts (so you don't lie to yourself on Day 22):**

| If behind by Day | Cut |
|---|---|
| Day 12 | Audio reduced to ONE loop. No SFX. |
| Day 15 | Zone 3 (Turnaround) becomes a static HTML panel, NOT a Phaser zone. Character walks into a wall and a div overlay shows the 3 numbers. |
| Day 20 | Mobile gate becomes a single text page: "Open on desktop." No trailer video. |
| Day 22 | Cut Zone 1 OR Zone 4. Origin is more important than Booth. Booth becomes a final modal trigger at end of Zone 3. |
| Day 25 | Saferena easter egg killed. One-line mention in About only. |
| Day 28 | Ship without Easter eggs (chess piece, etc). Polish over perks. |

**Hard rules:**
1. Morning DSA 6:15–7:45 stays sacred. Portfolio happens AFTER. Miss morning → no portfolio that evening.
2. Vedantu freelance stays. Income doesn't pause.
3. 5 outreach DMs/week stays. Portfolio doesn't replace outreach — it's the asset outreach SENDS people to.
4. Saturday weekly review: what shipped, what didn't, what to cut.
5. No new ideas mid-build. Park in `D:\for chat\ideas\parking_lot.md`.

---

<a name="20-first-10-outreach-dms"></a>
## 20. FIRST 10 OUTREACH DMs (STARTING JUN 13)

**Tracking metric:** REPLY rate, not booking rate. Target 30% reply rate. Under 15% = message or site is broken.

**DM template (Instagram/Twitter):**
```
"Hey [name] — been watching [specific recent video/post, name it].
 Edit on the [specific element — captions, cut at 0:08, B-roll choice] caught me.
 I edit shorts for Padhle (Akshay's channel) and Vedantu.
 Built a quick site — bhavesh.me/pitch.
 Not pitching — just wanted you to see it.
 If shorts editing's ever on your radar, I'm around."
```

Specificity in line 1 (named video + named edit choice) is the ONLY thing that distinguishes you from the 40 other DMs they got this week.

### 5 first targets (real accounts)
1. **Aman Gupta (boAt)** — DM the team handle, his team manages content
2. **Ghazal Alagh (Mamaearth)** — actively posts founder content, smaller team
3. **Revant Bhate (Mosaic Wellness / Man Matters)** — D2C, posts on LinkedIn, exact ICP
4. **Arjun Vaidya (V3 Ventures, ex-Dr. Vaidya's)** — D2C investor, network multiplier
5. **Ishan Sharma / Raj Shamani's editor network** — DM the EDITORS not founders. Editor-to-editor referrals close 3× faster than cold founder DMs.

### Sleeper picks (lower volume, higher conversion)
- Devaiah Bopanna (creative director, ex-AIB)
- Tanmay Bhat's team
- Nikhil Kamath's Beyond Beta team

---

<a name="21-top-traps"></a>
## 21. TOP TRAPS

### Technical
1. **Audio autoplay blocked.** Browsers block sound until user gesture. Don't start music in `BootScene.create()` — start on first `pointerdown` OR first mute-toggle click. Test in incognito Chrome.
2. **Sprite atlas regeneration breaks on every art tweak.** Set up TexturePacker CLI in `npm run atlas` Day 1. Don't hand-edit atlas JSON — ever.
3. **iframe + canvas z-index war.** Set `#modal-root` to `position: fixed; z-index: 10000` and canvas to `z-index: 1`. Test with iframe modal early.
4. **GitHub Pages base path.** Custom domain → `base: '/'` in vite.config + CNAME deploys with artifact. Verify with hard-refresh after first deploy.
5. **LeetCode API has no public official endpoint** — irrelevant since we killed the LeetCode terminal. Don't add it back.

### Strategic
6. **Building game before `/pitch`.** Don't. `/pitch` ships Day 7. Game ships Day 30. Income starts before game ships.
7. **Saferena creep.** Every time you're tempted to "make Saferena bigger" — STOP. It's a footnote. Buyer critique was clear.
8. **Adding zones back.** "The Process" stays dead. "The Turnaround" replaces it. Don't bring back craft-display in week 3 when you're behind.
9. **Polishing instead of shipping.** Day 30 ships even if rough. Day 60 perfect = after placement season starts = useless.
10. **Buying assets you don't use.** AI generation first. Fiverr ONLY if AI clearly fails. Aseprite license ($20) OK. NOTHING ELSE.

---

<a name="22-uncomfortable-questions"></a>
## 22. THE UNCOMFORTABLE QUESTIONS

Three questions. Don't answer me — answer yourself.

**Q1.** You're spending weeks building a Robby-Leonardi site to win clients who, statistically, will hire you off a 30-second WhatsApp showreel before they ever load the game. **Why are you building the game first instead of the `/pitch` page that closes deals starting Monday?**

(Answer baked into this doc: `/pitch` ships Day 7. The game is the second deliverable, not the first. Don't reverse this on Day 3.)

**Q2.** "30 days or whatever it takes" is the same sentence shape as "I'll do it but not now, which I don't think will happen" from May 26. You have: Vedantu (paid) + DSA morning (placement) + 5 outreach DMs/week (income) + Prime AI/ML + this portfolio. That's 5 active. You historically execute 2 well. **Which two does the portfolio displace, and are you okay with that displacement for 30 days?**

(My read: portfolio displaces Prime AI/ML for 30 days, AND displaces the "AI tool building" bet entirely. That's an honest answer. If your answer is "nothing gets cut" — this build dies by Day 14.)

**Q3.** You said 30 days. Which 2 of the 4 zones are you willing to cut on Day 22 if you're behind — **and have you decided that now, or are you going to lie to yourself about it on Day 22?**

(Decided in §19. Re-read it. Save yourself the Day 22 negotiation.)

---

## APPENDIX A — ASSETS YOU OWE BY DAY 13

- 6 best Padhle short URLs (public YouTube)
- 6 best Vedantu short URLs (public YouTube — Tamil + Telugu)
- Confirmation of attribution permission from Akshay (Padhle) — even a WhatsApp screenshot
- A high-quality logo PNG for: Padhle, Vedantu, Truemeds (greyscale-able)
- Real numbers: total shorts edited (round down), collective views (round down)
- WhatsApp number you want the deeplink to use (or burner)

## APPENDIX B — TOOLS / SUBSCRIPTIONS

| Need | Tool | Cost | From |
|---|---|---|---|
| Domain | bhavesh.me | FREE 1yr | Namecheap (GitHub Pack) |
| Hosting | GitHub Pages | FREE | GitHub Pack |
| IDE | WebStorm / VS Code | FREE | JetBrains Pack (or VSC) |
| Pixel cleanup | Aseprite | $20 once | Steam |
| AI background gen | Midjourney / Sora | ~$10–30/mo | Personal |
| AI sprite consistency | Scenario.gg or Layer.ai | Trial | Personal |
| Atlas packing | TexturePacker CLI | FREE tier | texturepacker.com |
| Image compression | Squoosh CLI | FREE | Google |
| Analytics | Plausible OR Cloudflare Web Analytics | FREE (CF) | CF |
| Font hosting | Google Fonts | FREE | Google |
| Audio loop | itch.io free 8-bit loop OR commission | FREE–₹500 | itch.io |

Total cash burn for 30-day build: **<₹3,000**. Most of it is one Aseprite license + one MJ month.

---

## APPENDIX C — DAILY EXECUTION CHECKLIST (PRINT THIS)

```
[ ] Morning DSA 6:15–7:45      ← non-negotiable
[ ] Today's portfolio task      ← per §18
[ ] 1+ outreach DM (W2+)        ← starts Jun 13
[ ] Vedantu queue cleared        ← income
[ ] Aseprite/MJ time-boxed ≤90min ← anti-tool-rabbit-hole
[ ] Commit + push tonight       ← green graph + deploy
```

If 3+ of these are unchecked at 11pm → tomorrow is a reset day, not a "catch up" day. Catch-up days are the lie that compounds.

---

**END OF DESIGN DOC v1.0 — 2026-06-06**

Next file to write: `README.md` for the repo with the Day 1 commands.
When you wake up, the move is: open this file, read §0 (Strategic Reframe), then start Day 1 (§18). Don't open Midjourney yet. Don't open Phaser docs yet. First command: `npm create vite@latest`.
