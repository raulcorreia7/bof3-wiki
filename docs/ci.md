# CI runners

The wiki workflow builds, validates, and deploys the site on GitHub-hosted `ubuntu-26.04` runners
via `.github/workflows/pages.yml`.

## Jobs

- `changes`: inspects the pull request file list and skips the site build when a pull request only
  touches non-workflow files under `.github/`, `LICENSE`, `CODE_OF_CONDUCT.md`, or `SECURITY.md`.
  Pushes and manual dispatches always run the build.
- `build`: checks out full git history (`fetch-depth: 0`, used for Starlight last-updated dates),
  sets up Node.js from `.node-version` (Node 26), restores or installs SHA-256-verified `lychee`
  `0.24.2`, runs `npm ci --prefer-offline --no-audit --no-fund`, and runs `npm run check` (format,
  page template, Astro build, strict `tsc --noEmit`, Mermaid diagram checks, and offline link
  checks). Non-pull-request runs upload `dist` as a Pages artifact.
- `deploy`: runs only on non-pull-request events after `build` succeeds, publishing `dist` via
  `actions/deploy-pages`.

## Policy

- Third-party actions stay pinned to full commit SHAs.
- Workflows grant minimal permissions (`contents: read` at workflow level; `pull-requests: read` on
  `changes`; `pages: write` and `id-token: write` on `deploy`).
