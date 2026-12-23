#!/usr/bin/env node
/** Check an Evergy login outside Homebridge. Reads EVERGY_USERNAME and EVERGY_PASSWORD. */
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { collect } from './collector.js';
import { parseConfig } from './config.js';

const directory = await mkdtemp(join(tmpdir(), 'evergy-check-'));
try {
  const config = parseConfig({
    platform: 'Evergy',
    username: process.env.EVERGY_USERNAME,
    password: process.env.EVERGY_PASSWORD,
    historyDays: 7,
    declineMfaPrompt: process.argv.includes('--decline-mfa-prompt'),
  });
  const stores = await collect(config, [], directory, { info: console.log, debug: console.log });
  for (const store of stores) {
    console.log(`  ${store.reads.length} reads, newest ends ${new Date((store.reads.at(-1)?.end ?? 0) * 1000).toISOString()}`);
    console.log('  Bill:', store.forecast ?? 'no forecast available');
  }
} catch (error) {
  console.error(error instanceof Error && error.message.startsWith('Set your')
    ? 'Set EVERGY_USERNAME and EVERGY_PASSWORD first.'
    : `Failed: ${(error as Error).message}`);
  process.exitCode = 1;
} finally {
  await rm(directory, { recursive: true, force: true });
}
