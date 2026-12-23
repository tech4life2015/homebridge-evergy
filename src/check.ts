import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { PlatformConfig } from 'homebridge';

import { collect, type CollectorLog } from './collector.js';
import { parseConfig } from './config.js';
import type { FetchLike } from './evergy/http.js';
import type { BillForecast } from './evergy/opower.js';
import type { DayUsage } from './store.js';

export interface CheckedAccount {
  label: string;
  latestDay: DayUsage | null;
  forecast: BillForecast | null;
}

const silent: CollectorLog = { info: () => undefined, debug: () => undefined };

/** Sign in and download one week of usage without keeping anything. Throws if the login does not work. */
export async function checkLogin(raw: Partial<PlatformConfig>, log = silent, fetchImpl?: FetchLike): Promise<CheckedAccount[]> {
  const config = parseConfig({ ...raw, platform: 'Evergy', historyDays: 7 });
  const directory = await mkdtemp(join(tmpdir(), 'evergy-check-'));
  try {
    const stores = await collect(config, [], directory, log, fetchImpl);
    return stores.map((store) => ({
      label: store.account.label,
      latestDay: store.latestCompleteDay() ?? null,
      forecast: store.forecast,
    }));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
