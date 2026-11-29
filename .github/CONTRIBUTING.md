# Contributing

## Before opening a change

Search existing issues and pull requests. Use a feature request for product changes and a bug report for reproducible defects. Report vulnerabilities through GitHub Security Advisories, not a public issue.

## Local setup

Requires Node.js 24.18 or newer and npm.

```sh
npm ci --ignore-scripts --allow-git=none
cp tools/config/.env.example tools/config/.env
cp tools/config/.dev.vars.example tools/config/.dev.vars
npm run db:migrate
```

Run `npm run dev:api` and `npm run dev` in separate terminals. Never commit credentials or private repository content.

## Changes

- Keep the change focused and follow existing patterns
- Add tests for consumer-visible behaviour and security boundaries
- Use concise comments only for non-obvious reasons or invariants
- Use a Conventional Commit title such as `fix: reject unsafe redirect targets`
- Run `npm run validate` before opening a pull request

Pull requests must explain the user-visible result, verification performed and any remaining risk. Screenshots are expected for interface changes.
