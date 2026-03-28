import type { AppState } from '@/types';
import { generateSeedData } from './seedData';

const STORAGE_KEY = 'esg_tracker_v1';

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AppState;
  } catch {
    // ignore parse errors
  }
  return generateSeedData();
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // quota exceeded or private mode
  }
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY);
}
