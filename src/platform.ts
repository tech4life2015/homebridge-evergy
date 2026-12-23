import { join } from 'node:path';

import type { API, DynamicPlatformPlugin, Logging, MatterAccessory, PlatformAccessory, PlatformConfig } from 'homebridge';

import { HapAccessories } from './accessories/hap.js';
import { MatterMeters } from './accessories/matter.js';
import { collect } from './collector.js';
import { parseConfig, type EvergyConfig } from './config.js';
import { AuthError } from './evergy/errors.js';
import { DATA_DIRECTORY } from './settings.js';
import { AccountStore } from './store.js';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const FIRST_RETRY = 15 * MINUTE;
/** A restart does not need a new sign-in when the data is this fresh. */
const FRESH = HOUR;
/** Evergy publishes about daily, so tiles are only marked inactive after a longer silence. */
const STALE = 48 * HOUR;

export class EvergyPlatform implements DynamicPlatformPlugin {
  private readonly config?: EvergyConfig;
  private readonly hap?: HapAccessories;
  private readonly matter?: MatterMeters;
  private readonly directory: string;
  private known: AccountStore[] = [];
  private failures = 0;
  private timer?: NodeJS.Timeout;
  private stopped = false;

  constructor(private readonly log: Logging, rawConfig: PlatformConfig, private readonly api: API) {
    this.directory = join(api.user.storagePath(), DATA_DIRECTORY);
    try {
      this.config = parseConfig(rawConfig);
    } catch (error) {
      log.error((error as Error).message);
      return;
    }
    this.hap = new HapAccessories(api, log, this.config);
    this.matter = new MatterMeters(api, log, this.config);
    api.on('didFinishLaunching', () => {
      this.start().catch((error) => log.error('Could not start:', (error as Error).message));
    });
    api.on('shutdown', () => {
      this.stopped = true;
      clearTimeout(this.timer);
    });
  }

  configureAccessory(accessory: PlatformAccessory): void {
    this.hap?.restore(accessory);
  }

  configureMatterAccessory(accessory: MatterAccessory): void {
    this.matter?.restore(accessory);
  }

  private async start(): Promise<void> {
    if (this.config!.matterMeter && !this.api.matter) {
      this.log.info('Matter is off for this bridge, so usage will not reach Apple Home\'s Energy view. ' +
        'Turn on Matter in the bridge settings (Homebridge 2) to add it.');
    }
    this.known = await AccountStore.loadAll(this.directory, (message) => this.log.warn(message));
    const active = this.known.filter((store) => store.active);
    if (active.length > 0) {
      await this.publish();
    }
    const age = active.length > 0 ? Date.now() - Math.min(...active.map((store) => store.lastSuccess)) * 1000 : Infinity;
    this.schedule(age >= 0 && age < FRESH ? FRESH - age : 0);
  }

  private schedule(delay: number): void {
    if (!this.stopped) {
      this.timer = setTimeout(() => void this.poll(), delay);
    }
  }

  private async poll(): Promise<void> {
    const interval = this.config!.refreshHours * HOUR;
    try {
      const stores = await collect(this.config!, this.known, this.directory, this.log);
      this.known = [...stores, ...this.known.filter((store) => !stores.includes(store))];
      this.failures = 0;
      if (stores.length === 0) {
        this.log.warn('Signed in, but this Evergy login has no electric accounts');
      }
      this.schedule(interval);
    } catch (error) {
      if (error instanceof AuthError) {
        // Repeating a bad sign-in could lock the account, so wait for a restart.
        this.log.error(`${error.message}. Updates are paused until Homebridge restarts.`);
      } else {
        const delay = Math.min(interval, FIRST_RETRY * 2 ** this.failures++);
        this.log.warn(`Update failed: ${(error as Error).message}. Trying again in ${Math.round(delay / MINUTE)} minutes.`);
        this.schedule(delay);
      }
      if (!this.known.some((store) => store.active)) {
        return; // Nothing known yet: leave restored accessories alone.
      }
    }
    await this.publish();
  }

  private async publish(): Promise<void> {
    if (this.stopped) {
      return;
    }
    const stores = this.known.filter((store) => store.active);
    const healthy = stores.every((store) => Date.now() - store.lastSuccess * 1000 < STALE);
    try {
      this.hap!.sync(stores, healthy);
    } catch (error) {
      this.log.error('Could not update HomeKit accessories:', (error as Error).message);
    }
    try {
      await this.matter!.sync(stores);
    } catch (error) {
      this.log.error('Could not update the Matter meter:', (error as Error).message);
    }
  }
}
