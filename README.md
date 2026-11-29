# Welcomer dashboard

## Run

```bash
cp .env.example .env
docker compose -f compose.dev.yaml up
```

`@welcomer-bot/api-client` comes from GitHub Packages, which requires a token even to install. Put a [personal access token (classic)](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry#authenticating-to-github-packages) with `read:packages` in `~/.npmrc`:

```
//npm.pkg.github.com/:_authToken=TOKEN
```

`yarn install` reads it, and Compose passes the file to the image build as a secret. Without Compose:

```bash
docker build --secret id=npmrc,src=$HOME/.npmrc .
```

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
