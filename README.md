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

Recommendations, not strict rules. Follow their intent: low coupling, high cohesion, code that is easy to read, test and change. ESLint enforces part of these boundaries.

One folder per feature in `modules/`:

| File             | Role                                                             |
| ---------------- | ---------------------------------------------------------------- |
| `<x>.model.ts`   | core: business types and pure rules; imports no framework        |
| `<x>.service.ts` | runs the steps; receives what it needs as parameters             |
| `<x>.api.ts`     | adapter: calls an external service and converts its types        |
| `index.ts`       | server-only wiring: plugs the real adapters into the service     |
| `components/`    | components of the feature                                        |

- `app/` routes and renders; it imports a module's `index.ts` or `components/`.
- Access rights live in `modules/access`; other modules depend on it, never the other way round.
- Dependencies between modules go one way, without cycles. `lib/` holds what features share.
- Writes go through a thin Server Action; rights are checked in the service.
- Services throw typed domain errors. `index.ts` translates them once for pages (`redirect()`, `notFound()`). Outages are not caught: `error.tsx` shows them. Server Actions return expected errors as values.
- Environment variables are declared in `lib/env.ts`, checked when the server starts and read through `env`.
- Tests live in `__tests__/` in each module, end-to-end tests in `e2e/`.
- No ports folders, injection container or use-case classes. Add a layer only when it removes a link or makes a test simpler.
- Pure rules need no mock. Services get small mocks passed as parameters.

### Before each feature

One line per point, or "not applicable".

Architecture:

1. Which module owns the rule, and can it be a pure function?
2. What comes in, and where is it validated?
3. Which types cross the layers, and where are they converted?
4. Which errors, thrown by whom, translated where?
5. Does the other repository need it (API contract or package)?
6. Which test, with which mocks?

Quality:

1. Who has the right, and where is it checked?
2. What must succeed together? What if it runs twice, or halfway?
3. Which configuration, checked at startup?
4. What is logged, without personal data?

References: [Next.js, Data Security](https://nextjs.org/docs/app/guides/data-security), [Bogard, Vertical Slice Architecture](https://www.jimmybogard.com/vertical-slice-architecture/), [Bernhardt, Functional Core, Imperative Shell](https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell).
