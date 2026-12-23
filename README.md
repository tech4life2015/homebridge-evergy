<p align="center">
  <img src="https://github.com/homebridge/branding/raw/latest/logos/homebridge-wordmark-logo-vertical.png" width="150" alt="Homebridge">
</p>

<div align="center">

# Homebridge Evergy

Your Evergy electric usage in Apple Home.

[![npm version](https://img.shields.io/npm/v/homebridge-evergy)](https://www.npmjs.com/package/homebridge-evergy)
[![npm downloads](https://img.shields.io/npm/dt/homebridge-evergy)](https://www.npmjs.com/package/homebridge-evergy)
[![Build](https://github.com/tech4life2015/homebridge-evergy/actions/workflows/build.yml/badge.svg)](https://github.com/tech4life2015/homebridge-evergy/actions/workflows/build.yml)

</div>

Homebridge Evergy signs in to your Evergy account, downloads your usage from Opower (the service behind Evergy's usage pages), and publishes it to Apple Home.

> [!NOTE]
> **Built with AI.** The code is developed by [Claude Code](https://claude.com/claude-code), and tested and used by humans.

> [!IMPORTANT]
> **This is not a live power meter.** Evergy publishes usage in batches, usually about a day late. The plugin shows the newest data Evergy has released. For live watts you need a monitor on your electrical panel.

> [!IMPORTANT]
> **Matter must be on.** Apple Home's Energy section only reads usage through Matter, so the normal HomeKit code does not work for this plugin. New installs turn Matter on for you. You then [add the Matter code](#add-the-meter-to-apple-home) in the Home app.

![Usage history in the plugin settings, shown with sample data](docs/images/history.png)

## What you get

| | Where it appears | Needs |
| --- | --- | --- |
| **Electricity meter** | Apple Home's Energy view | iOS 27, Homebridge 2.5 or later, Matter turned on |
| **Usage history** by day and month, with cost | The plugin's settings in Homebridge | Homebridge UI |
| **Every hour as a CSV file** | Your Homebridge server | Nothing else |

## Install

1. In the Homebridge UI, open **Plugins** and search for `homebridge-evergy`.
2. Install it, and enter your evergy.com username and password on the settings page.
3. Save and restart Homebridge. The first download takes up to a minute or so. After that, the settings page says **Connected to Evergy**. If it does not, the Homebridge log says why.

Or from a terminal:

```sh
npm install -g homebridge-evergy
```

To try the newest code before it is released, open the terminal in the Homebridge UI and run this. It needs Git, and builds the plugin on your server:

```sh
npm install git+https://github.com/tech4life2015/homebridge-evergy.git
```

### Add the meter to Apple Home

1. Open the plugin's settings and check that they say **Matter is on**. If not, select **Turn on Matter**, save, and restart Homebridge. Unless your main bridge already uses Matter, a new install gives the plugin its own bridge with only Matter on.
2. In the Homebridge UI, open the plugin's menu, choose **Child Bridge Config**, and find the **Matter** code.
3. In Apple Home, choose **Add Accessory** and scan it.

The Energy view shows the meter as **All Home**, in watts. That is your average over the newest hour Evergy has published, usually from yesterday, even though Apple Home presents it as current. To leave it blank, turn off **Show average power on the meter**.

## Settings

| Setting | Key | Default | |
| --- | --- | --- | --- |
| Evergy username | `username` | | Required |
| Evergy password | `password` | | Required |
| Check for new usage every (hours) | `refreshHours` | `6` | 1 to 24 |
| Days of past usage to download | `historyDays` | `90` | 7 to 1095 |
| Show average power on the meter | `matterEstimatedPower` | `true` | Average watts of the newest published hour, usually from yesterday |

```json
{
  "platforms": [
    {
      "platform": "Evergy",
      "name": "Evergy",
      "username": "you@example.com",
      "password": "your password"
    }
  ]
}
```

## Limits

- Accounts with multifactor authentication turned on are not supported. If Evergy offers to set it up during sign-in, the plugin [answers "No"](docs/troubleshooting.md#evergy-asks-about-multifactor-authentication).
- Apple Home cannot load past usage from a plugin. Its Energy view starts from the day you add the meter; older usage is in the plugin's settings.
- Usage reaches Apple Home when Evergy publishes it, so Apple Home may place it on the day it arrived.
- For homes with solar, the meter counts energy taken from the grid. Hours with net export count as zero there, and as negative numbers in the history and CSV.
- Evergy has no public API for this. A change to its website can break the plugin until it is updated.

## Privacy

Your username and password stay in your Homebridge `config.json` and go only to Evergy's sign-in service. Usage goes from Opower to your Homebridge server. The plugin sends nothing anywhere else.

## Help

- [Troubleshooting](docs/troubleshooting.md)
- [How it works](docs/how-it-works.md)
- [Report a problem](https://github.com/tech4life2015/homebridge-evergy/issues)
- [Contributing and releasing](CONTRIBUTING.md)

## Support this plugin

The plugin is free. If it is useful to you, you can [buy me a coffee](https://buymeacoffee.com/foroic) to support updates.

## Credits

The Evergy sign-in and Opower formats come from [tronikos/opower](https://github.com/tronikos/opower), which also powers Home Assistant's Opower integration.

Unofficial. Not affiliated with or endorsed by Evergy, Inc. or Oracle. [Apache 2.0 license](LICENSE).
