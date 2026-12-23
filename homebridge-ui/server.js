import { join } from 'node:path';

import { HomebridgePluginUiServer } from '@homebridge/plugin-ui-utils';

import { checkLogin } from '../dist/check.js';
import { DATA_DIRECTORY } from '../dist/settings.js';
import { AccountStore } from '../dist/store.js';

/** Backs the settings page: shows saved usage, and tests a login when asked. */
class EvergyUiServer extends HomebridgePluginUiServer {
  constructor() {
    super();
    this.onRequest('/usage', () => this.usage());
    this.onRequest('/test-login', (config) => this.testLogin(config));
    this.ready();
  }

  /** Uses the details on the page, saved or not. A failed login is an answer, not an error. */
  async testLogin(config) {
    try {
      return { ok: true, accounts: await checkLogin(config ?? {}) };
    } catch (error) {
      return { ok: false, message: error.message };
    }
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
