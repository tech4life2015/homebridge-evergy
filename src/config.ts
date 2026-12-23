import type { PlatformConfig } from 'homebridge';

export interface EvergyConfig {
  username: string;
  password: string;
  refreshHours: number;
  historyDays: number;
  matterEstimatedPower: boolean;
}

function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  const number = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.min(max, Math.max(min, number));
}

/** Validate the raw Homebridge config. Throws with a user-readable message. */
export function parseConfig(raw: PlatformConfig): EvergyConfig {
  const username = typeof raw.username === 'string' ? raw.username.trim() : '';
  const password = typeof raw.password === 'string' ? raw.password : '';
  if (!username || !password) {
    throw new Error('Set your evergy.com username and password in the plugin settings.');
  }
  return {
    username,
    password,
    refreshHours: clampNumber(raw.refreshHours, 6, 1, 24),
    historyDays: Math.round(clampNumber(raw.historyDays, 90, 7, 1095)),
    matterEstimatedPower: raw.matterEstimatedPower !== false,
  };
}
