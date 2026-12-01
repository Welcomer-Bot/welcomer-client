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

## Design points

Points to think about before writing code, not rules. How to build each feature is decided case by case.

- How does this change fit the whole codebase? What does the Next.js structure suggest here?
- Is this layer or abstraction needed, or does a plain implementation do? Does it remove a coupling or make a test simpler?
- Where are errors translated for the user (`redirect()`, `notFound()`, `error.tsx`, a returned value for forms)?
- Is `server` used in our code, and `guild` only where we talk to Discord?
- What does this test cover that is ours, and does it need a mock?
