export const COOKIE_CONSENT_STORAGE_KEY = 'urvaah_cookie_consent';
const CONSENT_VERSION = 1;
const GA_MEASUREMENT_ID = 'G-JR6NM5Q6PV0';

export const DEFAULT_PREFERENCES = {
  essential: true,
  preferences: false,
  analytics: false,
  marketing: false,
};

export const getSavedCookieConsent = () => {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== CONSENT_VERSION) {
      return null;
    }
    return {
      essential: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: parsed.updatedAt || null,
      version: CONSENT_VERSION,
    };
  } catch {
    return null;
  }
};

export const applyCookieConsent = (prefs) => {
  if (typeof window === 'undefined') return;

  const analyticsGranted = Boolean(prefs?.analytics);
  const marketingGranted = Boolean(prefs?.marketing);
  const preferencesGranted = Boolean(prefs?.preferences);

  // Respect analytics opt-out directly for Google Analytics
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = !analyticsGranted;

  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      analytics_storage: analyticsGranted ? 'granted' : 'denied',
      ad_storage: marketingGranted ? 'granted' : 'denied',
      ad_user_data: marketingGranted ? 'granted' : 'denied',
      ad_personalization: marketingGranted ? 'granted' : 'denied',
      functionality_storage: preferencesGranted ? 'granted' : 'denied',
      personalization_storage: preferencesGranted ? 'granted' : 'denied',
      security_storage: 'granted',
    });
  }
};

export const saveCookieConsent = (prefs) => {
  const payload = {
    essential: true,
    preferences: Boolean(prefs?.preferences),
    analytics: Boolean(prefs?.analytics),
    marketing: Boolean(prefs?.marketing),
    updatedAt: new Date().toISOString(),
    version: CONSENT_VERSION,
  };

  try {
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(payload));
    const encoded = encodeURIComponent(JSON.stringify({
      v: CONSENT_VERSION,
      p: payload.preferences ? 1 : 0,
      a: payload.analytics ? 1 : 0,
      m: payload.marketing ? 1 : 0,
    }));
    document.cookie = `${COOKIE_CONSENT_STORAGE_KEY}=${encoded}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Ignore storage errors in restricted browsing modes
  }

  applyCookieConsent(payload);
  return payload;
};

export const clearCookieConsent = () => {
  try {
    localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
    document.cookie = `${COOKIE_CONSENT_STORAGE_KEY}=; path=/; max-age=0; SameSite=Lax`;
  } catch {
    // Ignore storage errors
  }
  applyCookieConsent(DEFAULT_PREFERENCES);
};
