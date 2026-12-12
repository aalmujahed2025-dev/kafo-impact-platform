import { AppData } from '../types';
import { INITIAL_DATA } from '../data/initialData';

const STORAGE_KEY = 'kafo_impact_platform_v1';

export function loadAppData(): AppData {
  if (typeof window === 'undefined') return INITIAL_DATA;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      saveAppData(INITIAL_DATA);
      return INITIAL_DATA;
    }
    const parsed = JSON.parse(saved);
    // Ensure all necessary keys exist
    return {
      ...INITIAL_DATA,
      ...parsed,
      settings: {
        ...INITIAL_DATA.settings,
        ...(parsed.settings || {}),
        badgeThresholds: {
          ...INITIAL_DATA.settings.badgeThresholds,
          ...(parsed.settings?.badgeThresholds || {}),
        },
      },
    };
  } catch (err) {
    console.error('Error loading app data from localStorage:', err);
    return INITIAL_DATA;
  }
}

export function saveAppData(data: AppData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Error saving app data to localStorage:', err);
  }
}

export function resetAppData(): AppData {
  if (typeof window === 'undefined') return INITIAL_DATA;
  localStorage.removeItem(STORAGE_KEY);
  saveAppData(INITIAL_DATA);
  return INITIAL_DATA;
}

export function downloadJsonBackup(data: AppData) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `بصمة_كفو_نسخة_احتياطية_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
