# How it works

```
evergy.com sign-in  ->  Opower token  ->  usage, cost, bill forecast  ->  saved on your server  ->  Matter meter, tiles, history
```

1. **Sign in.** Evergy uses a PingOne sign-in widget. The plugin follows the same steps as a browser, then asks Evergy for a token for Opower. It signs in again for each check and never saves the token.
2. **Download.** Hourly usage and cost come from Opower's data browser, in 26-day pieces. Usage without a published price is filled in from a second endpoint. After the first download, each check covers the last week again, to pick up corrections.
3. **Save.** Everything goes in the `homebridge-evergy` folder inside your Homebridge storage folder: one JSON file and one CSV file per account.
4. **Publish.** Homebridge sends the numbers to Apple Home.

## Why it signs in as you

Oracle documents an official [Opower API](https://docs.oracle.com/en/industries/utilities/integration-hub/), but its keys go to utilities and their approved partners, not to customers. The plugin instead uses your own Evergy login and reads the same data as Evergy's usage pages. The bill forecast uses the query from Oracle's GraphQL guide.

## The meter reading

A meter must never run backwards, or Apple Home would record nonsense. The plugin adds up every hour since the first download and keeps the highest total it has reported. If Evergy later lowers an earlier hour, the meter waits until new usage catches up. Downloading more history later does not change the reading.

## When something fails

| Problem | What the plugin does |
| --- | --- |
| Wrong login, or Evergy needs an answer from you | Stops until Homebridge restarts |
| Network or service problem | Tries again after 15 minutes, then 30, 60 and so on, up to your refresh interval |
| Bill forecast missing | Keeps the last forecast and updates everything else |
| No successful check for 48 hours | Marks the number tiles inactive |

## Code map

| File | |
| --- | --- |
| `src/evergy/login.ts` | Evergy sign-in |
| `src/evergy/opower.ts` | Opower requests |
| `src/collector.ts` | One full check |
| `src/store.ts` | Saved data, daily totals, meter reading |
| `src/platform.ts` | Homebridge entry point and schedule |
| `src/accessories/` | HomeKit tiles and Matter meter |
| `homebridge-ui/` | Settings page with the history chart |
