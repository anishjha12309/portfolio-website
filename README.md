# Anish Kumar Jha — Portfolio

A premium, minimal personal portfolio with dark/light mode, restrained
animation, and full-stack dev quirks.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · next-themes

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
```

## Build

```bash
npm run build
npm run start
```

## Deploy

Push to GitHub and import the repo on [Vercel](https://vercel.com) — zero config.

## Things to personalize

Almost everything lives in one file: [`src/lib/data.ts`](src/lib/data.ts).

- `profile.socials.github` / `linkedin` — **replace the placeholder URLs with your real profiles.**
- `profile.email`, `phone`, `location`, `tagline` — already filled from your résumé.
- `experience`, `projects`, `skills`, `stats` — edit copy here; the UI updates automatically.
- Résumé download → `public/AnishResume.pdf` (already copied in; replace to update).

## Features

- **Dark / light mode** — animated toggle, defaults to dark, preference persisted.
- **⌘K command palette** — navigate sections, switch theme, copy email, open links, grab the résumé. Try it.
- **Custom cursor** — dot + magnetic ring (desktop only; auto-disabled for touch / reduced-motion).
- **Boot-sequence terminal** in the hero (`whoami`, `cat stack.txt`, `./status`).
- **Console easter egg** — open DevTools.
- **Code-comment section labels**, live IST clock, scroll progress bar, skills marquee.
- Fully responsive, accessible focus states, and `prefers-reduced-motion` aware.

## Design tokens

Colors and theme are CSS variables in [`src/app/globals.css`](src/app/globals.css)
(`:root` for light, `.dark` for dark). The accent is a terminal-lime — change
`--accent` in both blocks to re-skin the whole site.
