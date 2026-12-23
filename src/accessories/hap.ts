import type { API, Logging, PlatformAccessory } from 'homebridge';

import type { EvergyConfig, Metric } from '../config.js';
import { PLATFORM_NAME, PLUGIN_NAME } from '../settings.js';
import type { AccountStore } from '../store.js';

const METRIC_NAMES: Record<Metric, string> = {
  latestDayUsage: 'Electricity Latest Day',
  billToDateUsage: 'Electricity This Bill',
  projectedUsage: 'Electricity Projected Bill',
  billToDateCost: 'Electricity Cost This Bill',
  projectedCost: 'Electricity Projected Cost',
};

export function metricValue(store: AccountStore, metric: Metric): number | null {
  switch (metric) {
  case 'latestDayUsage': return store.latestCompleteDay()?.kwh ?? null;
  case 'billToDateUsage': return store.forecast?.usageToDate ?? null;
  case 'projectedUsage': return store.forecast?.projectedUsage ?? null;
  case 'billToDateCost': return store.forecast?.costToDate ?? null;
  case 'projectedCost': return store.forecast?.projectedCost ?? null;
  }
}

/** Classic HomeKit accessories: one number tile per chosen figure. */
export class HapAccessories {
  private readonly accessories = new Map<string, PlatformAccessory>();

  constructor(
    private readonly api: API,
    private readonly log: Logging,
    private readonly config: EvergyConfig,
  ) {}

  restore(accessory: PlatformAccessory): void {
    this.accessories.set(accessory.UUID, accessory);
  }

  /** Make the published accessories match the stores. */
  sync(stores: AccountStore[], healthy: boolean): void {
    const wanted = new Set<string>();
    for (const store of stores) {
      const suffix = stores.length > 1 ? ` ${store.account.label}` : '';
      for (const metric of this.config.sensors) {
        const uuid = this.uuid(store, metric);
        const value = metricValue(store, metric);
        // Before the first value there is nothing honest to show, but keep a tile that already exists.
        if (value !== null || this.accessories.has(uuid)) {
          wanted.add(uuid);
          this.updateSensor(uuid, METRIC_NAMES[metric] + suffix, store, value, healthy);
        }
      }
    }
    for (const [uuid, accessory] of this.accessories) {
      if (!wanted.has(uuid)) {
        this.log.info(`Removing ${accessory.displayName}`);
        this.api.unregisterPlatformAccessories(PLUGIN_NAME, PLATFORM_NAME, [accessory]);
        this.accessories.delete(uuid);
      }
    }
  }

  private uuid(store: AccountStore, kind: string): string {
    return this.api.hap.uuid.generate(`${PLUGIN_NAME}:${store.id}:${kind}`);
  }

  private accessory(uuid: string, name: string, store: AccountStore, category: number, setup: (item: PlatformAccessory) => void) {
    const known = this.accessories.get(uuid);
    const accessory = known ?? new this.api.platformAccessory(name, uuid, category);
    const { Characteristic, Service } = this.api.hap;
    accessory.getService(Service.AccessoryInformation)!
      .setCharacteristic(Characteristic.Manufacturer, 'Evergy')
      .setCharacteristic(Characteristic.Model, 'Electric account')
      .setCharacteristic(Characteristic.SerialNumber, store.id);
    setup(accessory);
    if (!known) {
      this.log.info(`Adding ${name}`);
      this.accessories.set(uuid, accessory);
      this.api.registerPlatformAccessories(PLUGIN_NAME, PLATFORM_NAME, [accessory]);
    }
  }

  /** HomeKit has no kWh or currency type. A light sensor is the only one that shows a plain, wide-ranging number. */
  private updateSensor(uuid: string, name: string, store: AccountStore, value: number | null, healthy: boolean): void {
    const { Characteristic, Service } = this.api.hap;
    this.accessory(uuid, name, store, this.api.hap.Categories.SENSOR, (accessory) => {
      const service = accessory.getService(Service.LightSensor) ?? accessory.addService(Service.LightSensor, name);
      if (value !== null) {
        service.updateCharacteristic(Characteristic.CurrentAmbientLightLevel, Math.min(100_000, Math.max(0.0001, value)));
      }
      service.updateCharacteristic(Characteristic.StatusActive, healthy);
    });
  }
}
