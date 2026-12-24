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

| File                                     | Owns                                                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `src/shared/campaign.ts`                 | The `campaign.json` format, and the check that a file matches it                                  |
| `src/shared/api.ts`                      | Every server address (`API_ROUTES`) and the shape of its answer                                   |
| `src/server/campaign-folder.ts`          | Reads `campaign.json` from disk                                                                   |
| `src/shared/map.ts`                      | The map file format, and the tile numbers both sides rely on                                      |
| `src/shared/folders.ts`                  | The `folders.json` format, and how to find what is in which folder                                |
| `src/server/folders-file.ts`             | The only code that reads and changes `folders.json`                                               |
| `src/server/json-file.ts`                | Saving a JSON file so that a crash cannot damage it                                               |
| `src/server/map-folder.ts`               | The only code that reads and saves maps on disk                                                   |
| `src/server/pin-image-folder.ts`         | Saves and lists the DM's own pictures for pins and folders                                        |
| `src/server/tile-maker.ts`               | Cuts maps into tiles and shrinks pin pictures; the only code that uses sharp                      |
| `src/server/app.ts`                      | The server's routes. Built without starting, so tests use it                                      |
| `src/server/main.ts`                     | Starts the server and reads its settings                                                          |
| `src/client/api.ts`                      | The only code in the app that calls the server                                                    |
| `src/client/App.tsx`                     | Chooses the screen: campaign home, or one open map                                                |
| `src/client/navigation.ts`               | Which map or folder is open, and the maps above it, kept in the page address                      |
| `src/client/show-mode.ts`                | Turning show mode on, and getting around in it with no buttons on screen                          |
| `src/client/folder-view.ts`              | What the folder screens show: contents, paths, places to move to, search                          |
| `src/client/picked-file.ts`              | Which files can be picked, and the advice for ones that cannot be added                           |
| `src/client/components/MapWorkspace.tsx` | What the DM is doing on an open map: looking, drawing, naming or editing                          |
| `src/client/components/MenuButton.tsx`   | A button that opens a menu: the Areas menu, and the three dots on each row                        |
| `src/client/components/MapViewer.tsx`    | Pan and zoom. Only this and the layers it displays (`AreaLayer` and the others) draw with Leaflet |
| `src/client/map-position.ts`             | Converts between our points (0 to 1) and Leaflet's positions                                      |
| `src/client/outline.ts`                  | Outline helpers: which area is larger, changing corners, and ids for new areas                    |
| `src/client/styles/global.css`           | Colours, fonts and spacing, set once for the whole app                                            |
| `src/client/styles/` (the other files)   | The look of one part of the app each, such as `library.css` for the list of maps                  |

## Campaign folder format

```
my-campaign/
  campaign.json     name and settings (src/shared/campaign.ts)
  folders.json      the folders, and which maps are in them (src/shared/folders.ts)
  maps/
    <id>.png        a map picture, exactly as the DM added it (or .jpg, .webp)
    <id>.json       its map file (src/shared/map.ts)
  pin-images/       the DM's own pictures for pins and folders, shrunk; used by name
  deleted-maps/     the picture and map file of each map the DM deleted
  tiles/<id>/       cut from the picture; safe to delete, remade when the map is opened
```

A map file holds `formatVersion`, `id`, `title`, `image` (the picture's file name),
`width`, `height` and `areas`. The `id` is permanent, because later features refer to maps
by it.

Each area has an `id`, a `name`, a `shape` and `points`, as fractions of the image (0 to
1). An `outline` has three points or more, its corners in order, and may have its
own `color` and `shading` (0 is see-through, 1 is solid). A `pin` has one, and may
have an `image`: a file name in `pin-images/`. Files saved before areas existed have no
`areas`, which means none. Either kind may have `opens`: the id of the map that clicking it
opens. That map may have been deleted since, so check before opening it.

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

## How maps are sorted into folders

Folders exist only in `folders.json`. It lists each folder with its `id`, `name` and
`parent` (the folder it is in, or `null` at the top level), and `places` says which folder
each map is in, by id. The map files themselves never move, so sorting cannot break a link.

- A campaign with no `folders.json` has no folders. The first one added creates the file.
- A map with no place, or whose folder is missing, is at the top level. None can be lost.
- If the file is damaged, the app says so, lists every map together and never saves over it.
- Deleting a folder moves what is in it up a level.
- A folder may have a `color`, such as `#5f8fc9`, and an `image`, a file name in
  `pin-images/`. `null` or nothing means the standard look. `FolderLookForm` changes them.

`GET /api/maps` answers with every map and folder together. `MapsPanel` shows the one folder
in the page address (`#/folders/<id>`), and `MapChoices` shows the same folders when an area
is linked. `folders-file.ts` makes the changes, sent to `/api/folders/<id>` and
`/api/maps/<id>/folder`.

## How a map is renamed or deleted

`MapRow` in the map list sends the change to the map's own address (`PATCH` or `DELETE`
`/api/maps/<id>`), and `map-folder.ts` makes it on disk. Then the list loads again.

- **Rename** changes only the `title` in the map file. The `id` and file names stay.
- **Delete** moves the picture and map file to `deleted-maps/` and removes the tiles. To
  bring a map back, move both files into `maps/` again.

## How an area is drawn and saved

1. `MapWorkspace` remembers what the DM is doing: looking, editing, adding an outline or
   pin, or naming it. The **Areas** menu (`AreasMenu`) turns editing on, and `EditAreasCard`
   then offers to add more. The other cards in the corner (`DrawingCard`, `PlacePinCard`, `AreaNameForm`,
   `SelectedAreaCard`) and the map tell it about clicks.
2. `MapViewer` starts Leaflet. `DraftLayer` draws the area being added and `AreaLayer`
   draws the saved ones, largest first with pins on top, so a city inside a kingdom stays
   clickable. `src/client/pin-icon.ts` holds the pin's drawing, with or without the DM's
   own picture, and `src/client/area-outline.ts` gives an outline its own color and shading.
   Both are invisible until the mouse is over one, unless the DM chooses **Show areas**;
   `areas.css` does the hiding.
3. Saving sends that one area to `PUT /api/maps/<id>/areas/<area id>`. The server checks
   it, writes it into the map file and answers with the whole map.
4. **Reshape** (or **Move**, for a pin) on an area's card starts `ReshapeLayer`, which draws
   that one area with corners to drag, and `ReshapeCard`. Nothing is saved until the DM
   chooses **Save**, which sends the area the same way as step 3.

Pin pictures belong to the campaign, not to one map, and folders use the same ones.
`PicturePicker` lists them from `GET /api/pin-images`, and choosing one saves the pin or
folder with that `image`. A new picture is sent first, to `POST /api/pin-images`;
`pin-image-folder.ts` saves a small copy and answers with its name. Several can share a
picture, so deleting a pin or folder leaves its file.

## How an area opens another map

1. `MapPicker`, on the area's card, saves the chosen map's id as the area's `opens`.
2. Clicking a linked area opens its map. `MapWorkspace` decides this: while the DM is
   editing areas, or if the linked map was deleted, the click shows the card instead.
3. The address lists every map on the way down (`#/maps/<world>/<region>/<city>`).
   `MapTrail` turns that into the links back up. The trail is the way the DM came, not a
   fixed parent, so one city map can be linked from several maps.

## How show mode works

1. The fullscreen icon (`FullscreenButton`), on an open map, puts the whole page into the browser's fullscreen.
   That is the only record of show mode being on (`src/client/show-mode.ts`), so Esc always
   ends it, and opening another map does not.
2. `App` passes `isShowing` to `MapScreen`, which marks the page with it. `show-mode.css`
   then hides the bar, the buttons and cards, and Leaflet's zoom buttons.
3. Clicking a linked area still opens its map. A right-click or Backspace goes back up the
   trail in the page address.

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
