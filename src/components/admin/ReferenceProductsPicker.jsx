import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, Plus, Check, X, Trash2, Loader2, Link2, Package } from 'lucide-react';
import { apiClient } from '../../lib/apiClient';
import { getSupabaseMediaUrl } from '../../lib/supabase';

// Canonical ID normalization matching backend resolveDbProductId so aliases like 101/105 or 103/106
// cannot self-reference or be linked twice under different IDs.
const getCanonicalProductKey = (idOrProduct) => {
  const raw = typeof idOrProduct === 'object' && idOrProduct !== null
    ? (idOrProduct.id ?? idOrProduct.product_id ?? '')
    : (idOrProduct ?? '');
  const s = String(raw).trim().toLowerCase();
  if (!s) return '';
  if (s === '101' || s === 'bs-101' || s === 'prod-101' || s === '105') return '105';
  if (s === '103' || s === 'bs-103' || s === 'prod-102' || s === '106') return '106';
  return s.replace(/^(bs-|prod-)/i, '');
};

const toProductSummary = (p) => {
  if (!p) return null;
  const id = String(p.id ?? p.product_id ?? '').trim();
  if (!id) return null;
  const gallery = Array.isArray(p.images) && p.images.length > 0
    ? p.images
    : (Array.isArray(p.gallery) ? p.gallery : []);
  const rawImg = p.image || p.image_url || gallery[0] || '';
  const sku = String(p.styleCode ?? p.style_code ?? '').trim();
  const qty = Number(
    p.stockQuantity !== undefined && p.stockQuantity !== null
      ? p.stockQuantity
      : (p.stock_quantity ?? p.stock ?? p.quantity ?? 0)
  );
  const isOutOfStock = Boolean(
    qty <= 0 ||
    p.inStock === false ||
    p.instock === false ||
    p.isOutOfStock === true
  );
  return {
    id,
    name: p.name || p.title || `Product #${id}`,
    styleCode: sku,
    image: rawImg ? getSupabaseMediaUrl(rawImg) : '',
    price: Number(p.price) || 0,
    originalPrice: Number(p.originalPrice || p.sale_price) || 0,
    isActive: p.active !== false && p.is_active !== false,
    isOutOfStock
  };
};

export const ReferenceProductsPicker = ({
  selectedProducts = [],
  onChange,
  currentProductId = null,
  disabled = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const containerRef = useRef(null);

  const selfKey = useMemo(() => getCanonicalProductKey(currentProductId), [currentProductId]);

  const selectedList = useMemo(
    () => (Array.isArray(selectedProducts) ? selectedProducts.map(toProductSummary).filter(Boolean) : []),
    [selectedProducts]
  );

  const selectedKeys = useMemo(
    () => new Set(selectedList.map((p) => getCanonicalProductKey(p))),
    [selectedList]
  );

  // Close search dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Fetch matching existing products by name or SKU (debounced)
  useEffect(() => {
    if (!isDropdownOpen) return;
    let active = true;

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('limit', '25');
        const q = searchTerm.trim();
        if (q) params.set('search', q);

        const res = await apiClient(`/api/products?${params.toString()}`);
        if (!active) return;

        const rawList = Array.isArray(res?.data?.data)
          ? res.data.data
          : (Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []));

        const normalized = rawList
          .map(toProductSummary)
          .filter((item) => {
            if (!item) return false;
            const key = getCanonicalProductKey(item);
            if (selfKey && key === selfKey) return false;
            if (q) {
              const ql = q.toLowerCase();
              const matchName = item.name.toLowerCase().includes(ql);
              const matchSku = item.styleCode.toLowerCase().includes(ql);
              const matchId = item.id.toLowerCase().includes(ql.replace(/^#/, ''));
              return matchName || matchSku || matchId;
            }
            return true;
          });

        setResults(normalized);
      } catch (err) {
        console.error('[ReferenceProductsPicker] Failed to search products:', err);
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm, isDropdownOpen, selfKey]);

  const handleSelectProduct = (item) => {
    if (disabled || !item) return;
    const itemKey = getCanonicalProductKey(item);
    if (!itemKey || (selfKey && itemKey === selfKey) || selectedKeys.has(itemKey)) {
      return;
    }
    onChange([...selectedList, item]);
  };

  const handleRemoveProduct = (targetId) => {
    if (disabled) return;
    const removeKey = getCanonicalProductKey(targetId);
    onChange(selectedList.filter((item) => getCanonicalProductKey(item) !== removeKey));
  };

  const handleClearAll = () => {
    if (disabled) return;
    onChange([]);
  };

  return (
    <div ref={containerRef} className="space-y-3 pt-3 pb-1 border-t border-b border-neutral-200/70 my-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Link2 className="w-3.5 h-3.5 text-neutral-700" />
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
              REFERENCE PRODUCTS
            </label>
            <span className="text-[10px] font-semibold px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded">
              Optional
            </span>
          </div>
          <p className="text-[11px] text-neutral-500 mt-0.5">
            Link complementary pieces shown in &ldquo;COMPLETE THE LOOK&rdquo; on the product page.
          </p>
        </div>

        {selectedList.length > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-[11px] font-semibold px-2 py-0.5 bg-neutral-900 text-white rounded">
              {selectedList.length} Selected
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={handleClearAll}
              className="text-[11px] font-semibold text-neutral-400 hover:text-rose-600 px-1 py-0.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Search Input & Results Dropdown */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            disabled={disabled}
            value={searchTerm}
            onFocus={() => setIsDropdownOpen(true)}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (!isDropdownOpen) setIsDropdownOpen(true);
            }}
            placeholder="Search existing products by product name or SKU..."
            className="w-full pl-9 pr-9 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-sans text-brand-dark focus:outline-none focus:bg-white focus:ring-1 focus:ring-brand-dark transition-all disabled:opacity-60"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 p-1 text-neutral-400 hover:text-neutral-700 cursor-pointer"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {isDropdownOpen && (
          <div className="mt-1.5 bg-white border border-neutral-200 rounded-xl shadow-lg max-h-60 overflow-y-auto divide-y divide-neutral-100 z-20">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-5 text-xs text-neutral-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Searching products...</span>
              </div>
            ) : results.length === 0 ? (
              <div className="py-5 px-4 text-center text-xs text-neutral-500">
                {searchTerm.trim()
                  ? `No matching products found for "${searchTerm.trim()}".`
                  : 'No other products available to link.'}
              </div>
            ) : (
              results.map((item) => {
                const isAlreadySelected = selectedKeys.has(getCanonicalProductKey(item));
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={disabled || isAlreadySelected}
                    onClick={() => handleSelectProduct(item)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors ${
                      isAlreadySelected
                        ? 'bg-neutral-50/80 opacity-65 cursor-default'
                        : 'hover:bg-neutral-50 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-12 rounded-lg bg-neutral-100 border border-neutral-200/80 overflow-hidden shrink-0 flex items-center justify-center">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <Package className="w-4 h-4 text-neutral-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-semibold text-brand-dark truncate">
                            {item.name}
                          </p>
                          {!item.isActive && (
                            <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded shrink-0">
                              Inactive
                            </span>
                          )}
                          {item.isOutOfStock && (
                            <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 bg-rose-100 text-rose-700 rounded shrink-0">
                              Out of Stock
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-neutral-500 font-mono mt-0.5 truncate">
                          {item.styleCode ? `SKU: ${item.styleCode}` : 'SKU: —'} • ID: #{item.id}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 ${
                        isAlreadySelected
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-neutral-900 text-white'
                      }`}
                    >
                      {isAlreadySelected ? (
                        <>
                          <Check className="w-3 h-3" />
                          Selected
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3" />
                          Select
                        </>
                      )}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Selected Reference Products List */}
      {selectedList.length === 0 ? (
        <div className="p-3.5 bg-neutral-50 border border-dashed border-neutral-200 rounded-xl text-center">
          <p className="text-xs text-neutral-500">
            No reference products linked. Search above to link matching pieces.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {selectedList.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2.5 p-2.5 bg-neutral-50/90 border border-neutral-200/80 rounded-xl"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-12 rounded-lg bg-white border border-neutral-200 overflow-hidden shrink-0 flex items-center justify-center">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <Package className="w-4 h-4 text-neutral-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-semibold text-brand-dark truncate">
                      {item.name}
                    </p>
                    {!item.isActive && (
                      <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded shrink-0">
                        Inactive
                      </span>
                    )}
                    {item.isOutOfStock && (
                      <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 bg-rose-100 text-rose-700 rounded shrink-0">
                        Out of Stock
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-neutral-500 font-mono truncate mt-0.5">
                    {item.styleCode ? `SKU: ${item.styleCode}` : 'SKU: —'} • ID: #{item.id}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() => handleRemoveProduct(item.id)}
                className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                title="Remove reference product"
                aria-label={`Remove ${item.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReferenceProductsPicker;
