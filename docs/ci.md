# CI runners

The wiki workflow builds and validates the site on a self-hosted Linux x64 runner when
`SELF_HOSTED_LINUX_RUNNER` is configured, `vars.USE_GITHUB_HOSTED_RUNNERS` is not `'true'`, and the
repository owner triggers the run. Otherwise it uses `ubuntu-24.04` so checks and Pages deployment
still run. Pull requests from forks and `pull_request_target` runs always use `ubuntu-24.04` and
never reach a self-hosted runner.

## Runner policy

- Trusted runs by the repository owner use `vars.SELF_HOSTED_LINUX_RUNNER` when it is set and
  `vars.USE_GITHUB_HOSTED_RUNNERS != 'true'`.
- When the variable is unset, `vars.USE_GITHUB_HOSTED_RUNNERS` is `'true'`, or another actor
  triggers the run, the workflow uses `ubuntu-24.04` instead of skipping checks or deployment.
- Pull requests from forks and `pull_request_target` runs use `ubuntu-24.04` and never reach a
  self-hosted runner.
- Third-party actions stay pinned to a full commit SHA.

## Runner tools

The self-hosted Linux image provides Node.js 26, Chromium, `lychee` 0.24.2 and persistent caches for
npm and Playwright. The build job skips `actions/setup-node`, the lychee cache and the lychee
download on `runner.environment == 'self-hosted'`; those setup steps run on GitHub-hosted runners.
`npm ci` and `npm run check` still run against the checked-out site on both runner types.

The `deploy` job only runs on non-pull-request events after the build succeeds, using the same
runner selection and the existing GitHub Pages permissions.
