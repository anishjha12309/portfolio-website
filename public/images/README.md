# Images

Painterly artwork used as atmospheric backgrounds and framed art across the
site. These are licensed assets (`img-01.png` … `img-34.png`).

## Where each image is used

| Image | Placement |
|-------|-----------|
| `img-33.png` | Hero full-bleed sky/ocean backdrop |
| `img-28.png` | About — small framed "technology meets people" art |
| `img-32.png` | Skills — glass-laptop cove preview panel |
| `img-14.png` | Principles — "engineering compass" navigator panel |
| `img-23.png` | Availability — storm-cloud proposal card backdrop |
| `img-26.png` | Stats wall + Footer ocean band |
| `img-21.png` | Education — workshop portrait |

## Swapping / adding artwork

Backgrounds render through `src/components/AtmosphereBackdrop.tsx`. Either pass
a `src` prop or edit the `VARIANT_SRC` map there — the drift + dark-overlay +
grain + vignette treatment (for legibility) stays intact.

Framed inline images use `next/image` directly inside the relevant section
component.

Not used on the site (reference-owner's personal assets): `img-10`, `img-15`,
`img-22`, `img-31`.
