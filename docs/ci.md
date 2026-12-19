# CI runners

The wiki workflow builds and validates the site on a self-hosted Linux x64 runner selected by
`SELF_HOSTED_LINUX_RUNNER`, and deploys GitHub Pages from the same label. GitHub-hosted runners are
only a fallback for untrusted fork pull requests.

## Runner policy

- Trusted runs (`push` to `main`, `workflow_dispatch`, deployment) use
  `vars.SELF_HOSTED_LINUX_RUNNER`. An unset variable skips the job instead of falling back silently
  to GitHub-hosted.
- Pull requests from forks run on `ubuntu-24.04` and never reach a self-hosted runner.
- Third-party actions stay pinned to a full commit SHA.

## Self-hosted tools

The self-hosted Linux image provides Node.js 26, Chromium, `lychee` 0.24.2 and persistent caches for
npm and Playwright. The build job skips `actions/setup-node`, the lychee cache and the lychee
download on `runner.environment == 'self-hosted'`; `npm ci` and `npm run check` still run against
the checked-out site.

The `deploy` job only runs on trusted non-pull-request events after the build succeeds, using the
same self-hosted label and the existing GitHub Pages permissions.
