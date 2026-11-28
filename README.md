# Welcomer dashboard

## Run

```bash
cp .env.example .env
docker compose -f compose.dev.yaml up
```

`@welcomer-bot/api-client` is not published yet. Link it from the services repository before building or type-checking: `yarn link` in `packages/api-client`, then `yarn link @welcomer-bot/api-client` here.

## Check

```bash
yarn test
yarn lint
yarn next typegen && yarn tsc --noEmit
yarn build
```

## Architecture

One folder per feature in `modules/`, hexagonal inside:

| File           | Role                                                        |
| -------------- | ----------------------------------------------------------- |
| `domain.ts`    | business types, rules and errors                            |
| `ports.ts`     | what the feature needs from the outside                     |
| `use-cases.ts` | what the feature does, through the ports                    |
| `adapters/`    | ports implemented with Discord, the bot API, and so on      |
| `data.ts`      | server-only entry: session, wiring, data for the pages      |
| `ui/`          | components of the feature                                   |

`app/` routes and renders; it imports `data.ts` and `ui/` only. `lib/` holds what features share (sign-in, session, database). ESLint enforces these boundaries.

A new feature is a new folder in `modules/`. When it needs another feature, the page composes them; modules do not reach into each other.
