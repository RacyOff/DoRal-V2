export interface PrivacyPreferences {
  version: 1;
  externalMedia: boolean;
  updatedAt: string;
}

export const privacyStorageKey = "doral-privacy-v1";
export const privacyChangeEvent = "doral:privacy-change";

export function readPrivacyPreferences(): PrivacyPreferences | null {
  try {
    const raw = window.localStorage.getItem(privacyStorageKey);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<PrivacyPreferences>;
    if (value.version !== 1 || typeof value.externalMedia !== "boolean") {
      return null;
    }
    return value as PrivacyPreferences;
  } catch {
    return null;
  }
}

export function savePrivacyPreferences(
  externalMedia: boolean,
): PrivacyPreferences {
  const preferences: PrivacyPreferences = {
    version: 1,
    externalMedia,
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(privacyStorageKey, JSON.stringify(preferences));
  } catch {
    // The preference still applies for this page view when storage is blocked.
  }

  document.dispatchEvent(
    new CustomEvent<PrivacyPreferences>(privacyChangeEvent, {
      detail: preferences,
    }),
  );
  return preferences;
}
