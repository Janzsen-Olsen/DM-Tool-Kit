# Notes for AI assistants

- Read ARCHITECTURE.md and docs/decisions.md before changing code.
- The owner does not code. Keep each pull request to one small, readable purpose, and
  explain changes in plain English.
- Run `npm run check` before proposing a change, and `npm run graph` after changing imports.
- Update ARCHITECTURE.md in the same change when parts, formats or connections change.
- To find where something lives, try `npm run search -- "<question>"` before reading
  widely. When it misses, add the question and right file to
  tools/code-search/src/questions.json.
