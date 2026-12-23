# Changelog

This project follows [Semantic Versioning](https://semver.org/).

## 0.2.1

- Simpler settings page: sign in, then add the meter to Apple Home. The login boxes are now part of the sign-in step, and settings you rarely need are under **More settings**.
- Once the meter is in Apple Home, the pairing instructions disappear.
- The settings page shows when the plugin last connected to Evergy.

## 0.2.0

- Security: your password now goes only to PingOne, the sign-in service Evergy uses, even if Evergy's login page names a different one.
- Releases are now built and published in separate steps, so build tools cannot publish to npm.

## 0.1.2

- Removed the **Test sign-in** button from the plugin settings. The Homebridge log shows whether the sign-in worked.

## 0.1.1

- First version published by GitHub, with a signed record of where it was built. The plugin itself is unchanged.

## 0.1.0

First release.

- Signs in to Evergy and downloads hourly usage, cost and bill forecast from Opower
- Matter electricity meter for Apple Home's Energy view, with Matter turned on by default for new installs
- **Test sign-in** button in the plugin settings
- Usage history chart in the plugin settings, and a CSV file of every hour
