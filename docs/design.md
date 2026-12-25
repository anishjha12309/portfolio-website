# Design: the Time Machine portfolio

The site retells Anish's work through H. G. Wells's *The Time Machine* (1895). It has one idea: **the machine never moves, only time does.** The machine holds one place on the screen while the reader's scrolling pulls the lever and the world changes around it.

## Principles

1. Every picture is a one-color engraving, printed on the color of its era's light. The only full-color things are the real product screenshots.
2. Everything drawn is Victorian. Everything written is plain. Job titles, dates and figures never hide behind the theme.
3. The scene holds still while text is on screen. It moves only in the gaps between texts.
4. The engraving thins out behind text, the way an engraver leaves a vignette open. Text never sits on busy lines.
5. The numerals are the clock. The name in the hero and the years after it occupy the same place in the sky, behind the machine.

## Color

Each era is a pair: `paper` is the light, `ink` is the line. Ink is always the darker one, at night too. Values live in `src/journey/palette.ts` and are mirrored in `src/app/globals.css`.

| Era | Paper | Ink | Used for |
|---|---|---|---|
| Gaslight | `#f0b35a` | `#130b04` | Hero, the smoking room |
| Day | `#dbe5e6` | `#10233f` | Career stops, plain facts page |
| Night | `#2b4a74` | `#060e1e` | Career nights |
| Twilight | `#4d7fc0` | `#0a1838` | Travel at full speed |
| Golden age | `#eadf8f` | `#23260c` | 802,701 above ground |
| Underground | `#cfd3ae` | `#0a0b07` | How each project works |
| Green porcelain | `#a9cfb9` | `#0c2b25` | Skills |
| Last beach | `#d8402a` | `#170404` | Contact, the 404 page |

## Type

- **Imbue** (display, 500 to 700): a condensed Didone like the title pages of the 1890s. Names, years, headings.
- **Archivo** (text, 400 to 600): a grotesque with 19th-century roots. Everything else.
- Sentence case everywhere except the name in the hero. No all-caps labels, no eyebrows above headings, no arrows in buttons, no middle dots between items.

## Story map

`T` is the one story parameter. It is computed from scroll position in `src/journey/story.ts`, and every visual is a pure function of it.

| T | Year | Scene | Content |
|---|---|---|---|
| 0 | today | Smoking room, guests, lamplight | Name, role, lever |
| 1 | 2022 | A hill outside Delhi | Degree |
| 2 | 2024 | Same hill, first buildings | TBP Labs |
| 3 | 2026 | Same hill, metro and towers | Wiredleap |
| 4 | 2026 | Same hill, the full city | HSR Utility |
| 4 to 5 | 2026 to 802,701 | Sun becomes an arch, cities rise and pass | One line from the book |
| 5 | 802,701 | Garden, the White Sphinx; the machine is stolen | Arrival |
| none | 802,701 | Cross-section of the ground, on foot | Projects |
| none | 802,701 | Palace of Green Porcelain | Skills |
| 6 | 802,701 | The machine, found inside the Sphinx | One line |
| 6 to 7 | 802,701 to 30,000,000 | The sun grows red and stops, snow falls | none |
| 7 | 30,000,000 | The last beach, lifeless. In the book the crabs are gone by now | Contact |

Acts with a `T` are drawn by the WebGL stage behind the page. Projects and Skills are ordinary HTML sections that cover it, and the stage stops rendering while they do.

Text blocks carry `data-stop` with their T. `story.ts` measures them, so moving or resizing a block moves its scene with it.

Details taken from the book: the housekeeper shoots across the room as the journey starts, a snail dashes past at full speed, the machine disappears near the White Sphinx, and two white flowers close the page.

## Motion and safety

- Day and night never alternate faster than 0.75 cycles per second on screen, and one night passes between two jobs. Faster travel merges into steady twilight, as it does in the book. Rapid flashing can trigger seizures.
- `prefers-reduced-motion`: no smooth scrolling, no day-night cycling, no parallax. The scene cuts from stop to stop.
- Without WebGL or scripts, the hero shows a still poster and the sections stand on plain paper. Every word remains.
- `python tools/posters.py` renders those posters. Run it again after changing the hero.

## Plates

Engravings are black ink on white, cut out on flat magenta, and converted by `tools/plates.py`. A stage plate stores its ink above its coverage mask in one gray image, so the shader can print it in any color. Plates for HTML sections are exported already tinted.

The book is in the public domain, so its text may be quoted. The machine is an original design. Do not copy the machines from the 1960 or 2002 films.
