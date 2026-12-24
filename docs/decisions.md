# Decision log

Important choices, with a few lines on why, so nobody re-argues them or quietly undoes
them. Add new entries at the bottom. To change a decision, add a new entry that says
which one it replaces.

## 1. One language: TypeScript (2026-12-18)

Every part of the kit is written in TypeScript. One language means every helper can
read every part, and the type checker catches breaks between parts automatically.

## 2. Runs on the DM's computer, plain files, no accounts (2026-12-18)

The app must work at a table with no internet. A small local server reads a campaign
folder of plain files (images plus small JSON files). There is no database and no
login. Backups are a folder copy.

## 3. Stack for the map MVP (2026-12-18)

React with Vite for the browser app, Fastify for the local server, Leaflet (image mode)
for the map viewer and sharp for cutting large maps into tiles. All are widely used,
free and permissively licensed. Leaflet and sharp are added in Step 1, when first needed.

## 4. Formats are defined once, with zod (2026-12-21)

Each file format lives in `src/shared` as a zod schema. The TypeScript type comes from
the schema, so the type and the check can never disagree, and a bad file produces a
readable message instead of a crash.

## 5. Server and app meet only through `src/shared` (2026-12-21)

Enforced by dependency-cruiser (`npm run check:deps`), so the rule holds even when
nobody remembers it.

## 6. The server runs TypeScript directly with tsx (2026-12-21)

`npm start` runs the server source with tsx instead of compiling it first. One fewer
build step, and the code that runs is the code you read. Revisit when packaging an
installer.

## 7. Licence policy (2026-12-21)

Packages that ship inside the app must be MIT, ISC, Apache-2.0, BSD-2/3-Clause, 0BSD or
BlueOak-1.0.0. Build and test tools, which never ship, may also be MPL-2.0, CC-BY-4.0
or Python-2.0. Checked by `npm run check:licenses`.

## 8. System fonts only (2026-12-21)

The app uses fonts already on the computer, so it looks the same with no internet and
ships no font files with their own licences.

## 9. Code search runs a local model, in its own package (2026-12-23)

Searching code and docs by meaning uses all-MiniLM-L6-v2 (Apache-2.0), run on the
developer's computer with Transformers.js (Apache-2.0). No Claude tokens and no
internet after the first download. It lives in `tools/code-search/` with its own
packages because the model library is about 800 MB, and most contributors and the app
itself never need it.

That library brings in sharp's libvips binaries (LGPL-3.0). This is acceptable because
the tool is never shipped; the app's own licence check (`npm run check:licenses`)
covers only the app's packages. Revisit if Step 1's own use of sharp needs it.

The index is a plain JSON file and the search compares every chunk. That is instant at
this size; switch to a vector database only if searches become slow.

## 10. sharp's LGPL picture library is allowed (2026-12-23)

sharp, chosen in decision 3, reads pictures with libvips, which is LGPL-3.0. That is not
on decision 7's list. LGPL allows selling an app that uses the library, as long as the
library stays a separate, replaceable file and its licence notice is included. sharp
already ships it as a separate file. The licence check allows LGPL for sharp's own
packages only. Before selling, include the notice and confirm this with a lawyer. Only
`src/server/tile-maker.ts` uses sharp, so it can be swapped out.

## 11. Pictures are uploaded as the plain request body (2026-12-23)

The app sends a picture as the whole body of the request, not as a web form. The server
can save it to disk as it arrives, no extra package is needed, and browsers stop other
websites from sending files to the server this way.

## 12. Wonderdraft project files are not imported (2026-12-23)

A `.wonderdraft_map` file has no finished picture in it. It stores the land shape, the
ground and water colours, and a list of labels and symbols: which piece of Wonderdraft's
art to draw, and where. The art itself is not in the file and belongs to Wonderdraft, so
we could not show the map as it looks without copying it. The app offers these files in
its file window only to explain how to export a PNG. The positions of labels and symbols
can be read, which could one day suggest clickable areas.

## 13. Deleting a map keeps its files (2026-12-24)

Deleting moves the picture and map file to `deleted-maps/` in the campaign folder. A DM
may have hours of work in a map and no backup, so one wrong click must not lose it. The
cost is disk space; the folder can be emptied by hand at any time.

## 14. The way back up is the way you came (2026-12-24)

A map does not store which map is above it. The page address lists the maps the DM came
through, and the links back up are made from that. One map can then be opened from several
places, a refresh keeps the trail, and there is no second copy of each link to keep in
step. The cost: a map opened straight from the list shows no maps above it.

## 15. Folders live in one file, apart from the maps (2026-12-24)

`folders.json` lists the folders and which map is in each. The maps' files are not moved
into real folders on disk, and a map file does not say which folder it is in. Sorting then
never touches a map, links keep working wherever a map is moved, and deleting a folder is
one safe save instead of many. The cost: the folders are seen only in the app, not in the
computer's own file window.

## 16. Show mode is the browser's own fullscreen (2026-12-24)

The app keeps no show mode setting of its own; it asks the browser whether the page is
fullscreen. Browsers always let Esc leave fullscreen, so a separate setting could get out
of step. The DM and the players see the same picture. The cost: browsers without
fullscreen, such as on an iPhone, have no show mode. A separate player window, with the
DM's controls kept on the laptop, would be a later step.
