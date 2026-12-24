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
│  campaign.json           reads files             shows them  │
│                                                              │
│                  src/shared: formats both sides agree on     │
└──────────────────────────────────────────────────────────────┘
```

Everything runs on the DM's own computer. Nothing talks to the internet.

## The parts

| Folder        | What it is                                                       | May use              |
| ------------- | ---------------------------------------------------------------- | -------------------- |
| `src/shared/` | File formats and the server-to-app contract, defined once        | nothing else of ours |
| `src/server/` | The local program: reads the campaign folder, answers the app    | `src/shared`         |
| `src/client/` | The browser app the DM sees: React screens and styles            | `src/shared`         |
| `scripts/`    | Developer tools (licence check, dependency graph). Never shipped | anything             |

The server and the browser app never import each other. They meet only through
`src/shared`. `npm run check:deps` enforces this, and
[docs/dependency-graph.md](docs/dependency-graph.md) shows every connection.

## Key files

| File                            | Owns                                                             |
| ------------------------------- | ---------------------------------------------------------------- |
| `src/shared/campaign.ts`        | The `campaign.json` format, and the check that a file matches it |
| `src/shared/api.ts`             | Every server address (`API_ROUTES`) and the shape of its answer  |
| `src/server/campaign-folder.ts` | The only code that reads campaign files from disk                |
| `src/server/app.ts`             | The server's routes. Built without starting, so tests use it     |
| `src/server/main.ts`            | Starts the server and reads its settings                         |
| `src/client/api.ts`             | The only code in the app that calls the server                   |
| `src/client/App.tsx`            | The app's top-level screen                                       |
| `src/client/styles/global.css`  | The whole look: colours, fonts and spacing set once at the top   |

## Campaign folder format

```
my-campaign/
  campaign.json     name and settings (src/shared/campaign.ts)
  maps/             map images and map files (from Step 1)
```

Planned map file, from the MVP plan: `id`, `title`, `image`, `width`, `height`, and
`areas`. Each area has an `id`, a `name`, a `shape` (pin or outline), `points` as
fractions of the image (0 to 1), and `opens`, the id of the map one layer down. It is
added to `src/shared` in Step 1, not before.

Files carry a `formatVersion`. Bump it only for changes old files must be converted for.

## How a request flows

1. The app starts and `useCampaign()` in `src/client/api.ts` asks for `API_ROUTES.campaign`.
2. During development Vite passes `/api` requests on to the server (`vite.config.ts`).
   When built, the server serves the app itself, so there is only one address.
3. `src/server/app.ts` calls `loadCampaign()`, which reads and checks `campaign.json`.
4. The app shows the campaign, or a plain-English list of what is wrong with the file.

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
