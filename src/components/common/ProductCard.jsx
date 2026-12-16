import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Eye, ShoppingBag, Bell, X, Check, CheckCircle2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { StockNotificationModal } from '../product/StockNotificationModal';
import { getSwatchCss } from '../../utils/colorValidator';
import { getProductUrl, getProductImageAlt } from '../../utils/productUrl';
import { getOptimizedImageUrl, getSupabaseMediaUrl } from '../../lib/supabase';

export const ProductCard = ({ product, onQuickView, hideColorDots = true, hideOriginalPrice = false, pieceOptionParam = '' }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [hasSubscribedStock, setHasSubscribedStock] = useState(false);
  const [isSelectingSize, setIsSelectingSize] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const cardRef = useRef(null);

  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist, setPdpProduct, pdpProduct, quickViewProduct, setQuickViewProduct, user } = useCart();
  const isWishlisted = Boolean(isInWishlist && product?.id && isInWishlist(product.id));
  const isModalOpen = Boolean(pdpProduct || quickViewProduct);
  const activeHover = isHovered && !isModalOpen && !isStockModalOpen;

  const pv = product?.pieceVariants || product?.piece_variants;
  const activePieceKey =
    (pieceOptionParam === 'top' || pieceOptionParam === 'bottom') &&
    pv?.enabled &&
    pv?.options?.[pieceOptionParam]?.enabled
      ? pieceOptionParam
      : null;
  const activePieceObj = activePieceKey ? pv.options[activePieceKey] : null;
  const displayPrice =
    activePieceObj && activePieceObj.price !== '' && activePieceObj.price !== null && activePieceObj.price !== undefined
      ? Number(activePieceObj.price)
      : product?.price;
  const displayOriginalPrice =
    activePieceObj && activePieceObj.originalPrice !== '' && activePieceObj.originalPrice !== null && activePieceObj.originalPrice !== undefined
      ? Number(activePieceObj.originalPrice)
      : product?.originalPrice;

  const effectiveSizeStock =
    activePieceObj?.sizeStock && typeof activePieceObj.sizeStock === 'object'
      ? activePieceObj.sizeStock
      : (product?.sizeStock || product?.size_stock || {});

  const qty = activePieceObj
    ? Object.values(effectiveSizeStock).reduce((sum, v) => sum + Math.max(0, parseInt(v, 10) || 0), 0)
    : Number(
        product?.stockQuantity !== undefined && product?.stockQuantity !== null
          ? product.stockQuantity
          : (product?.stock_quantity ?? product?.stock ?? product?.quantity ?? 0)
      );

  const isOutOfStock = Boolean(
    qty <= 0 ||
    (qty <= 0 && (product?.inStock === false || product?.instock === false)) ||
    product?.isOutOfStock === true ||
    product?.status === 'Out of Stock' ||
    product?.status === 'out_of_stock'
  );

  const availableSizes =
    activePieceObj?.sizes && Array.isArray(activePieceObj.sizes) && activePieceObj.sizes.length > 0
      ? activePieceObj.sizes
      : (Array.isArray(product?.sizes) && product.sizes.length > 0
          ? product.sizes
          : ['XS', 'S', 'M', 'L', 'XL']);

  const getFirstInStockSize = () => {
    const sizeStock = effectiveSizeStock;
    if (sizeStock && typeof sizeStock === 'object' && Object.keys(sizeStock).length > 0) {
      const matchInStock = availableSizes.find(sz => {
        const matchK = Object.keys(sizeStock).find(k => k.trim().toUpperCase() === sz.trim().toUpperCase());
        return matchK !== undefined ? (parseInt(sizeStock[matchK], 10) || 0) > 0 : false;
      });
      if (matchInStock) return matchInStock;
    }
    return availableSizes.includes('M') ? 'M' : availableSizes[0] || 'M';
  };

  const [selectedSize, setSelectedSize] = useState(() => getFirstInStockSize());

  useEffect(() => {
    setSelectedSize(getFirstInStockSize());
  }, [product?.id, product?.size_stock, product?.sizeStock]);

  useEffect(() => {
    if (product?.id) {
      try {
        const generalKey = `urvaah_stock_notified_${product.id}_all`;
        const sizeKey = `urvaah_stock_notified_${product.id}_M`;
        const isStored =
          localStorage.getItem(generalKey) === 'true' ||
          localStorage.getItem(sizeKey) === 'true';
        setHasSubscribedStock(isStored);
      } catch (e) {
        setHasSubscribedStock(false);
      }
    }
  }, [product?.id]);

  const handleStockSubscribed = ({ productId } = {}) => {
    const targetId = productId || product?.id;
    try {
      localStorage.setItem(`urvaah_stock_notified_${targetId}_all`, 'true');
    } catch (e) {}
    setHasSubscribedStock(true);
  };

  // Limit automatic carousel to at most 2 images per product
  const activeCarouselImages = Array.isArray(product?.carouselImages) && product.carouselImages.length > 1
    ? product.carouselImages.slice(0, 2)
    : null;

  useEffect(() => {
    if (!activeCarouselImages || activeCarouselImages.length <= 1) return;
    const interval = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % activeCarouselImages.length);
    }, 2500); // crossfade every 2.5s matching banner sections
    return () => clearInterval(interval);
  }, [activeCarouselImages]);

  // Close size selection when clicking anywhere outside this card
  useEffect(() => {
    if (!isSelectingSize) return;

    const handleDocumentClick = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) {
        setIsSelectingSize(false);
      }
    };

    document.addEventListener('mousedown', handleDocumentClick);
    document.addEventListener('touchstart', handleDocumentClick);
    return () => {
      document.removeEventListener('mousedown', handleDocumentClick);
      document.removeEventListener('touchstart', handleDocumentClick);
    };
  }, [isSelectingSize]);

  const handleAddSelectedSize = (overrideSize = null) => {
    const sizeToUse = overrideSize || selectedSize || getFirstInStockSize();

    // Check if this size is actually in stock
    const sizeStock = effectiveSizeStock;
    let isSizeOut = false;
    if (sizeStock && typeof sizeStock === 'object' && Object.keys(sizeStock).length > 0) {
      const matchK = Object.keys(sizeStock).find(k => k.trim().toUpperCase() === String(sizeToUse).trim().toUpperCase());
      if (matchK !== undefined) {
        isSizeOut = (parseInt(sizeStock[matchK], 10) || 0) <= 0;
      }
    }
    if (isSizeOut || isOutOfStock) {
      setIsSelectingSize(false);
      setIsStockModalOpen(true);
      return;
    }

    const cartProductPayload = activePieceKey
      ? {
          ...product,
          price: displayPrice,
          originalPrice: displayOriginalPrice,
          sizeStock: effectiveSizeStock,
          sizes: availableSizes,
          stockQuantity: qty,
          pieceOption: activePieceKey,
          pieceLabel: activePieceKey === 'top' ? 'Top' : 'Bottom'
        }
      : product;

    setIsAdding(true);
    addToCart(cartProductPayload, sizeToUse, activePieceKey ? { pieceOption: activePieceKey } : {});

    setTimeout(() => {
      setIsAdding(false);
      setIsSelectingSize(false);
    }, 450);
  };

  const handleCardClick = (e) => {
    if (isStockModalOpen) return;
    if (product) {
      // Find parent section id if on homepage
      const sectionEl = e?.currentTarget?.closest('section[id], [data-section-id]');
      const sectionId = sectionEl?.getAttribute('data-section-id') || sectionEl?.id || 'best-sellers';
      try {
        sessionStorage.setItem('urvaah_home_last_section', sectionId);
        sessionStorage.setItem('urvaah_home_scroll_y', String(window.scrollY || 0));
        sessionStorage.setItem('urvaah_home_should_restore', 'true');
      } catch (err) {}
      navigate(getProductUrl(product, pieceOptionParam ? `?option=${encodeURIComponent(pieceOptionParam)}` : ''), {
        state: { fromSection: sectionId, fromScrollY: window.scrollY || 0 }
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };


  const formatPrice = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div
      ref={cardRef}
      onClick={handleCardClick}
      className={`group relative flex flex-col cursor-pointer transition-all duration-300 editorial-card ${
        isModalOpen ? 'pointer-events-none' : ''
      }`}
      onMouseEnter={() => !isModalOpen && setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsSelectingSize(false);
      }}
    >
      {/* Image Container */}
      <div className="relative w-full aspect-[3/4] bg-neutral-100 overflow-hidden mb-3">
        {/* Primary & Hover / Auto Carousel Images (capped at 2 images) */}
        {activeCarouselImages && activeCarouselImages.length > 1 ? (
          activeCarouselImages.map((src, i) => (
            <img
              key={src}
              src={getOptimizedImageUrl(src, 600, 75)}
              alt={i === 0 ? getProductImageAlt(product) : `${getProductImageAlt(product)} — view ${i + 1}`}
              width={600}
              height={800}
              className={`absolute inset-0 w-full h-full object-cover object-top filter brightness-[0.98] contrast-[1.02] transition-opacity duration-1000 ease-in-out ${
                i === carouselIndex ? 'opacity-100' : 'opacity-0'
              } transform ${!isModalOpen ? 'group-hover:scale-105' : ''} transition-transform duration-700 ease-out`}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                const fallback = getSupabaseMediaUrl(src);
                if (e.currentTarget.src !== fallback) {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallback;
                }
              }}
            />
          ))
        ) : (
          <div className="relative w-full h-full">
            <img
              src={getOptimizedImageUrl(product.image, 600, 75)}
              alt={getProductImageAlt(product)}
              width={600}
              height={800}
              className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-500 ease-out transform ${
                !isModalOpen ? 'group-hover:scale-105' : ''
              } ${product.hoverImage && activeHover ? 'opacity-0' : 'opacity-100'}`}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                const fallback = getSupabaseMediaUrl(product.image);
                if (e.currentTarget.src !== fallback) {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallback;
                }
              }}
            />
            {product.hoverImage && (
              <img
                src={getOptimizedImageUrl(product.hoverImage, 600, 75)}
                alt={`${getProductImageAlt(product)} alternate view`}
                width={600}
                height={800}
                className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-500 ease-out transform ${
                  !isModalOpen ? 'group-hover:scale-105' : ''
                } ${activeHover ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  const fallback = getSupabaseMediaUrl(product.hoverImage);
                  if (e.currentTarget.src !== fallback) {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallback;
                  }
                }}
              />
            )}
          </div>
        )}

        {/* Wishlist Icon Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label="Wishlist toggle"
          title="Save to Wishlist"
          className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10 w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center text-brand-dark transition-all duration-300 hover:bg-white hover:scale-110 shadow-sm min-w-[36px] min-h-[36px]"
        >
          <Heart
            className={`w-4 h-4 transition-colors duration-300 ${
              isWishlisted ? 'fill-red-700 text-red-700' : 'text-neutral-700'
            }`}
          />
        </button>

        {/* Quick Action Overlay Bar at bottom of card */}
        {isOutOfStock ? (
          <div className={`absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent p-2 sm:p-3 transition-transform duration-300 ease-in-out flex items-center gap-1.5 sm:gap-2 z-10 ${
            !isModalOpen ? 'md:translate-y-full md:group-hover:translate-y-0 translate-y-0' : 'translate-y-full pointer-events-none'
          }`}>
            {hasSubscribedStock ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsStockModalOpen(true);
                }}
                className="flex-1 bg-neutral-900 text-white hover:bg-black text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase py-2 px-2 sm:px-3 transition-colors flex items-center justify-center gap-1.5 shadow-md min-h-[36px] cursor-pointer"
                title="Restock alert registered. Click to update"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>NOTIFY ME (SET ✓)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsStockModalOpen(true);
                }}
                className="flex-1 bg-neutral-900 text-white hover:bg-black text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase py-2 px-2 sm:px-3 transition-colors flex items-center justify-center gap-1.5 shadow-md min-h-[36px] cursor-pointer group/notify"
                title="Notify me when available"
              >
                <Bell className="w-3.5 h-3.5 text-amber-300 group-hover/notify:scale-110 transition-transform shrink-0" />
                <span>NOTIFY ME</span>
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCardClick();
              }}
              title="View Product Details"
              aria-label="View Product Details"
              className="bg-black/85 hover:bg-black text-white p-2 min-w-[36px] min-h-[36px] transition-colors flex items-center justify-center shadow-md cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : !isSelectingSize ? (
          <div className={`absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent p-2 sm:p-3 transition-transform duration-300 ease-in-out flex items-center gap-1.5 sm:gap-2 z-10 ${
            !isModalOpen ? 'md:translate-y-full md:group-hover:translate-y-0 translate-y-0' : 'translate-y-full pointer-events-none'
          }`}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsSelectingSize(true);
                const bestSize = getFirstInStockSize();
                if (!selectedSize || !availableSizes.includes(selectedSize)) {
                  setSelectedSize(bestSize);
                }
              }}
              className="flex-1 bg-white text-brand-dark text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase py-2 px-2 sm:px-3 hover:bg-neutral-100 transition-colors flex items-center justify-center gap-1 shadow-md min-h-[36px] cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              + Quick Add
            </button>
            
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCardClick();
              }}
              title="View Product Details"
              aria-label="View Product Details"
              className="bg-black/85 hover:bg-black text-white p-2 min-w-[36px] min-h-[36px] transition-colors flex items-center justify-center shadow-md cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          /* Size Selection Overlay (revealed upon clicking + Quick Add) */
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md p-2.5 sm:p-3 shadow-xl border-t border-neutral-200/90 z-20 transition-all duration-300 ease-out flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-brand-dark uppercase font-serif">
                Select Size
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsSelectingSize(false);
                }}
                className="text-neutral-400 hover:text-black p-1 transition-colors cursor-pointer rounded-full hover:bg-neutral-100"
                aria-label="Close size selector"
                title="Cancel"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Size options buttons */}
            <div className="flex flex-wrap items-center gap-1.5 justify-center">
              {availableSizes.map((sz) => {
                const sizeStock = effectiveSizeStock;
                const matchK = Object.keys(sizeStock).find(k => k.trim().toUpperCase() === String(sz).trim().toUpperCase());
                const isSizeOut = matchK !== undefined && (parseInt(sizeStock[matchK], 10) || 0) <= 0;
                const isSelected = selectedSize === sz;

                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSize(sz);
                    }}
                    className={`relative flex-1 min-w-[32px] max-w-[58px] h-8 sm:h-9 border text-[10px] sm:text-[11px] font-semibold tracking-wider transition-all duration-200 flex items-center justify-center cursor-pointer shadow-2xs overflow-hidden ${
                      isSelected
                        ? isSizeOut
                          ? 'bg-neutral-800 text-neutral-300 border-neutral-900'
                          : 'bg-black text-white border-black'
                        : isSizeOut
                          ? 'bg-neutral-100 text-neutral-400 border-neutral-200 hover:border-neutral-400'
                          : 'bg-white text-brand-dark border-neutral-300 hover:border-black hover:bg-neutral-50'
                    }`}
                    title={isSizeOut ? `Size ${sz} (Out of Stock)` : `Select size ${sz}`}
                  >
                    <span className={isSizeOut ? 'line-through opacity-70' : ''}>{sz}</span>
                    {isSizeOut && (
                      <span className="absolute top-0 right-0 w-1.5 h-1.5 bg-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Add to Bag Action Button / Out of Stock for selected size */}
            {(() => {
              const sizeStock = effectiveSizeStock;
              const matchK = Object.keys(sizeStock).find(k => k.trim().toUpperCase() === String(selectedSize).trim().toUpperCase());
              const isSelectedSizeOut = matchK !== undefined && (parseInt(sizeStock[matchK], 10) || 0) <= 0;

              return (
                <div className="w-full">
                  {isSelectedSizeOut ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsSelectingSize(false);
                        setIsStockModalOpen(true);
                      }}
                      className="w-full bg-neutral-900 hover:bg-black text-white text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase py-2 px-3 transition-colors flex items-center justify-center gap-1.5 shadow-md min-h-[34px] sm:min-h-[36px] cursor-pointer"
                    >
                      <Bell className="w-3.5 h-3.5 text-amber-300" />
                      <span>Notify Me ({selectedSize})</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddSelectedSize();
                      }}
                      disabled={isAdding}
                      className="w-full bg-brand-dark hover:bg-black text-white text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase py-2 px-3 transition-colors flex items-center justify-center gap-1.5 shadow-md min-h-[34px] sm:min-h-[36px] cursor-pointer disabled:opacity-75"
                    >
                      {isAdding ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Added to Bag</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-col flex-1 px-1">
        <div className="flex justify-between items-start mb-1 gap-2">
          <h3 className="text-xs font-medium tracking-[0.12em] text-brand-dark uppercase line-clamp-1 group-hover:text-neutral-600 transition-colors font-serif">
            {product.name}
          </h3>
        </div>

        {(() => {
          const priceNum = typeof displayPrice === 'number'
            ? displayPrice
            : parseFloat(String(displayPrice || '').replace(/[^0-9.]/g, ''));
          const origPriceNum = typeof displayOriginalPrice === 'number'
            ? displayOriginalPrice
            : parseFloat(String(displayOriginalPrice || '').replace(/[^0-9.]/g, ''));
          const showOriginal = !hideOriginalPrice &&
            !isNaN(origPriceNum) &&
            !isNaN(priceNum) &&
            origPriceNum > priceNum;

          return (
            <div className="flex items-center gap-2 text-xs tracking-wide">
              <span className="font-medium text-brand-dark font-sans tabular-nums">
                {formatPrice(displayPrice)}
              </span>
              {showOriginal && (
                <span className="text-neutral-400 line-through text-[11px] font-sans tabular-nums">
                  {formatPrice(displayOriginalPrice)}
                </span>
              )}
            </div>
          );
        })()}

        {/* Color swatches preview */}
        {!hideColorDots && product.colors && product.colors.length > 0 && (
          <div className="flex items-center gap-1 mt-2">
            {product.colors.map((color, idx) => (
              <span
                key={idx}
                className="w-2.5 h-2.5 rounded-full border border-black/20"
                style={{ background: getSwatchCss(color) }}
                title={color}
              />
            ))}
          </div>
        )}
      </div>

      {/* Stock Notification / Out of Stock Popup */}
      <StockNotificationModal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        product={product}
        selectedSize="all"
        selectedColor="Default"
        user={user}
        onSubscribed={handleStockSubscribed}
      />
    </div>
  );
};
