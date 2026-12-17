import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import {
  DEFAULT_PREFERENCES,
  getSavedCookieConsent,
  saveCookieConsent,
  applyCookieConsent,
} from '../../utils/cookieConsent';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

const COOKIE_CATEGORIES = [
  {
    key: 'essential',
    title: 'Strictly Necessary Cookies',
    description: 'Required for core site functionality such as shopping bag, checkout, authentication, and security.',
    locked: true,
  },
  {
    key: 'preferences',
    title: 'Preferences & Functional',
    description: 'Remembers your browsing preferences, recently viewed items, and storefront choices.',
    locked: false,
  },
  {
    key: 'analytics',
    title: 'Analytics & Performance',
    description: 'Helps us understand how visitors interact with House of Urvaah so we can improve performance.',
    locked: false,
  },
  {
    key: 'marketing',
    title: 'Marketing & Personalization',
    description: 'Used to deliver relevant collection highlights and measure campaign effectiveness.',
    locked: false,
  },
];

export const CookieConsentBanner = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);

  useModalScrollLock(showPreferences, () => setShowPreferences(false));

  useEffect(() => {
    const saved = getSavedCookieConsent();
    if (saved) {
      setPreferences({
        essential: true,
        preferences: saved.preferences,
        analytics: saved.analytics,
        marketing: saved.marketing,
      });
      applyCookieConsent(saved);
      setShowBanner(false);
    } else {
      setShowBanner(true);
    }

    const handleOpenPreferences = () => {
      const current = getSavedCookieConsent();
      if (current) {
        setPreferences({
          essential: true,
          preferences: current.preferences,
          analytics: current.analytics,
          marketing: current.marketing,
        });
      }
      setShowPreferences(true);
    };

    window.addEventListener('open-cookie-preferences', handleOpenPreferences);
    return () => window.removeEventListener('open-cookie-preferences', handleOpenPreferences);
  }, []);

  const handleAcceptAll = () => {
    const next = { essential: true, preferences: true, analytics: true, marketing: true };
    saveCookieConsent(next);
    setPreferences(next);
    setShowBanner(false);
    setShowPreferences(false);
  };

  const handleRejectNonEssential = () => {
    const next = { essential: true, preferences: false, analytics: false, marketing: false };
    saveCookieConsent(next);
    setPreferences(next);
    setShowBanner(false);
    setShowPreferences(false);
  };

  const handleSavePreferences = () => {
    saveCookieConsent(preferences);
    setShowBanner(false);
    setShowPreferences(false);
  };

  const toggleCategory = (key) => {
    if (key === 'essential') return;
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <>
      {/* Persistent Bottom Cookie Consent Banner */}
      <AnimatePresence>
        {showBanner && !showPreferences && (
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Cookie consent"
            className="fixed bottom-20 left-3 right-3 sm:bottom-20 sm:left-auto sm:right-5 sm:w-full sm:max-w-[540px] z-[60] bg-white/95 backdrop-blur-md border border-ui-card-border shadow-[0_12px_40px_rgba(0,0,0,0.14)] rounded-[20px] p-5 sm:p-6 font-serif text-brand-dark"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-brand-powder-blue border border-brand-powder-blue flex items-center justify-center shrink-0 mt-0.5">
                <Cookie className="w-4 h-4 text-neutral-800 stroke-[1.75]" />
              </div>
              <div className="space-y-1.5 min-w-0">
                <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-dark">
                  Cookie Preferences
                </h2>
                <p className="text-[11px] sm:text-xs font-sans text-neutral-600 leading-relaxed">
                  We use essential cookies to keep our store running and optional cookies to enhance your experience and analyze traffic. Read our{' '}
                  <Link
                    to="/cookie-policy"
                    className="underline text-neutral-900 hover:text-black font-medium"
                  >
                    Cookie Policy
                  </Link>.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 whitespace-nowrap rounded-lg bg-ui-cta hover:bg-ui-cta-hover text-ui-cta-text text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.16em] uppercase py-2.5 px-4 transition-colors cursor-pointer"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={handleRejectNonEssential}
                className="flex-1 whitespace-nowrap rounded-lg bg-white hover:bg-neutral-50 text-neutral-900 border border-neutral-300 text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.14em] uppercase py-2.5 px-4 transition-colors cursor-pointer"
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                onClick={() => setShowPreferences(true)}
                className="inline-flex whitespace-nowrap rounded-lg items-center justify-center gap-1.5 bg-brand-powder-blue-soft hover:bg-ui-selected-bg text-neutral-800 border border-neutral-200 text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.12em] uppercase py-2.5 px-4 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Customize</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detailed Cookie Preferences Modal */}
      <AnimatePresence>
        {showPreferences && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto"
            onClick={() => setShowPreferences(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Customize cookie preferences"
              className="relative w-full max-w-xl bg-white border border-ui-card-border shadow-2xl rounded-[20px] font-serif text-brand-dark max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="px-5 py-4 sm:px-6 border-b border-neutral-200 flex items-center justify-between bg-brand-powder-blue-soft">
                <div>
                  <span className="text-[10px] tracking-[0.15em] uppercase text-neutral-400 font-serif block mb-1">
                    HOUSE OF URVAAH
                  </span>
                  <h3 className="text-sm sm:text-base font-normal tracking-[0.15em] uppercase text-brand-dark">
                    Manage Cookie Preferences
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPreferences(false)}
                  aria-label="Close cookie preferences"
                  className="p-2 text-neutral-600 hover:text-black transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-4 font-sans">
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Choose which categories of cookies you want to allow. Essential cookies remain active to ensure core storefront and checkout functionality works properly. View our{' '}
                  <Link
                    to="/cookie-policy"
                    onClick={() => setShowPreferences(false)}
                    className="underline text-neutral-900 font-medium"
                  >
                    Cookie Policy
                  </Link>.
                </p>

                <div className="divide-y divide-neutral-200 border border-neutral-200">
                  {COOKIE_CATEGORIES.map((cat) => {
                    const enabled = cat.locked ? true : Boolean(preferences[cat.key]);
                    return (
                      <div
                        key={cat.key}
                        className="p-3.5 sm:p-4 flex items-start justify-between gap-4 bg-white"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-neutral-900 tracking-wide">
                              {cat.title}
                            </span>
                            {cat.locked && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-neutral-100 text-neutral-600 text-[9px] uppercase tracking-wider font-semibold">
                                <ShieldCheck className="w-3 h-3" />
                                Always Active
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-neutral-600 leading-relaxed">
                            {cat.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          aria-label={cat.title}
                          disabled={cat.locked}
                          onClick={() => toggleCategory(cat.key)}
                          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors mt-0.5 ${
                            cat.locked
                              ? 'bg-neutral-400 cursor-not-allowed opacity-70'
                              : enabled
                              ? 'bg-ui-selected-control cursor-pointer'
                              : 'bg-neutral-300 cursor-pointer'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                              enabled ? 'translate-x-4' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-5 py-4 sm:px-6 border-t border-neutral-200 bg-brand-powder-blue-soft flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <button
                  type="button"
                  onClick={handleRejectNonEssential}
                  className="flex-1 min-w-fit whitespace-nowrap rounded-lg bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.12em] uppercase py-2.5 px-3.5 transition-colors cursor-pointer"
                >
                  Reject Non-Essential
                </button>
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="flex-1 whitespace-nowrap rounded-lg bg-white hover:bg-neutral-100 text-neutral-900 border border-black text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.12em] uppercase py-2.5 px-3.5 transition-colors cursor-pointer"
                >
                  Save Preferences
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="flex-1 whitespace-nowrap rounded-lg bg-ui-cta hover:bg-ui-cta-hover text-ui-cta-text text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.14em] uppercase py-2.5 px-3.5 transition-colors cursor-pointer"
                >
                  Accept All
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CookieConsentBanner;
