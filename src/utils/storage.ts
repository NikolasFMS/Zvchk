import type {ActiveMatch, AppSettings, Player, SavedPreferences} from '../types/game';

// Strictly namespaced storage keys so other apps hosted on the same github.io domain are NEVER touched
export const STORAGE_PREFIX = 'ozvuchka_soundbox_v1__';
const KEYS = {
  MATCH: `${STORAGE_PREFIX}active_match`,
  SETTINGS: `${STORAGE_PREFIX}settings`,
  PREFS: `${STORAGE_PREFIX}preferences`,
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'ru',
  theme:
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light',
  soundEnabled: true,
  hapticsEnabled: true,
  wakeLockEnabled: true,
};

export function createDefaultPlayers(lang: 'ru' | 'en' = 'ru'): Player[] {
  const names =
    lang === 'ru'
      ? ['Аня', 'Максим', 'Сабина', 'Доменико']
      : ['Anna', 'Max', 'Sabina', 'Domenico'];
  return names.map((name, idx) => ({
    id: `p_${idx + 1}`,
    name,
    colorIndex: idx % 7,
  }));
}

export const DEFAULT_PREFS: SavedPreferences = {
  players: createDefaultPlayers('ru'),
  lastConfig: {
    deckMode: 'full',
    funnyMode: 'classic',
    useDoubleSound: true,
    timerSeconds: 13,
  },
  usedDeckCardIds: [],
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadPreferences(): SavedPreferences {
  try {
    const raw = localStorage.getItem(KEYS.PREFS);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<SavedPreferences>;
    const players =
      Array.isArray(parsed.players) && parsed.players.length >= 3 && parsed.players.length <= 7
        ? parsed.players
        : DEFAULT_PREFS.players;
    const usedDeckCardIds = Array.isArray(parsed.usedDeckCardIds)
      ? parsed.usedDeckCardIds.filter((id): id is string => typeof id === 'string')
      : [];
    return {
      players,
      lastConfig: {
        ...DEFAULT_PREFS.lastConfig,
        ...(parsed.lastConfig || {}),
      },
      usedDeckCardIds,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: SavedPreferences): void {
  try {
    localStorage.setItem(KEYS.PREFS, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveMatch(): ActiveMatch | null {
  try {
    const raw = localStorage.getItem(KEYS.MATCH);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveMatch;
    if (!parsed || !parsed.id || !Array.isArray(parsed.players) || parsed.players.length < 3) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveMatch(match: ActiveMatch | null): void {
  try {
    if (!match) {
      localStorage.removeItem(KEYS.MATCH);
    } else {
      localStorage.setItem(KEYS.MATCH, JSON.stringify(match));
    }
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Safely reinstalls/refreshes ONLY this app's Service Worker and Cache Storage entries
 * without touching any other apps on the same github.io domain or any saved match/players/settings.
 */
export async function reinstallAppPreservingSaves(
  currentMatch: ActiveMatch | null,
  currentSettings: AppSettings,
  currentPrefs: SavedPreferences
): Promise<void> {
  // 1. Explicitly commit latest state snapshot before refresh
  saveSettings(currentSettings);
  savePreferences(currentPrefs);
  saveActiveMatch(currentMatch);

  const appScopeUrl = new URL('./', window.location.href).href;

  // 2. Unregister ONLY service workers scoped strictly to THIS app's exact URL
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations
          .filter((reg) => {
            if (reg.scope === appScopeUrl) return true;
            const scriptUrl =
              reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || '';
            return scriptUrl.startsWith(appScopeUrl);
          })
          .map((reg) => reg.unregister())
      );
    } catch {
      // Continue safely
    }
  }

  // 3. Delete ONLY Cache Storage buckets strictly owned by ozvuchka-soundbox-v1
  if ('caches' in window) {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith('ozvuchka-soundbox-v1'))
          .map((name) => caches.delete(name))
      );
    } catch {
      // Continue safely
    }
  }

  // 4. Clean reload with cache-busting query param
  const nextUrl = new URL(window.location.href);
  nextUrl.searchParams.set('refresh', String(Date.now()));
  window.location.replace(nextUrl.toString());
}
