#!/usr/bin/env node
/** Check an Evergy login outside Homebridge. Reads EVERGY_USERNAME and EVERGY_PASSWORD. */
import { checkLogin } from './check.js';

const { EVERGY_USERNAME: username, EVERGY_PASSWORD: password } = process.env;
if (!username || !password) {
  console.error('Set EVERGY_USERNAME and EVERGY_PASSWORD first.');
  process.exitCode = 1;
} else {
  try {
    const declineMfaPrompt = process.argv.includes('--decline-mfa-prompt');
    const accounts = await checkLogin({ username, password, declineMfaPrompt }, { info: console.log, debug: console.log });
    for (const account of accounts) {
      console.log('  Bill:', account.forecast ?? 'no forecast available');
    }
  } catch (error) {
    console.error(`Failed: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
