# wogglesl.github.io

Project overview site for the WoggleSL organisation, published at https://wogglesl.github.io.

SvelteKit (Svelte 5), static adapter, pnpm. The site renders only from `src/lib/data/projects.json`, which is produced by `scripts/fetch-projects.mjs` from the GitHub GraphQL API (org Projects v2, open issues and releases of WoggleSL/woggle).

## Development

```sh
pnpm install
GH_TOKEN=... pnpm fetch   # optional, refreshes the JSON
pnpm dev
pnpm build
```

## Deployment

`.github/workflows/deploy.yml` runs on push to main, every 30 minutes and on manual dispatch. It refreshes the data when the `PROJECTS_TOKEN` secret is set (a fine-grained token with read access to the organisation's projects and to the woggle repository's issues). Without the secret it builds from the committed JSON.
