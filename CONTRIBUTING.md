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

**Merging a new version number to `main` publishes it.** In a pull request, run `npm version patch --no-git-tag-version` (or `minor`, `major`) and add a section for that version to `CHANGELOG.md`.

After the merge, the Release workflow tests the plugin, publishes it to npm, and creates the matching GitHub release from the changelog. Merges that leave the version alone publish nothing. npm never accepts the same version twice.

npm trusts the workflow through the package's **Trusted Publisher** setting on npmjs.com: GitHub Actions, this repository, workflow `release.yml`, with `npm publish` allowed. No npm token is stored on GitHub. npm drops a new or changed setting that has not published anything within 2 days.

Once it has been stable for a while, you can ask for the "Verified" badge at [homebridge/plugins](https://github.com/homebridge/plugins).
