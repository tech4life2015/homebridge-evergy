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

**First release only**, from your own computer, with an [npm account](https://www.npmjs.com/signup):

```sh
npm login
npm publish
```

Then open the package's settings on npmjs.com and add a **trusted publisher**: GitHub Actions, this repository, workflow `release.yml`. No npm token has to be stored on GitHub.

**Every later release:**

1. Update `CHANGELOG.md`.
2. Run `npm version patch` (or `minor`, `major`) and `git push --follow-tags`.
3. Create a GitHub release for that tag. The Release workflow publishes it to npm.

Once it has been stable for a while, you can ask for the "Verified" badge at [homebridge/plugins](https://github.com/homebridge/plugins).
