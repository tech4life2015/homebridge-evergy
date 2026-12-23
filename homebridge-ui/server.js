import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { HomebridgePluginUiServer } from '@homebridge/plugin-ui-utils';

import { DATA_DIRECTORY, PLATFORM_NAME, PLUGIN_NAME } from '../dist/settings.js';
import { AccountStore, loadSignIn } from '../dist/store.js';

/** Backs the settings page: shows saved usage and the Matter setup. */
class EvergyUiServer extends HomebridgePluginUiServer {
  constructor() {
    super();
    this.onRequest('/usage', () => this.usage());
    this.onRequest('/sign-in', () => this.signIn());
    this.onRequest('/matter', () => this.matter());
    this.ready();
  }

  /** Whether the main bridge already offers Matter, a Matter port that no other bridge is set to use, and whether the meter is paired. */
  async matter() {
    const config = JSON.parse(await readFile(this.homebridgeConfigPath, 'utf8'));
    const { bridge, platforms = [], accessories = [], matterPorts } = config;
    const blocks = [...platforms, ...accessories];
    const taken = new Set([
      bridge?.port, bridge?.matter?.port,
      ...blocks.flatMap((block) => [block.port, block._bridge?.port, block._bridge?.matter?.port]),
    ].map(Number));
    // Homebridge's own default range.
    let port = matterPorts?.start ?? 5530;
    while (taken.has(port)) {
      port++;
    }
    const { matter } = bridge ?? {};
    return { mainBridge: Boolean(matter) && matter.enabled !== false && !matter.externalsOnly, port, paired: await this.paired(config) };
  }

  /** True once the bridge that carries the meter has been added to Apple Home, or to another Matter app. */
  async paired({ bridge, platforms = [] }) {
    const own = platforms.find(({ platform }) => [PLATFORM_NAME, `${PLUGIN_NAME}.${PLATFORM_NAME}`].includes(platform));
    const username = (own?._bridge ?? bridge)?.username ?? '';
    const read = async (file) => JSON.parse(await readFile(join(this.homebridgeStoragePath, 'matter', username.replaceAll(':', ''), file), 'utf8'));
    try {
      const [{ commissioned }, accessories] = await Promise.all([read('commissioning.json'), read('accessories.json')]);
      return commissioned === true && accessories.some(({ plugin }) => plugin === PLUGIN_NAME);
    } catch {
      // Homebridge writes these files once the bridge has run. Without them, show the instructions.
      return false;
    }
  }

  /** Versions before 0.2.1 saved usage without a sign-in result, so fall back to when usage last arrived. */
  async signIn() {
    const directory = join(this.homebridgeStoragePath, DATA_DIRECTORY);
    const result = await loadSignIn(directory);
    if (result) {
      return result;
    }
    const stores = (await AccountStore.loadAll(directory, (message) => console.warn(message))).filter((store) => store.active);
    return stores.length > 0 ? { time: Math.max(...stores.map((store) => store.lastSuccess)), error: null, refused: false } : null;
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
