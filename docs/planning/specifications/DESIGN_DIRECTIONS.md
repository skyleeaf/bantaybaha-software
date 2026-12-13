# BantayBaha — Three Redesign Directions

**Status:** Proposal. None of these replace the current interface yet.
**Scope:** Browser-based public map, road detail, reporter, researcher, and administrator views.
**Prepared:** 11 December 2026.

The current frontend is a warm paper-and-teal civic editorial system: Bricolage
Grotesque, Instrument Sans, IBM Plex Mono, hairline rules, 6 px cards. It is
coherent and readable, but it sits close to a recognizable studio-dashboard
look. The three directions below are deliberately orthogonal to it and to each
other. They are complete art directions, not color swaps.

Every direction keeps the project's non-negotiables:

- The **Historical Storm Replay Simulation Mode** banner appears on every route.
- MMDA bands remain semantic: green `< 15 cm`, amber `15–40 cm`, red `> 40 cm`,
  gray `Unavailable`. Color is never the only carrier; a label and a value
  always accompany it.
- No fabricated depth, forecast, MAE, RMSE, pinball loss, or coverage value.
  Empty and warm-up states stay explicit.
- Community reports stay visually separate from numerical forecasts.
- 44 px minimum targets, 16 px page gutters at 390 px, no page-level horizontal
  scroll, and legible charts at 320 px.
- Browser only. No native shell, no device APIs, no SMS or push.

---

## Direction 1 — Staff Gauge

**Metaphor:** the painted river gauge, not the dashboard.

A staff gauge is the physical object a hydrologist reads at the riverbank: a
vertical ruler with a waterline. This direction makes that object the interface.
Depth is always read against a scale, so the user learns the MMDA bands spatially
instead of decoding a colored badge.

### Audience and job

Residents and commuters who want one number and its position on a familiar
scale; researchers who want the same scale to carry the replay history and the
forecast ladder.

### Palette

| Token | Value | Use |
| --- | --- | --- |
| Enamel | `#F5F7F4` | Page ground |
| Gauge ink | `#0C2B33` | Text, rules, structure |
| Tullahan olive | `#5C6B52` | Secondary text, method notes |
| Signal green | `#16734A` | `< 15 cm` |
| Signal amber | `#B26A00` | `15–40 cm` |
| Signal red | `#B3261E` | `> 40 cm` |
| Signal gray | `#78817D` | Unavailable |
| Hazard orange | `#E4572E` | Simulation banner only |

The palette is cool enamel and ink with one warm hazard accent. It is not a dark
console, not cream-and-serif, and not a SaaS card kit.

### Type

- **Archivo** for interface text, headings, and numerals. Its tabular figures
  are the protagonist.
- **Archivo Narrow** for tick labels and compact metadata.
- No monospace as decoration. Numbers carry the technical voice.

### Layout

Desktop: a persistent 72 px staff gauge runs down the left edge of the content
area, marked `0 / 15 / 40 / 60 cm`. The selected corridor's waterline is a
horizontal rule that meets the rail at the current depth. The content grid aligns
to the gauge ticks. Corridor A and B are two read-out blocks above a depth
profile.

```
┌──────────────────────────────────────────────────────────────┐
│ SIMULATION BANNER                                            │
├────┬─────────────────────────────────────────────────────────┤
│ cm │  ROAD A  22.6 cm  CAUTION       ROAD B  47.1 cm  STOP   │
│ 60 │  ─────────────────────────────────────────────────────  │
│    │  depth profile over the MMDA bands                      │
│ 40 │  ┌───────────────────────┐  ┌────────────────────────┐  │
│    │  │ 15 / 30 / 45 / 60 min │  │ reading log            │  │
│ 15 │  │ forecast ladder       │  │                        │  │
│  0 │  └───────────────────────┘  └────────────────────────┘  │
└────┴─────────────────────────────────────────────────────────┘
```

Mobile: the rail rotates into a 64 px horizontal gauge pinned under the header.
The current depth marker is a vertical needle on that strip. The page scrolls
beneath it; the gauge stays visible while the user reads the forecast.

```
┌──────────────────────┐
│ SIMULATION           │
├──────────────────────┤
│ BantayBaha      Menu │
├──────────────────────┤
│ ROAD A ▸ 22.6 cm     │
│ 0──15──40──60        │
│ CAUTION              │
│ forecast ladder      │
├──────────────────────┤
│ Map  Roads  Report   │
└──────────────────────┘
```

### Components

- **Gauge rail:** tick marks, band fills at low opacity, current needle.
- **Read-out block:** depth in 48–72 px Archivo, band word, trend delta,
  scenario timestamp.
- **Forecast ladder:** four rungs aligned to the same vertical scale as the
  gauge, so `+60 min` is visibly higher or lower than the current waterline.
- **Reading log:** a compact table of minute readings using the same scale.
- **Corridor switch:** two physical tabs labeled `A` and `B`, not cards.

### Motion

The needle settles once on first paint. The forecast ladder's rungs draw their
length once. Hovering a rung raises its label 1 px. No scroll-triggered fades, no
parallax.

### Mobile behavior

- Corridor A/B switch is a two-position segmented control at the top of the
  gauge, reachable with one thumb.
- The forecast is a vertical ladder, not a wide chart.
- The map is a secondary tab; it is not the first screen.
- The bottom bar carries Map, Roads, and the role destination.

### Retention mechanics

- One number and its place on a scale answer the question immediately.
- A `since the last issue` delta tells the user whether the road is getting
  worse.
- The gauge is always visible, so returning users re-read it in one glance.

### Risks

- The rail costs horizontal space on desktop; use a compact rail on the
  researcher and admin pages.
- A vertical scale is unusual for a web dashboard and needs a short first-run
  label: "Read the line against the centimetre scale."

---

## Direction 2 — Barangay Signage

**Metaphor:** the signs people already read — MMDA road signs, barangay hall
notice boards, jeepney route boards.

This direction is loud where the current design is quiet. It uses flat color
fields, heavy rules, route strips, arrows, and one enormous status word. It is
not a newspaper broadsheet; it is civic wayfinding. The job is comprehension in
sunlight, at arm's length, by a resident who is not a hydrologist.

### Audience and job

The 30 Barangay Marulas beta participants: residents, local commuters, and
motorists. The primary job is "can I take this road, and what should I do?"
The researcher and administrator views inherit the same signage grammar in a
quieter operations variant.

### Palette

| Token | Value | Use |
| --- | --- | --- |
| Sign white | `#FFFDF7` | Page ground |
| Sign blue | `#0057B8` | Primary actions, route strip |
| Sign yellow | `#FFC400` | Attention field; black text only |
| Alert orange | `#F04E23` | Hazard stripe and destructive action |
| Asphalt | `#16191C` | Text, rules |
| Signal green | `#16734A` | `< 15 cm` |
| Signal amber | `#B26A00` | `15–40 cm` |
| Signal red | `#B3261E` | `> 40 cm` |
| Signal gray | `#78817D` | Unavailable |

Yellow is never used for body text or small labels. On yellow, text is asphalt.
No gradients, no glass, no soft shadows; signs are flat.

### Type

- **Barlow Condensed** for the status word, route names, and section signs.
- **Barlow** for body copy, forms, and tables.
- Numerals in Barlow SemiBold, tabular.
- The condensed face is the signage voice. It is not a display serif and not a
  mono-label system.

### Layout

Desktop: a transit-board composition. A left route strip lists `A` and `B` as
stops. The right board carries the selected corridor's status slab, one plain
instruction, and a row of sign panels for depth, trend, forecast, and
observations.

```
┌──────────────────────────────────────────────────────────────┐
│ SIMULATION BANNER                                            │
├──────────────────────────────────────────────────────────────┤
│ A  MACARTHUR HWY        │  CAUTION                           │
│ ─────────────────────── │  Light vehicles: avoid            │
│ B  TULLAHAN RIVERSIDE   │  22.6 cm · rising 0.6 / 15 min     │
│    route strip          │  [ See forecasts ]  [ Report ]    │
├─────────────────────────┴───────────────────────────────────┤
│ DEPTH / TREND / FORECAST / OBSERVATIONS — sign panels        │
└──────────────────────────────────────────────────────────────┘
```

Mobile: a vertical sign stack. The first screen is the answer, not the hero.

```
┌──────────────────────┐
│ SIMULATION           │
├──────────────────────┤
│ [A] [B] route strip  │
│ CAUTION              │
│ 22.6 cm              │
│ Light vehicles:      │
│ avoid this stretch   │
│ [ See forecasts ]    │
│ [ Report what you see]│
├──────────────────────┤
│ Map Roads Report     │
└──────────────────────┘
```

### Components

- **Status slab:** 64–96 px condensed word on a band-colored field; black or
  white text chosen by contrast, not by hue alone.
- **Route strip:** A/B stops with a line, a direction arrow, and the current
  depth. It behaves like a transit map, not a card list.
- **Instruction line:** one actionable sentence derived from the band and the
  selected vehicle class ("Motorcycles: passable"; "Light vehicles: avoid").
- **Sign panels:** flat white panels with 2 px asphalt rules; no rounded cards.
- **Forecast timetable:** rows like a bus timetable (`+15 / +30 / +45 / +60`),
  with the median and the 10–90 band as a printed range, not a floating chart.
- **Report stamp:** `PENDING / APPROVED / REJECTED / WITHDRAWN` as a stamped
  block, deliberately unlike the forecast panels.
- **Moderation clipboard:** pending reports as a queue of paper slips with
  Approve/Reject as stamped actions.

### Motion

The status slab flips once when the band changes. The route strip's active stop
gets a 2 px offset. Hover on a sign panel adds a hard 2 px asphalt offset; it
looks pressed, not lifted. Everything rests under reduced motion.

### Mobile behavior

- The status word, depth, and instruction fit above the fold at 390 px.
- A/B is a two-stop strip, not a dropdown.
- The primary action is full width and thumb-reachable; the bottom bar carries
  Map, Roads, and the role destination.
- Tables become sign slips, never sideways scrolls.
- The simulation banner is a compact top strip with the full sentence.

### Retention mechanics

- Plain-language instruction beats a chart for a first-time resident.
- The route strip keeps both corridors one tap away.
- A "last approved observation" line gives the page a human pulse without
  mixing it into the forecast numbers.
- The status word is memorable and repeatable in conversation.

### Risks

- Saturated yellow and blue can overpower charts; charts live on white panels
  and use signal colors only in the data.
- Yellow demands black text and 4.5:1 contrast; never white on yellow.
- The researcher view must be a quieter operations variant or the signage will
  make dense benchmark tables harder to read.

---

## Direction 3 — Hydrographic Atlas

**Metaphor:** the nautical chart and the field atlas. The map is the product.

This direction starts from the fact that the subject is two road corridors on a
map beside a river. Nautical charts already have a visual language for water,
land, hazards, and measurement: buff land, cyan water, magenta hazards, fine
contours, figure numbers, and marginal notes. The interface becomes a chart with
data plates pinned to it.

### Audience and job

Researchers and administrators who work spatially, and residents who navigate
by landmark ("the road by the river"). The job is to see where the water is and
scrub through the storm.

### Palette

| Token | Value | Use |
| --- | --- | --- |
| Chart white | `#F4F7F6` | Page ground |
| Deep water | `#0E3B43` | Text, structure |
| Hydro cyan | `#7FC8CE` | Water fills, secondary surfaces |
| Land buff | `#E7DFC9` | Map land, plate backgrounds |
| Hazard magenta | `#B02A5B` | Chart hazard notation, not MMDA red |
| Signal green | `#1B7F5A` | `< 15 cm` |
| Signal amber | `#B26A00` | `15–40 cm` |
| Signal red | `#B3261E` | `> 40 cm` |
| Signal gray | `#7C8783` | Unavailable |

Magenta is reserved for non-MMDA chart notation (river labels, contour notes) so
it cannot be confused with the red passability band.

### Type

- **Overpass** for interface text, headings, and controls. It was designed for
  map labels and descends from Highway Gothic, so it belongs to this subject.
- **Overpass Mono** only for coordinates, timestamps, and figure numbers —
  functional use, not a decorative mono label on every section.
- A serif italic (for example, **Newsreader Italic**) for water-body names such
  as *Tullahan River*. This is the single italic moment.

### Layout

Desktop: a full-bleed map occupies roughly 70% of the width; a right rail holds
chart plates for the selected corridor. A replay scrubber runs along the bottom
edge of the map. The simulation banner remains a top strip.

```
┌──────────────────────────────────────────────────────────────┐
│ SIMULATION BANNER                                            │
├───────────────────────────────────────────┬──────────────────┤
│                                           │ PLATE 1          │
│            FULL-BLEED MAP                 │ Road A           │
│      A ──────  22.6 cm                    │ 22.6 cm CAUTION  │
│      B ──────  47.1 cm                    │ cross-section    │
│                                           │ tide table       │
│  ── replay scrubber ──────────────────    │ observations     │
└───────────────────────────────────────────┴──────────────────┘
```

Mobile: map-first with a draggable bottom sheet. The map is about 45% of the
viewport height. The sheet has three snap points: peek (status word + depth),
half (cross-section + tide table), full (method + observations). This is the
mobile pattern people already know from maps, and it keeps the spatial context
visible while reading numbers.

```
┌──────────────────────┐
│ SIMULATION           │
├──────────────────────┤
│                      │
│      MAP 45vh        │
│   A ──  B ──        │
│                      │
├──────────────────────┤
│ ═══ sheet handle     │
│ Road A  22.6 CAUTION │
│ cross-section        │
│ tide table           │
└──────────────────────┘
```

### Components

- **Map plates:** white or buff plates with a 1 px deep-water rule, anchored to
  the grid, never floating mid-map without an anchor.
- **Cross-section:** depth drawn as a slice through the road, not a line chart;
  the MMDA bands are horizontal strata.
- **Tide table:** forecast horizons as a printed table with a 10–90 range bar.
- **Replay scrubber:** a thin timeline with storm-hour ticks; dragging moves the
  scenario clock and updates the map.
- **Report flags:** small separate pins, visually distinct from depth overlays,
  never colored with the MMDA red/amber/green scale.
- **Figure numbers:** `Fig. 1`, `Fig. 2` only where the content really is a
  sequence of plates; not as decoration on every section.

### Motion

The selected corridor draws once when chosen. The bottom sheet snaps with a
short spring. The scrubber's waterline advances while the replay plays. No
scroll-linked reveals; the map is already the motion.

### Mobile behavior

- The map keeps spatial context; the sheet answers the question.
- A list toggle is mandatory for users who do not want to pan a map.
- The map must have a static fallback when tiles fail; the corridors still
  render as a schematic.
- The bottom bar is replaced by the sheet's peek state plus a small nav row, so
  the map does not lose a third of its height to two bars.

### Retention mechanics

- Spatial memory: users remember "the one by the river".
- The scrubber makes the replay tangible and gives a reason to return.
- The sheet's peek state gives the answer without leaving the map.

### Risks

- Map tiles and overlays cost performance on low-end phones; the list fallback
  is not optional.
- A draggable sheet is the most complex mobile interaction of the three
  directions; budget time for snap points, keyboard access, and reduced motion.
- The atlas voice can become decorative; every rule, contour, and figure number
  must encode something.

---

## Comparison

| Axis | Current | 1. Staff Gauge | 2. Barangay Signage | 3. Hydrographic Atlas |
| --- | --- | --- | --- | --- |
| Primary metaphor | Civic editorial dashboard | River gauge | Road sign / route board | Nautical chart |
| Ground | Warm paper | Cool enamel | Sign white + color fields | Chart white + buff land |
| Type voice | Bricolage + Instrument + mono | Archivo + Archivo Narrow | Barlow Condensed + Barlow | Overpass + one serif italic |
| Density | Medium, card-based | Low chrome, scale-led | High contrast, slab-led | Map-led, plate-based |
| First-screen answer | Hero, then map | Number on a scale | One status word + instruction | Map + peek sheet |
| Mobile nav | Header menu + new tab bar | Gauge + tab bar | Route strip + tab bar | Bottom sheet + nav row |
| Best for | Balanced demo | Measurement identity | Resident comprehension | Spatial / research work |
| Main risk | Familiar studio look | Unusual interaction | Saturation and contrast | Complexity and tile weight |

## Recommendation

For the beta cohort and the ISO/IEC 25010 **Interaction Capability** criterion,
build **Direction 2 (Barangay Signage)** for the public map and road detail.
It answers the resident's question fastest and gives the thesis a defensible,
non-template identity. Keep the researcher and administrator pages in a quieter
"Signage Ops" variant of the same system: same palette and type, flat panels,
no oversized status slab on dense tables.

If the thesis wants to foreground the measurement contribution instead, build
**Direction 3 (Hydrographic Atlas)**. It is the most distinctive and the most
spatially honest, but it carries the highest engineering risk on mobile.

**Direction 1 (Staff Gauge)** is the strongest single metaphor and the most
compact, but it asks residents to learn a new reading convention. It is a good
second-round identity after the beta if comprehension tests favor it.

Do not mix all three. Pick one for the public surface and one restrained variant
for the operations surface.

## What the current code already gives each direction

- `frontend/src/lib/flood.ts` holds the MMDA bands and the vivid/label tones.
- `PassabilityBadge`, `DepthGauge`, `Sparkline`, `ForecastFanChart`, and
  `DepthTrendChart` are direction-agnostic once their tokens are swapped.
- `MarulasMap` already renders the two GeoJSON corridors and the legend.
- The responsive work landed with this proposal is reusable across all three:
  - charts measure their container and draw at 1 user unit = 1 CSS pixel;
  - data tables become stacked record cards at `< 640 px`;
  - every interactive control is at least 44 px tall;
  - the mobile tab bar is role-aware;
  - the map legend is a two-column key on phones and a single row on desktop;
  - the simulation banner keeps its full sentence at every width;
  - fields use 16 px text so iOS does not zoom the viewport.

## Build sequence for whichever direction is chosen

1. Tokens and type: replace the `@theme` block and font links; keep the semantic
   signal colors until the direction's map and badge components pass contrast.
2. Shell: banner, header, mobile navigation, footer.
3. Public map: map/list, corridor status, community feed separation.
4. Road detail: depth profile, forecast, method, bands.
5. Role pages: reporter form, researcher console, admin moderation.
6. Verification at 1440, 1024, 768, 390, and 320: no page overflow, 44 px
   targets, chart labels legible, banner present, empty states honest.

## Anti-slop guardrails for every direction

- No gradient meshes, glass cards, floating 3D objects, emoji icons, fake
  testimonials, fabricated metrics, or stock "hero" copy.
- No violet or lavender in the product's own palette.
- No identical rounded card repeated for every block; structure must follow the
  content.
- No all-caps eyebrow above every section, no middle-dot meta strings as
  decoration, no arrow appended to every link.
- Color is never the only signal; labels and values always accompany bands.
- One type system, one radius scale, one button family per direction.
- Motion answers an action or marks a state change; it does not fade in on
  scroll.
- The simulation banner and the distinction between forecasts and community
  reports survive every redesign.
