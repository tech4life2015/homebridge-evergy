# Troubleshooting

## Check your login

After you save your username and password and restart Homebridge, the settings page says **Connected** and when it last checked. If the sign-in did not work, the page and the Homebridge log say what Evergy answered. To change your login, select **Update sign-in**.

To check a login without saving it, run this on the Homebridge server with your own details:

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
- Check that the plugin's settings page says **Matter is on**. If not, select **Turn on Matter**, save, and restart Homebridge.
- Check that you added the bridge's **Matter** code. The HomeKit code cannot carry energy readings.
- The first reading sets the starting point. Usage shows only once Evergy publishes more.
- Check that **Show average power on the meter** is on. The watts are an average for the newest published hour, not a live reading, so they change only when Evergy publishes more.

## Start over

Stop Homebridge, delete the `homebridge-evergy` folder in your Homebridge storage folder, and start it again. This deletes saved history. Evergy keeps roughly three years, so the plugin can download it again.

## Report a problem

Open an issue with the plugin's log lines and your Homebridge and Node.js versions. The log shows only the last four digits of your account number. Never post your password or the whole `config.json`.
