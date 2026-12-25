# Portfolio of Anish Kumar Jha

A portfolio told through H. G. Wells's *The Time Machine*. Scrolling is the lever: the machine stays where it is and the world around it changes, from a lamplit dinner party to Delhi, the year 802,701 and the last beach. Recruiters in a hurry can read everything on one page at `/facts`.

Live at https://anishjha-dev.vercel.app

## Run it

```bash
npm install
npm run dev
```

`npm run build` makes the production build. Pushing to `main` deploys it.

## Change it

- **Text, jobs, projects, skills, links:** `src/content/site.ts`. Both pages read from it.
- **Résumé:** replace `public/AnishResume.pdf`.
- **App screenshots:** `public/products/`. Keep the file names.
- **Design rules, colors and the story map:** `docs/design.md`.
- **Engravings:** `python tools/plates.py art [name]` turns the black-on-white originals in `art/` (kept out of git) into web plates.
- **After changing the hero:** `python tools/posters.py http://localhost:3000` renders the still images shown while the scene loads.

## How it is built

Next.js, TypeScript and CSS Modules, with three.js for the scene and Lenis for smooth scrolling. `src/journey` maps scroll position to a moment in the story, and `src/stage` draws that moment. The engraved sky, the numerals and the time machine are drawn by shaders, and the machine's crystal cage is a real four-dimensional cube turning as you travel.

Fonts are Imbue and Archivo, under the SIL Open Font License in `src/fonts/OFL.txt`.
