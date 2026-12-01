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

## Conventions

- Think about the design before writing code, and look at how the change fits the whole codebase. Follow the Next.js structure and idioms.
- Group code by feature in `modules/`. Keep business rules apart from framework and network code so they are easy to test.
- Keep it simple. Add a layer or an abstraction only when it removes a coupling or makes a test simpler.
- Services throw typed domain errors; each boundary translates them in one place (`redirect()`, `notFound()`, `error.tsx`, a returned value for forms). No string statuses.
- Say `server` in our code, `guild` only in code that talks to Discord.
- Tests sit next to the code, stay short, and cover our code only. Pure rules need no mock.
