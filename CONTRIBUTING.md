# Contributing

Thanks for helping. The kit is built in small, readable steps, so every change should
be something a reviewer can read in one sitting.

## Before outside code is merged

Anyone other than the owner must sign a short contributor agreement before their first
change is merged. It keeps the option of selling the kit later. Ask the owner for it.

## How a change is made

1. Read [ARCHITECTURE.md](ARCHITECTURE.md) and the parts your change touches.
2. Make a branch, and keep the change to one purpose.
3. Run `npm run check`. Every check must pass.
4. If your change adds a part, a file format or a connection, update ARCHITECTURE.md.
   If it makes a lasting choice, add it to [docs/decisions.md](docs/decisions.md).
   If it changes imports, run `npm run graph`.
5. Open a pull request saying what changed, why, and how you tested it.

## Code style

- Prettier formats everything; ESLint checks the rules. Neither is up for debate in review.
- Name things for what they mean to a DM, not how they are built.
- Each file starts with a short comment saying what it is for.
- Write messages a DM will see in plain English that says how to fix the problem.
- Add or update a test for any change in behaviour.
- New packages must pass `npm run check:licenses`. Prefer none over one.
