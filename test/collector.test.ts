import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { checkLogin } from '../src/check.js';
import { collect } from '../src/collector.js';
import { parseConfig } from '../src/config.js';
import { AuthError, ServiceError } from '../src/evergy/errors.js';
import { parseWidget } from '../src/evergy/login.js';
import { AccountStore, loadSignIn, saveSignIn } from '../src/store.js';
import { localDate, localMidnight, parseTimestamp } from '../src/time.js';
import { fakeEvergy, type FakeOptions } from './fakeEvergy.js';

const NOW = Date.parse('2026-07-15T15:00:00Z') / 1000;
const PUBLISHED = parseTimestamp('2026-07-14T00:00:00'); // Everything through July 13, local time.
const log = { info: () => undefined, debug: () => undefined };
const config = (extra = {}) => parseConfig({ platform: 'Evergy', username: 'user', password: 'pass', historyDays: 60, ...extra });

let directory: string;
beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'evergy-test-'));
});
afterEach(() => rm(directory, { recursive: true, force: true }));

const run = (options: Partial<FakeOptions> = {}, known: AccountStore[] = [], extra = {}, now = NOW) => {
  const fake = fakeEvergy({ publishedUntil: PUBLISHED, ...options });
  return { fake, result: collect(config(extra), known, directory, log, fake.fetch, now) };
};

describe('time', () => {
  it('uses Central offsets on both sides of daylight saving', () => {
    expect(localMidnight('2026-07-01')).toBe('2026-07-01T00:00:00-05:00');
    expect(localMidnight('2026-12-01')).toBe('2026-12-01T00:00:00-06:00');
    expect(localMidnight('2026-03-08')).toBe('2026-03-08T00:00:00-06:00');
    expect(localMidnight('2026-11-01')).toBe('2026-11-01T00:00:00-05:00');
    expect(parseTimestamp('2026-07-01T00:00:00.000-05:00')).toBe(parseTimestamp('2026-07-01'));
    expect(localDate(parseTimestamp('2026-07-01') - 1)).toBe('2026-06-30');
  });
});

describe('sign-in', () => {
  it.each([[false], [true]])('works with the legacy flow set to %s', async (legacyFlow) => {
    expect(await run({ legacyFlow }).result).toHaveLength(1);
  });

  it('reports wrong credentials as permanent', async () => {
    await expect(run({ password: 'different' }).result).rejects.toThrow(AuthError);
    await expect(run({}, [], { username: 'nobody' }).result).rejects.toThrow('does not recognise');
  });

  it('answers No to the MFA offer, whatever an older config says', async () => {
    const { fake, result } = run({ mfaPrompt: true }, [], { declineMfaPrompt: false });
    expect(await result).toHaveLength(1);
    expect(JSON.stringify(fake.calls)).toContain('"secure-account-option":"No"');
  });

  it('sends the password to the sign-in service only', async () => {
    const { fake, result } = run();
    await result;
    const withPassword = fake.calls.filter((call) => JSON.stringify(call.body).includes('pass"'));
    expect(withPassword.map((call) => call.url.host)).toEqual(['auth.pingone.com']);
  });

  it.each(['https://pingone.example', 'https://auth.pingone.com.example', 'https://auth.pingone.com@bad.example', 'http://auth.pingone.com', 'nonsense'])(
    'refuses a login page that names %s as the sign-in service', (root) => {
      const settings = ['company-id', 'sk-api-key', 'policy-id', 'post-processing-api', 'datasource-item-id']
        .map((name) => `data-davinci-${name}="x"`).join(' ');
      const page = (address: string) => `<div class="davinci-widget-wrapper" ${settings} data-davinci-api-root="${address}">`;
      expect(parseWidget(page('https://auth.pingone.com')).apiRoot).toBe('https://auth.pingone.com');
      expect(() => parseWidget(page(root))).toThrow('unexpected sign-in service');
    });
});

describe('sign-in result', () => {
  it('is remembered for the settings page', async () => {
    expect(await loadSignIn(directory)).toBeUndefined();
    await saveSignIn(directory, 'Evergy rejected this password', true);
    expect(await loadSignIn(directory)).toMatchObject({ error: 'Evergy rejected this password', refused: true });
    await saveSignIn(directory, null);
    expect(await loadSignIn(directory)).toMatchObject({ error: null, refused: false });
  });
});

describe('usage', () => {
  it.each([[false], [true]])('collects history without gaps or unpublished zeros (inclusive end: %s)', async (inclusiveEnd) => {
    const [store] = await run({ inclusiveEnd }).result;
    expect(store!.reads[0]!.start).toBe(parseTimestamp('2026-05-16'));
    expect(store!.reads.at(-1)!.end).toBe(PUBLISHED);
    expect(store!.reads).toHaveLength(59 * 24);
    expect(store!.reads.every((read, index) => index === 0 || read.start === store!.reads[index - 1]!.end)).toBe(true);
    expect(store!.latestCompleteDay()).toMatchObject({ date: '2026-07-13', kwh: 36, cost: expect.closeTo(5.04) });
    expect(store!.meterKwh).toBeCloseTo(59 * 36);
    expect(store!.forecast).toMatchObject({ usageToDate: 410.5, projectedCost: 180, periodStart: '2026-07-01' });
  });

  it('fills in usage that has no cost yet', async () => {
    const [store] = await run({ costUntil: PUBLISHED - 48 * 3600 }).result;
    expect(store!.reads).toHaveLength(59 * 24);
    expect(store!.reads.at(-1)!.cost).toBeNull();
    expect(store!.latestCompleteDay()!.cost).toBeNull();
    expect(store!.reads[0]!.cost).toBeCloseTo(0.21);
  });

  it('works when the cost endpoint fails and there is no forecast', async () => {
    const [store] = await run({ failCost: true, noForecast: true }).result;
    expect(store!.reads).toHaveLength(59 * 24);
    expect(store!.forecast).toBeNull();
  });

  it('ignores a partly published day', async () => {
    const [store] = await run({ publishedUntil: PUBLISHED + 5 * 3600 }).result;
    expect(store!.latestCompleteDay()!.date).toBe('2026-07-13');
  });

  it('counts daylight saving days as complete', async () => {
    const now = Date.parse('2026-03-10T15:00:00Z') / 1000;
    const [store] = await run({ publishedUntil: parseTimestamp('2026-03-09') }, [], {}, now).result;
    expect(store!.latestCompleteDay()).toMatchObject({ date: '2026-03-08', kwh: 23 * 1.5 });
  });

  it('keeps the meter monotonic across restarts, new data, corrections and longer backfills', async () => {
    const [first] = await run().result;
    const before = first!.meterKwh;

    const reload = async () => AccountStore.loadAll(directory, (message) => expect.fail(message));
    const next = run({ publishedUntil: PUBLISHED + 24 * 3600 }, await reload(), {}, NOW + 86400);
    const [second] = await next.result;
    expect(second!.meterKwh).toBeCloseTo(before + 36);
    // Only the last days are fetched again.
    expect(next.fake.calls.filter((call) => call.url.pathname.includes('/cost/'))).toHaveLength(1);

    const [corrected] = await run({ publishedUntil: PUBLISHED + 24 * 3600, kwhPerHour: 1 }, await reload(), {}, NOW + 86400).result;
    expect(corrected!.meterKwh).toBe(second!.meterKwh);

    const [longer] = await run({ publishedUntil: PUBLISHED + 24 * 3600 }, await reload(), { historyDays: 200 }, NOW + 86400).result;
    expect(longer!.reads.length).toBeGreaterThan(190 * 24);
    expect(longer!.meterKwh).toBeCloseTo(second!.meterKwh);
  });

  it('stops at the start of service', async () => {
    const [store] = await run({ oldest: '2026-07-01' }).result;
    expect(store!.reads).toHaveLength(13 * 24);
  });
});

describe('login test', () => {
  it('summarises a working login and explains a broken one', async () => {
    const { fetch } = fakeEvergy({ publishedUntil: Math.floor(Date.now() / 1000) - 36 * 3600 });
    const [account] = await checkLogin({ username: 'user', password: 'pass' }, undefined, fetch);
    expect(account).toMatchObject({ label: '6789', latestDay: { kwh: expect.any(Number) } });
    await expect(checkLogin({ username: 'user', password: 'wrong' }, undefined, fetch)).rejects.toThrow('rejected this password');
    await expect(checkLogin({}, undefined, fetch)).rejects.toThrow('username and password');
  });
});

describe('storage', () => {
  it('writes a CSV and sets a corrupt file aside', async () => {
    const [store] = await run().result;
    const csv = (await readFile(store!.csvPath, 'utf8')).split('\n');
    expect(csv[0]).toBe('start,end,kwh,cost_usd');
    expect(csv).toHaveLength(59 * 24 + 2);

    await writeFile(join(directory, 'account-abc.json'), '{broken');
    const messages: string[] = [];
    expect(await AccountStore.loadAll(directory, (message) => messages.push(message))).toHaveLength(1);
    expect(messages[0]).toContain('account-abc.json');
  });
});

describe('http', () => {
  it('turns network failures into retryable errors', async () => {
    const offline = () => Promise.reject(Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND' } }));
    await expect(collect(config(), [], directory, log, offline)).rejects.toThrow(ServiceError);
  });
});
