# Troubleshooting

## Check your login

Open the plugin's settings, enter your username and password, and select **Test sign-in**. It says what Evergy answered, and saves nothing.

Without the Homebridge UI, run this on the Homebridge server with your own details:

```sh
EVERGY_USERNAME='you@example.com' EVERGY_PASSWORD='your password' npx -p homebridge-evergy evergy-check
```

Your shell may keep the command, and so the password, in its history.

## "Evergy rejected this password" or "does not recognise this username"

Sign in at [evergy.com](https://www.evergy.com/log-in) with the same details. After a failed sign-in the plugin stops trying, so that it cannot lock your account. Correct the settings and restart Homebridge.

## Evergy asks about multifactor authentication

Evergy sometimes offers to set up multifactor authentication after the password. The plugin will not answer a security question for you, so it stops. Either:

- sign in at evergy.com and answer it yourself, then restart Homebridge, or
- turn on **Decline MFA prompt**, which answers "No" each time.

The plugin cannot sign in to an account that has multifactor authentication turned on.

## The newest day is missing

Evergy usually publishes about a day late. The plugin skips a day until all its hours are in, so compare with the usage page at evergy.com before reporting a problem.

## Nothing in Apple Home's Energy view

- Check that your iPhone and home hub run iOS 27 or later.
- Check that Matter is on for the bridge that runs this plugin. The Homebridge log says so at startup if it is off.
- Check that you added the bridge's **Matter** code, not only its HomeKit code.
- The first reading sets the starting point. Usage shows only once Evergy publishes more.
- The meter has no live power reading, because Evergy does not provide one. **Show average power on the Matter meter** fills it with an estimate from the newest published hour.

## A tile shows lux

That is expected: 31 lux means 31 kWh or $31. See [Number tiles](../README.md#number-tiles).

## Start over

Stop Homebridge, delete the `homebridge-evergy` folder in your Homebridge storage folder, and start it again. This deletes saved history. Evergy keeps roughly three years, so the plugin can download it again.

## Report a problem

Open an issue with the plugin's log lines and your Homebridge and Node.js versions. The log shows only the last four digits of your account number. Never post your password or the whole `config.json`.
