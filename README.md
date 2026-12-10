# Levy

Browse any artist's albums and play 30 second song previews. *Levy* is Finnish for a record.

**Live demo:** https://esafi23.github.io/music-info-app/

![Levy album page](docs/album.png)

## Features

- Search any artist, with results updating as you type
- Artist pages with albums and singles in separate lists, newest first
- Album pages with the full tracklist and 30 second previews
- One shared audio player, so starting a song stops the previous one
- Light and dark theme that follows your system setting and remembers your choice
- Loading, empty and error states, including a clear message when the API rate limit is hit
- Works with a keyboard and a screen reader, and from phone size up

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19, TypeScript |
| Data fetching | TanStack Query (caching, request cancelling, retries) |
| Routing | React Router (hash routing, because GitHub Pages can't rewrite URLs) |
| Styling | CSS Modules with CSS custom properties for the two themes |
| Tests | Vitest and React Testing Library |
| Build and deploy | Vite, GitHub Actions to GitHub Pages |

Data comes from the public [iTunes Search API](https://performance-partners.apple.com/search-api), which needs no API key. Album art and previews belong to their rights holders and are shown under Apple's terms for promotional content: previews are streamed only, credited "provided courtesy of iTunes" and shown next to an official Apple Music badge that links to the release.

## How it's built

```
src/
  api/          iTunes requests, response types and the query definitions
  components/   layout, release grid, tracklist, player bar
  pages/        search, artist and album pages
  player/       the shared audio player (React context)
  theme/        light and dark theme
  test/         test helpers and API fixtures
```

A few decisions worth explaining:

- **The API returns messy data.** The same album is often listed twice (clean and explicit versions), and an artist lookup also returns compilations they only appear on. `getArtist` filters and dedupes this before the UI sees it, and those rules are unit tested.
- **Search is debounced and cancellable.** The input updates the URL (`?q=adele`) right away so searches can be shared, but the request waits 300 ms after the last keystroke. TanStack Query cancels any request that is no longer needed.
- **One audio element.** The player lives in a context provider instead of each track row, so only one preview can play at a time and the player bar survives page changes.
- **Tests use the real routes.** The component tests render the actual app at a URL with a mocked `fetch`, and check what a user sees and clicks rather than internal state.

## Run locally

```bash
git clone https://github.com/esafi23/music-info-app.git
cd music-info-app
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run the tests once |
| `npm run lint` | Lint with oxlint |
| `npm run typecheck` | Type check the project |
| `npm run build` | Build for production into `dist/` |

Every push to `main` runs lint, type check, tests and build on GitHub Actions, then deploys to GitHub Pages.

## Author

Eshaq Safi, Full-Stack Developer (frontend focus) · [GitHub](https://github.com/esafi23) · [LinkedIn](https://www.linkedin.com/in/eshaq-safi)
