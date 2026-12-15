import React from 'react';
import { Layers } from 'lucide-react';

export const PIECE_OPTION_DEFS = [
  { key: 'set', label: 'Set (Complete)' },
  { key: 'top', label: 'Top' },
  { key: 'bottom', label: 'Bottom' }
];

export const buildDefaultPieceVariants = (basePrice = '', baseOrigPrice = '', baseSizes = ['XS', 'S', 'M', 'L'], baseSizeStock = {}) => {
  const cleanSizes = Array.isArray(baseSizes) && baseSizes.length > 0 ? baseSizes : ['XS', 'S', 'M', 'L'];
  const makeStock = (srcStock = {}) => {
    const out = {};
    cleanSizes.forEach((sz) => {
      const k = Object.keys(srcStock || {}).find((key) => key.trim().toUpperCase() === sz.trim().toUpperCase());
      out[sz] = k !== undefined ? Math.max(0, parseInt(srcStock[k], 10) || 0) : 0;
    });
    return out;
  };

  return {
    enabled: false,
    options: {
      top: { enabled: true, price: basePrice || '', originalPrice: baseOrigPrice || '', sizes: cleanSizes, sizeStock: makeStock() },
      bottom: { enabled: true, price: basePrice || '', originalPrice: baseOrigPrice || '', sizes: cleanSizes, sizeStock: makeStock() },
      set: { enabled: true, price: basePrice || '', originalPrice: baseOrigPrice || '', sizes: cleanSizes, sizeStock: makeStock(baseSizeStock) }
    }
  };
};

export const normalizePieceVariantsForForm = (raw, basePrice = '', baseOrigPrice = '', baseSizes = ['XS', 'S', 'M', 'L'], baseSizeStock = {}) => {
  const def = buildDefaultPieceVariants(basePrice, baseOrigPrice, baseSizes, baseSizeStock);
  let parsed = raw;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return def;
    }
  }
  if (!parsed || typeof parsed !== 'object') return def;

  const opts = {};
  PIECE_OPTION_DEFS.forEach(({ key }) => {
    const src = parsed.options?.[key] || {};
    const optSizes = Array.isArray(src.sizes) && src.sizes.length > 0 ? src.sizes : def.options[key].sizes;
    const stockMap = {};
    optSizes.forEach((sz) => {
      const mKey = Object.keys(src.sizeStock || {}).find((k) => k.trim().toUpperCase() === sz.trim().toUpperCase());
      stockMap[sz] = mKey !== undefined ? Math.max(0, parseInt(src.sizeStock[mKey], 10) || 0) : 0;
    });

    opts[key] = {
      enabled: src.enabled !== undefined ? Boolean(src.enabled) : true,
      price: src.price !== undefined && src.price !== null && src.price !== '' ? String(src.price) : String(basePrice || ''),
      originalPrice: src.originalPrice !== undefined && src.originalPrice !== null ? String(src.originalPrice) : String(baseOrigPrice || ''),
      sizes: optSizes,
      sizeStock: stockMap
    };
  });

  return {
    enabled: Boolean(parsed.enabled),
    options: opts
  };
};

export const PieceVariantsEditor = ({ value, onChange, productSizes = ['XS', 'S', 'M', 'L'] }) => {
  const pv = value || buildDefaultPieceVariants();
  const activeSizes = Array.isArray(productSizes) && productSizes.length > 0 ? productSizes : ['XS', 'S', 'M', 'L'];

  const handleToggleMaster = (checked) => {
    onChange({
      ...pv,
      enabled: checked
    });
  };

  const updateOption = (key, patch) => {
    onChange({
      ...pv,
      options: {
        ...pv.options,
        [key]: {
          ...pv.options[key],
          ...patch
        }
      }
    });
  };

  const updateOptionStock = (key, size, qtyRaw) => {
    const qty = Math.max(0, parseInt(qtyRaw, 10) || 0);
    const curOpt = pv.options[key] || {};
    updateOption(key, {
      sizes: activeSizes,
      sizeStock: {
        ...(curOpt.sizeStock || {}),
        [size]: qty
      }
    });
  };

  return (
    <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xl space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Layers className="w-4 h-4 text-neutral-700 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
              Top / Bottom / Set Options (Optional)
            </h4>
            <p className="text-[11px] text-neutral-500">
              Enable separate pricing and size-wise inventory for Top, Bottom, and Complete Set.
            </p>
          </div>
        </div>
        <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={Boolean(pv.enabled)}
            onChange={(e) => handleToggleMaster(e.target.checked)}
            className="w-4 h-4 rounded border-neutral-300 text-brand-dark focus:ring-brand-dark cursor-pointer"
          />
          <span className="text-xs font-semibold text-neutral-800">Enable</span>
        </label>
      </div>

      {!pv.enabled && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-200/80">
          {PIECE_OPTION_DEFS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => handleToggleMaster(true)}
              className="px-3 py-1.5 bg-white border border-neutral-300 rounded-lg text-[11px] font-bold uppercase tracking-wider text-neutral-700 hover:border-brand-dark hover:text-brand-dark transition-colors cursor-pointer"
            >
              + {label}
            </button>
          ))}
          <span className="text-[11px] text-neutral-500">
            Click Enable or any option to configure Top / Bottom / Set pricing &amp; stock.
          </span>
        </div>
      )}

      {pv.enabled && (
        <div className="space-y-3 pt-2 border-t border-neutral-200/80">
          {PIECE_OPTION_DEFS.map(({ key, label }) => {
            const opt = pv.options?.[key] || { enabled: true, price: '', originalPrice: '', sizeStock: {} };
            const totalOptStock = activeSizes.reduce((sum, sz) => sum + (parseInt(opt.sizeStock?.[sz], 10) || 0), 0);

            return (
              <div key={key} className="p-3 bg-white border border-neutral-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(opt.enabled)}
                      onChange={(e) => updateOption(key, { enabled: e.target.checked })}
                      className="w-4 h-4 rounded border-neutral-300 text-brand-dark focus:ring-brand-dark cursor-pointer"
                    />
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-900">{label}</span>
                  </label>
                  <span className="text-[11px] font-mono text-neutral-500">
                    Total: {totalOptStock} units
                  </span>
                </div>

                {opt.enabled && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 uppercase mb-1">
                          {label} Price (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={opt.price}
                          onChange={(e) => updateOption(key, { price: e.target.value })}
                          placeholder="e.g. 2990"
                          className="w-full px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-600 uppercase mb-1">
                          Original Price (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={opt.originalPrice}
                          onChange={(e) => updateOption(key, { originalPrice: e.target.value })}
                          placeholder="Optional MRP"
                          className="w-full px-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-[11px] font-semibold text-neutral-600 uppercase mb-1.5">
                        Size-Wise Inventory ({label})
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {activeSizes.map((sz) => (
                          <div key={sz} className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-neutral-50 border border-neutral-200 rounded-lg">
                            <span className="text-xs font-bold text-neutral-700">{sz}</span>
                            <input
                              type="number"
                              min="0"
                              value={opt.sizeStock?.[sz] ?? 0}
                              onChange={(e) => updateOptionStock(key, sz, e.target.value)}
                              className="w-16 px-2 py-1 bg-white border border-neutral-200 rounded text-xs text-right font-mono"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PieceVariantsEditor;
