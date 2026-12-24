# DM Tool Kit

A tool kit for dungeon masters who run games at the table. It runs on your own computer,
works with no internet connection, and keeps your campaign in plain files you own.

The first feature is **layered, clickable maps**: open your world map, click a region to
open its map, click a city to open that, and show it all on a TV or projector over HDMI.

![The campaign home screen](docs/images/campaign-home.png)

## Status

Early development. The kit is built in small steps, each one reviewed before the next
begins.

| Step | What it adds                                                      | Status |
| ---- | ----------------------------------------------------------------- | ------ |
| 0    | Foundation: app skeleton, automatic checks, docs, sample campaign | Done   |
| 1    | Show one map: import an image, pan and zoom                       | Done   |
| 2    | Clickable areas: draw pins and outlines, name them, save them     | Done   |
| 3    | Layers: an area opens another map; breadcrumbs lead back up       | Done   |
| 3.5  | Folders: sort maps into folders, and find them there when linking | Done   |
| 4    | Show mode: fullscreen on the TV or projector, controls hidden     | Done   |

### Ideas for later

Agreed as worth doing, but not planned yet.

- **Time period switch.** When a region has a map for each era, a switch on the open map
  flips between them, so players see the place change over time.

## Running it

You need [Node.js](https://nodejs.org) version 22 or newer (the "LTS" download is fine).

```sh
npm install      # once, and again whenever package.json changes
npm run dev      # starts the app for development
```

Then open <http://localhost:5173> in your browser. The page reloads by itself when the
code changes.

To run it the way a DM would at the table:

```sh
npm run build    # prepares the browser app
npm start        # starts the app
```

Then open <http://localhost:4317>.

### Showing maps on a TV or projector

1. Connect the TV or projector and drag the browser window onto it.
2. Open a map and click the fullscreen icon in the top right corner. Every button disappears, and areas and pins
   stay hidden until the mouse is over one.
3. Click a linked area or pin to open its map. Right-click, or press Backspace, to go back
   up. Press Esc to finish.

### Opening your own campaign

The app opens the sample campaign in `sample-campaign/` unless told otherwise. To open
another campaign folder, set `CAMPAIGN_DIR` when starting it:

```sh
CAMPAIGN_DIR=/path/to/my-campaign npm start
```

The app takes PNG, JPG and WebP images. A `.wonderdraft_map` file is Wonderdraft's own
project file, not a picture: open it in Wonderdraft, press Ctrl+E to export a PNG, and add
that.

Maps you add are saved in that folder, under `maps/`. A map you delete in the app moves to
`deleted-maps/`; to bring it back, move both its files into `maps/` again. Use your own folder for a real
campaign; the sample one is only for trying things out.

A campaign folder needs a `campaign.json` file at its top, like this one:

```json
{
  "formatVersion": 1,
  "name": "My Campaign",
  "tagline": "An optional subtitle"
}
```

## Working on the code

| Command                  | What it does                                             |
| ------------------------ | -------------------------------------------------------- |
| `npm run check`          | Runs every check below, the same ones GitHub runs        |
| `npm test`               | Runs the tests                                           |
| `npm run lint`           | Checks the code rules                                    |
| `npm run typecheck`      | Checks the TypeScript types                              |
| `npm run format`         | Formats every file the same way                          |
| `npm run check:deps`     | Checks which parts of the code may use which             |
| `npm run check:licenses` | Checks every package's licence is allowed                |
| `npm run graph`          | Redraws [the dependency graph](docs/dependency-graph.md) |

### Searching the code by meaning

`npm run search` finds the files that answer a question, even when they use different
words. It runs a small free model on your own computer, so it costs nothing and sends
nothing anywhere. It is a helper for people and AI assistants working on the code, and
is not part of the app.

```sh
npm run search:install                              # once; about 800 MB of tools
npm run search -- "where is the campaign file read?"
```

The first search downloads the model (about 25 MB) and builds the index, which takes a
minute. After that each search updates the index for changed files and takes seconds,
with no internet needed.

`npm run check:search` checks that the search still works: every file must be in the
index, and each test question in `tools/code-search/src/questions.json` must find its
expected file in the top five results. When a search misses, add the question there.

Before changing anything, read:

- [ARCHITECTURE.md](ARCHITECTURE.md): the parts of the app and how they connect
- [docs/decisions.md](docs/decisions.md): what was decided and why
- [CONTRIBUTING.md](CONTRIBUTING.md): how changes are made and reviewed

## Licence

All rights reserved for now. A licence will be chosen before any release.
