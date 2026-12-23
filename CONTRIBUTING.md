# Contributing

You need Node.js 22.12 or later.

```sh
npm install
npm run lint
npm run build
npm test
```

The tests use a stand-in for Evergy, so they need no account. To try the real service, run `node dist/cli.js` with `EVERGY_USERNAME` and `EVERGY_PASSWORD` set.

To run it in Homebridge, use a separate storage folder so your real bridge is untouched:

```sh
npx homebridge -D -U ./my-test-folder -P . --strict-plugin-resolution
```

Never commit credentials, account numbers or real usage.

## Releasing

The Homebridge UI finds plugins on npm, so a release there is what makes the plugin installable for everyone.

1. In a pull request, run `npm version patch --no-git-tag-version` (or `minor`, `major`) and update `CHANGELOG.md`.
2. After it is merged, create a GitHub release on `main` with a new tag for that version, such as `v0.1.1`. The Release workflow tests the plugin and publishes it to npm.

A pre-release does not publish. npm never accepts the same version twice, so every release needs a new number.

npm trusts the workflow through the package's **Trusted Publisher** setting on npmjs.com: GitHub Actions, this repository, workflow `release.yml`, with `npm publish` allowed. No npm token is stored on GitHub. npm drops a new or changed setting that has not published anything within 2 days.

Once it has been stable for a while, you can ask for the "Verified" badge at [homebridge/plugins](https://github.com/homebridge/plugins).
