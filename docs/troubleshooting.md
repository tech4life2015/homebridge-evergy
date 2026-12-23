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

Evergy sometimes offers to set up multifactor authentication after the password. The plugin always answers "No", because it cannot enter the codes that Evergy would then ask for. This changes nothing on an account that already has it turned on, and you can still turn it on yourself at evergy.com.

The plugin cannot sign in to an account that has multifactor authentication turned on.

## The newest day is missing

Evergy usually publishes about a day late. The plugin skips a day until all its hours are in, so compare with the usage page at evergy.com before reporting a problem.

## Nothing in Apple Home's Energy view

- Check that your iPhone and home hub run iOS 27 or later.
- Check that Matter is on for the bridge that runs this plugin. The Homebridge log says so at startup if it is off.
- Check that you added the bridge's **Matter** code, not only its HomeKit code.
- The first reading sets the starting point. Usage shows only once Evergy publishes more.
- Check that **Show average power on the Matter meter** is on. The watts are an average for the newest published hour, not a live reading, so they change only when Evergy publishes more.

## A tile shows lux

That is expected: 31 lux means 31 kWh or $31. See [Number tiles](../README.md#number-tiles).

## Start over

Stop Homebridge, delete the `homebridge-evergy` folder in your Homebridge storage folder, and start it again. This deletes saved history. Evergy keeps roughly three years, so the plugin can download it again.

## Report a problem

Open an issue with the plugin's log lines and your Homebridge and Node.js versions. The log shows only the last four digits of your account number. Never post your password or the whole `config.json`.
