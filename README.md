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
TEST_DATABASE_URL=postgresql://... yarn test:integration  # a database the tests may truncate
yarn lint
yarn next typegen && yarn tsc --noEmit
yarn build
```

## Architecture

One folder per feature in `modules/`, named after the feature:

| File             | Role                                                   |
| ---------------- | ------------------------------------------------------ |
| `<x>.model.ts`   | business types, rules and errors; imports nothing      |
| `<x>.service.ts` | server-only entry of the pages: session, data, statuses |
| `<x>.mapper.ts`  | model to what the screen needs                         |
| `api/`           | calls to Discord and the bot API, with their mappers   |
| `components/`    | components of the feature                              |

`app/` routes and renders; it imports the service and `components/` only. `lib/` holds what features share (sign-in, session, database). ESLint enforces these boundaries.

A new feature is a new folder in `modules/`. When it needs another feature, the page composes them; modules do not reach into each other.
