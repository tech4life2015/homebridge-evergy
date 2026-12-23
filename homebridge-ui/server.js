import { join } from 'node:path';

import { HomebridgePluginUiServer } from '@homebridge/plugin-ui-utils';

import { DATA_DIRECTORY } from '../dist/settings.js';
import { AccountStore } from '../dist/store.js';

/** Serves saved usage to the settings page. Never contacts Evergy. */
class EvergyUiServer extends HomebridgePluginUiServer {
  constructor() {
    super();
    this.onRequest('/usage', () => this.usage());
    this.ready();
  }

  async usage() {
    const directory = join(this.homebridgeStoragePath, DATA_DIRECTORY);
    const stores = await AccountStore.loadAll(directory, (message) => console.warn(message));
    return stores.filter((store) => store.active).map((store) => ({
      label: store.account.label,
      updated: store.lastSuccess,
      forecast: store.forecast,
      days: store.dailyUsage(),
      csvPath: store.csvPath,
    }));
  }
}

new EvergyUiServer();
