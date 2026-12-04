# Colour vision test plates of the world

Reference for the plate families this generator can emulate. Figures are the plate types that matter to
code: what the target is drawn from, how the background is arranged, and what each family can detect.

## Quick comparison

| family | origin | introduced | target | background | detects |
| --- | --- | --- | --- | --- | --- |
| Ishihara (石原氏) | Japan, Shinobu Ishihara | 1917 | Arabic digits, tracing lines, hidden digits | random dots, two palettes | red-green only |
| Stilling | Germany, Jakob Stilling | 1877 | digits | random dots, first pseudo-isochromatic set | red-green |
| Velhagen-Broschmann | Germany | 1952 (from Stilling via Hertel 1922) | digits | random dots, higher contrast | red-green |
| HRR (Hardy-Rand-Rittler) | USA, American Optical | 1945 / 1957 | circle, cross, triangle (4 orientations) | grey dots, saturation steps | protan, deutan, tritan, tetartan |
| TMC (Tokyo Medical College) | Japan | 1954 | digits | dots | red-green, graded severity |
| 俞自萍 | China | 1958 | digits, shapes, "black map" night lights | irregular polygons, not dots | red-green + low-light |
| 汪芳润 | China | 1981 (4th ed. 2010) | digits, shapes, colour-dot line chart | pseudo-isochromatic, CIE 1931 derived | red-green + macular function |
| City University | UK, City University | 1998 (3rd ed.) | 3 spots per row, one differs | 4 rows per page | red-green, tritan |
| Farnsworth-Munsell D-15 | USA | 1947 | — (physical caps) | — | confusion axes, severity |
| Farnsworth-Munsell 100 Hue | USA | 1943 | — (physical caps) | — | fine hue discrimination |
| Waggoner (CVTME) | USA | 1994 | square, circle, star, ship, car, balloon | dots | pre-school children screening |

## What each one contributes to a generator

### Ishihara

The 38-plate International Edition is the reference. Three plate kinds:

- **Digits** — a number readable by normal vision and hidden from red-green deficiencies.
- **Tracing lines** — two coloured paths across the disc; the subject traces one. No numbers involved.
- **Hidden digits** — visible only to a deficient observer, invisible to normal vision.

Colours are chosen on the protan and deutan confusion lines. The 24-plate abridged edition covers
screening only; the 38-plate edition distinguishes protan from deutan.

### HRR

Target is a **shape**, not a digit: circle, cross, or triangle pointing one of four ways, placed top,
bottom, left or right. Background is **grey dots** so the target carries colour alone. Four saturation
levels give a severity grade. Covers tritan, which Ishihara does not.

### 俞自萍

Replaces the international round dot with **irregular polygons** (螺甸细工 style). Editions:

- 1st (1958) — 27 plates: 6 digit, 21 shape
- 2nd (1964) — 28 plates: 17 digit, 11 shape, plus 2 "black map" plates simulating night-time
  red/green signal lights
- 4th (1980) — 50 plates, more groups

The polygon background is the one visual idea no Western plate family uses.

### City University

Not a pseudo-isochromatic plate. Each plate has four rows of three coloured spots; the subject names the
spot that differs. Detection is per-row, so one plate tests several hues.

### 汪芳润

Shanghai Scientific and Technical Publishers, first edition 1981, fourth edition 2010, by 汪芳润, 钱钧
and 施錡. Plate colours were rebuilt from the CIE 1931 chromaticity diagram rather than hand-mixed inks.

Seven groups: demonstration, deficiency confirmation, colour weakness versus colour blindness, severity,
red-green type, malingering detection, and a colour-dot line chart measuring macular colour and form
sense. Extra plates cover driving applicants and children.

### Other Chinese editions

王克长, 贾永源 and 李春慧 publish competing pseudo-isochromatic sets. They share the two-block structure
of background tiles and figure tiles; only the tile shapes and colour mixes differ.

### D-15 and 100 Hue

Arrangement tests, not plates. 16 caps (one pilot) sorted by hue; errors draw a confusion axis on a
circular diagram. Nothing to generate — the value is the **cap colours**, which give a well-spaced hue
ring usable as a palette.

The ring is exposed as `hueRing(count)` and as the built-in `d15` palette, which splits it into a warm
and a cool half.

## Design rules worth copying

| rule | source | why |
| --- | --- | --- |
| Two palettes on confusion lines, never one colour gradient | Ishihara, Stilling | the figure must vanish for a deficiency, not merely be low contrast |
| Grey background for shape plates | HRR | removes luminance cues, isolates hue |
| Saturation ladder for severity | HRR, TMC | one plate set can grade, not just screen |
| Irregular polygons as the background tile | 俞自萍 | harder to memorise, closer to print grain |
| Hidden plates (deficient sees, normal does not) | Ishihara | catches malingering and confirms the axis |
| Tracing lines as an alternative to digits | Ishihara | works for illiterate subjects and children |

## What this generator implements

| capability | plate family it emulates | option |
| --- | --- | --- |
| round dot background | Ishihara, Stilling, Velhagen, TMC | `shape: 'dot'` (default) |
| irregular polygon background | 俞自萍 | `shape: 'polygon'` |
| digits | Ishihara, TMC, 俞自萍 | `text: '42'` |
| geometric target | HRR, Waggoner | `symbol: 'circle' \| 'cross' \| 'triangle' \| 'square' \| 'pentagon' \| 'hexagon' \| 'diamond' \| 'star' \| 'ring' \| 'arrow' \| 'heart'` |
| custom artwork | none of the printed sets, added for fun | `image: './mask.png'` |
| several placed targets | none of the printed sets | `targets: [{ text, symbol, image, x, y, size, rotation, color }]` |
| vector output | none of the printed sets, for print and scaling | `--format svg` / `toSvg()` |
| browser build | none of the printed sets, for the live demo | `buildPlate()` in the bundle |
| tracing lines | Ishihara | `tracing: true` |
| hidden plates | Ishihara | `invert: true` |
| graded difficulty | HRR, TMC | `saturation: 0.2` to `1` |
| whole plate sets | Ishihara 38/24, HRR 12, 俞自萍 27/28 | `generatePlateSet` / `ishihara set` |
| arrangement tests | D-15, 100 Hue | out of scope (physical caps) |

## Sources

- Ishihara, *The Series of Plates Designed as a Test for Colour-Deficiency*, 38 Plate International Edition.
- Hardy, Rand, Rittler, *AO HRR Pseudoisochromatic Plates*, American Optical, 1945/1957.
- Farnsworth, *The Farnsworth Dichotomous Test for Color Blindness* (D-15), 1947.
- City University Colour Vision Test, 3rd edition, 1998.
- 俞自萍，《色盲检查图》，人民卫生出版社，1958 起共六版。
- Velhagen, Broschmann, *Tafeln zur Prüfung des Farbensinns*, Thieme.
- Waggoner, *Color Vision Testing Made Easy*, Precision Vision, 1994.
