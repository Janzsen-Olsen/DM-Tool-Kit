# Architecture

How the DM Tool Kit is put together. Read this first; update it in the same pull
request whenever a part, a file format or a connection changes.

## The big picture

```
 DM's computer
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  Campaign folder         Local server            Browser app │
│  (plain files)  ──────►  src/server  ── /api ──► src/client  │
│  campaign.json, maps/    reads and saves files   shows them  │
│                                                              │
│                  src/shared: formats both sides agree on     │
└──────────────────────────────────────────────────────────────┘
```

Everything runs on the DM's own computer. Nothing talks to the internet.

## The parts

| Folder        | What it is                                                         | May use              |
| ------------- | ------------------------------------------------------------------ | -------------------- |
| `src/shared/` | File formats and the server-to-app contract, defined once          | nothing else of ours |
| `src/server/` | The local program: reads and saves campaign files, answers the app | `src/shared`         |
| `src/client/` | The browser app the DM sees: React screens and styles              | `src/shared`         |
| `scripts/`    | Developer tools (licence check, dependency graph). Never shipped   | anything             |

The server and the browser app never import each other. They meet only through
`src/shared`. `npm run check:deps` enforces this, and
[docs/dependency-graph.md](docs/dependency-graph.md) shows every connection.

## Key files

| File                                  | Owns                                                                    |
| ------------------------------------- | ----------------------------------------------------------------------- |
| `src/shared/campaign.ts`              | The `campaign.json` format, and the check that a file matches it        |
| `src/shared/api.ts`                   | Every server address (`API_ROUTES`) and the shape of its answer         |
| `src/server/campaign-folder.ts`       | Reads `campaign.json` from disk                                         |
| `src/shared/map.ts`                   | The map file format, and the tile numbers both sides rely on            |
| `src/server/map-folder.ts`            | The only code that reads and saves maps on disk                         |
| `src/server/tile-maker.ts`            | Cuts a map picture into tiles; the only code that uses sharp            |
| `src/server/app.ts`                   | The server's routes. Built without starting, so tests use it            |
| `src/server/main.ts`                  | Starts the server and reads its settings                                |
| `src/client/api.ts`                   | The only code in the app that calls the server                          |
| `src/client/App.tsx`                  | Chooses the screen: campaign home, or one open map                      |
| `src/client/navigation.ts`            | Which map is open, kept in the page address (`#/maps/<id>`)             |
| `src/client/picked-file.ts`           | Which files can be picked, and the advice for ones that cannot be added |
| `src/client/components/MapViewer.tsx` | Pan and zoom; the only code that uses Leaflet                           |
| `src/client/styles/global.css`        | The whole look: colours, fonts and spacing set once at the top          |

## Campaign folder format

```
my-campaign/
  campaign.json     name and settings (src/shared/campaign.ts)
  maps/
    <id>.png        a map picture, exactly as the DM added it (or .jpg, .webp)
    <id>.json       its map file (src/shared/map.ts)
  deleted-maps/     the picture and map file of each map the DM deleted
  tiles/<id>/       cut from the picture; safe to delete, remade when the map is opened
```

A map file holds `formatVersion`, `id`, `title`, `image` (the picture's file name),
`width` and `height`. The `id` is permanent, because later features refer to maps by it.

Planned for Step 2, from the MVP plan: `areas`. Each area has an `id`, a `name`, a
`shape` (pin or outline), `points` as fractions of the image (0 to 1), and `opens`, the
id of the map one layer down.

Files carry a `formatVersion`. Bump it only for changes old files must be converted for.

## How a request flows

1. The app starts and `useCampaign()` in `src/client/api.ts` asks for `API_ROUTES.campaign`.
2. During development Vite passes `/api` requests on to the server (`vite.config.ts`).
   When built, the server serves the app itself, so there is only one address.
3. `src/server/app.ts` calls `loadCampaign()`, which reads and checks `campaign.json`.
4. The app shows the campaign, or a plain-English list of what is wrong with the file.

## How a map is added and shown

1. `AddMapButton` sends the chosen picture to the server (`POST /api/maps`).
2. `map-folder.ts` saves it, has `tile-maker.ts` cut the tiles, and writes the map file
   last, so a half-added map is never listed.
3. The app opens the new map. `MapViewer` asks for only the tiles on screen.

Tiles are 256 pixel squares at `tiles/<id>/<zoom>/<row>/<column>.webp`. Zoom 0 fits the
whole map in one tile, and each level doubles the detail up to the picture's full size.

## How a map is renamed or deleted

`MapRow` in the map list sends the change to the map's own address (`PATCH` or `DELETE`
`/api/maps/<id>`), and `map-folder.ts` makes it on disk. Then the list loads again.

- **Rename** changes only the `title` in the map file. The `id` and file names stay.
- **Delete** moves the picture and map file to `deleted-maps/` and removes the tiles. To
  bring a map back, move both files into `maps/` again.

## Developer tools

`tools/code-search/` searches the code and docs by meaning (`npm run search`). It has
its own `package.json`, so its large model library is installed only by those who use
it (`npm run search:install`) and never reaches the app. Its files:

| File                  | Owns                                                     |
| --------------------- | -------------------------------------------------------- |
| `src/files.ts`        | Which files are indexed                                  |
| `src/chunks.ts`       | Cutting files into overlapping pieces the model can read |
| `src/embedder.ts`     | The local model that turns text into vectors             |
| `src/search-index.ts` | Updating, saving and ranking the index                   |
| `src/cli.ts`          | `npm run search`                                         |
| `src/check.ts`        | `npm run check:search`, using `src/questions.json`       |

The model and index are saved in `tools/code-search/.cache/`, which is not committed.

## Ports and settings

| Setting        | Default            | Meaning                                      |
| -------------- | ------------------ | -------------------------------------------- |
| `CAMPAIGN_DIR` | `sample-campaign/` | The campaign folder to open                  |
| `PORT`         | `4317`             | The server's port. Vite's dev port is `5173` |
| `HOST`         | `127.0.0.1`        | Only this computer may connect               |
