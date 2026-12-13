import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSupabaseMediaUrl } from '../../lib/supabase';
import { getProductUrl, getProductImageAlt, resolveProductCanonical } from '../../utils/productUrl';

const getCanonicalKey = (p) => {
  if (!p) return '';
  const canonicalId = resolveProductCanonical(p)?.id;
  return String(canonicalId || p.id || p.product_id || '').toLowerCase();
};

const formatPrice = (val) => {
  const num = typeof val === 'number'
    ? val
    : parseFloat(String(val || '').replace(/[^0-9.]/g, ''));
  if (isNaN(num)) return '';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
};

const parsePriceNum = (val) => {
  if (typeof val === 'number') return val;
  const num = parseFloat(String(val || '').replace(/[^0-9.]/g, ''));
  return isNaN(num) ? 0 : num;
};

const isProductOutOfStock = (p) => {
  if (!p) return false;
  const qty = Number(
    p.stockQuantity !== undefined && p.stockQuantity !== null
      ? p.stockQuantity
      : (p.stock_quantity ?? p.stock ?? p.quantity ?? 0)
  );
  return Boolean(
    qty <= 0 ||
    p.inStock === false ||
    p.instock === false ||
    p.isOutOfStock === true ||
    p.status === 'Out of Stock' ||
    p.status === 'out_of_stock'
  );
};

export const CompleteTheLook = ({ currentProduct, currentImage }) => {
  const navigate = useNavigate();
  const [hoveredItem, setHoveredItem] = useState(null);

  const referenceItems = useMemo(() => {
    const rawList = Array.isArray(currentProduct?.referenceProducts)
      ? currentProduct.referenceProducts
      : (Array.isArray(currentProduct?.reference_products) ? currentProduct.reference_products : []);

    if (rawList.length === 0) return [];

    const currentKey = getCanonicalKey(currentProduct);
    const seen = new Set(currentKey ? [currentKey] : []);
    const normalized = [];

    for (const p of rawList) {
      if (!p) continue;
      // Display only valid, active products
      if (p.active === false || p.is_active === false) continue;

      const key = getCanonicalKey(p);
      if (!key || seen.has(key)) continue;
      seen.add(key);

      const galleryArr = Array.isArray(p.gallery) && p.gallery.length > 0
        ? p.gallery
        : (Array.isArray(p.images) ? p.images : []);
      const rawImg = p.image || galleryArr[0] || '';
      const resolvedImg = rawImg ? getSupabaseMediaUrl(rawImg) : '/assets/Images/Brown01.png';

      const priceNum = parsePriceNum(p.price);
      const origNum = parsePriceNum(p.originalPrice || p.originalprice || p.sale_price);

      normalized.push({
        ...p,
        id: String(p.id || p.product_id),
        name: p.name || p.title || 'House of Urvaah Piece',
        price: priceNum,
        originalPrice: origNum > priceNum ? origNum : undefined,
        image: resolvedImg,
        isOutOfStock: isProductOutOfStock(p)
      });
    }

    return normalized;
  }, [currentProduct]);

  if (!currentProduct || referenceItems.length === 0) {
    return null;
  }

  const currentThumbRaw = currentImage || currentProduct.image || currentProduct.gallery?.[0] || '';
  const currentThumb = currentThumbRaw ? getSupabaseMediaUrl(currentThumbRaw) : '/assets/Images/Brown01.png';
  const currentPriceNum = parsePriceNum(currentProduct.price);
  const currentOrigNum = parsePriceNum(currentProduct.originalPrice || currentProduct.originalprice);
  const currentHasDiscount = currentOrigNum > currentPriceNum && currentPriceNum > 0;
  const currentOutOfStock = isProductOutOfStock(currentProduct);

  const handleNavigate = (item) => {
    if (!item) return;
    navigate(getProductUrl(item), {
      state: { fromSection: 'complete-the-look', fromScrollY: window.scrollY || 0 }
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <section
      id="complete-the-look"
      data-section-id="complete-the-look"
      aria-label="Complete the Look"
      className="space-y-2.5 pt-0.5 pb-1 border-b border-neutral-200/80"
    >
      {/* Header Label */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wider uppercase text-brand-dark font-sans">
          COMPLETE THE LOOK
        </span>
        <span className="text-[11px] text-neutral-500 font-sans truncate max-w-[60%]">
          {hoveredItem
            ? `${hoveredItem.name}${hoveredItem.isOutOfStock ? ' (Out of Stock)' : ''}`
            : `${referenceItems.length + 1} Pieces`}
        </span>
      </div>

      {/* Horizontal Portrait Thumbnail Strip (Active current product + clickable reference products) */}
      <div className="flex items-start gap-2.5 sm:gap-3 overflow-x-auto pb-2 no-scrollbar">
        {/* Current Active Product Thumbnail */}
        <div
          className="w-[74px] sm:w-[82px] shrink-0 text-left select-none"
          aria-current="page"
          title={`${currentProduct.name}${currentOutOfStock ? ' (Out of Stock)' : ' (Currently Viewing)'}`}
        >
          <div className="relative w-full aspect-[3/4] bg-[#F5F5F0] border-[1.5px] border-black p-[2px] overflow-hidden shadow-2xs">
            <img
              src={currentThumb}
              alt={currentProduct.name || 'Current Product'}
              className={`w-full h-full object-cover object-top ${currentOutOfStock ? 'opacity-75 grayscale-[15%]' : ''}`}
            />
            {currentOutOfStock && (
              <span className="absolute inset-x-0 bottom-0 bg-neutral-900/85 text-white text-[8px] sm:text-[9px] font-semibold uppercase tracking-[0.06em] py-0.5 text-center font-sans">
                Out of Stock
              </span>
            )}
          </div>
          <p className="mt-1.5 text-[10px] font-semibold text-brand-dark truncate font-sans leading-tight">
            {currentProduct.name}
          </p>
          <div className="flex items-baseline gap-1 mt-0.5 font-sans tabular-nums flex-wrap">
            <span className="text-[10px] font-semibold text-brand-dark">
              {formatPrice(currentPriceNum)}
            </span>
            {currentHasDiscount && (
              <span className="text-[9px] text-neutral-400 line-through">
                {formatPrice(currentOrigNum)}
              </span>
            )}
          </div>
        </div>

        {/* Linked Reference Product Thumbnails */}
        {referenceItems.map((item) => {
          const hasDiscount = Boolean(item.originalPrice && item.originalPrice > item.price);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item)}
              onMouseEnter={() => setHoveredItem(item)}
              onMouseLeave={() => setHoveredItem(null)}
              title={`${item.name} — ${formatPrice(item.price)}${item.isOutOfStock ? ' (Out of Stock)' : ''}`}
              className="w-[74px] sm:w-[82px] shrink-0 text-left group cursor-pointer focus:outline-none"
            >
              <div className="relative w-full aspect-[3/4] bg-[#F5F5F0] border border-neutral-200 group-hover:border-black group-focus-visible:border-black p-[2px] overflow-hidden transition-colors">
                <img
                  src={item.image}
                  alt={getProductImageAlt(item)}
                  loading="lazy"
                  className={`w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105 ${
                    item.isOutOfStock ? 'opacity-75 grayscale-[15%]' : ''
                  }`}
                />
                {item.isOutOfStock && (
                  <span className="absolute inset-x-0 bottom-0 bg-neutral-900/85 text-white text-[8px] sm:text-[9px] font-semibold uppercase tracking-[0.06em] py-0.5 text-center font-sans">
                    Out of Stock
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-[10px] font-medium text-neutral-700 group-hover:text-black truncate font-sans leading-tight transition-colors">
                {item.name}
              </p>
              <div className="flex items-baseline gap-1 mt-0.5 font-sans tabular-nums flex-wrap">
                <span className="text-[10px] font-semibold text-brand-dark">
                  {formatPrice(item.price)}
                </span>
                {hasDiscount && (
                  <span className="text-[9px] text-neutral-400 line-through">
                    {formatPrice(item.originalPrice)}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default CompleteTheLook;
