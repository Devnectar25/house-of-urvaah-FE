import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Loader2, Heart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { Button } from './Button';
import { getSupabaseMediaUrl } from '../../lib/supabase';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';
import { checkItemStockStatus } from '../../utils/stockValidator';

export const CartDrawer = () => {
  const navigate = useNavigate();
  const [isProceeding, setIsProceeding] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const feedbackTimerRef = useRef(null);

  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    cartSubtotal,
    freeShippingProgress,
    user,
    openAuthModal,
    setPendingAction,
    toggleWishlist,
    isInWishlist,
    selectedCartItemKeys,
    setSelectedCartItemKeys,
    toggleCartItemSelection,
    selectAllCartItems,
    selectOnlyCartItem,
    getCartItemKey,
    cartAddedAt,
  } = useCart();

  // Lock background screen scroll while Cart Drawer is open
  useModalScrollLock(isCartOpen, () => setIsCartOpen(false));

  const handleMoveToWishlist = (product, selectedSize) => {
    if (!isInWishlist(product.id)) {
      toggleWishlist(product.id);
    }
    removeFromCart(product.id, selectedSize);

    const productName = product.name ? `"${product.name.slice(0, 22)}${product.name.length > 22 ? '...' : ''}"` : 'Item';
    setFeedbackMsg(`${productName} moved to wishlist`);

    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => {
      setFeedbackMsg('');
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const outOfStockItems = cart.filter(item => checkItemStockStatus(item).isOutOfStock);
  const hasOutOfStockItems = outOfStockItems.length > 0;

  const allCartKeys = cart.map((item) => getCartItemKey(item));
  const validSelectedKeys = (selectedCartItemKeys || []).filter((k) => allCartKeys.includes(k));
  const selectedItems = cart.filter((item) => validSelectedKeys.includes(getCartItemKey(item)));
  const selectedSubtotal = selectedItems.reduce(
    (sum, item) => sum + Number(item.product?.price || 0) * (item.quantity || 1),
    0
  );
  const allSelected = cart.length > 0 && selectedItems.length === cart.length;
  const hasNoSelection = cart.length > 0 && selectedItems.length === 0;
  const selectedOutOfStockItems = selectedItems.filter((item) => checkItemStockStatus(item).isOutOfStock);
  const hasSelectedOutOfStock = selectedOutOfStockItems.length > 0;

  // Bag display order (display only): selected lines first, newest-first within each group.
  // Newest = last added to the bag; a line with no record keeps its bag position (later = newer).
  const displayCart = cart
    .map((item, index) => ({ item, index, key: getCartItemKey(item) }))
    .sort((a, b) => {
      const aSelected = validSelectedKeys.includes(a.key);
      const bSelected = validSelectedKeys.includes(b.key);
      if (aSelected !== bSelected) return aSelected ? -1 : 1;
      return ((cartAddedAt?.[b.key] || 0) - (cartAddedAt?.[a.key] || 0)) || b.index - a.index;
    });

  const handleRemoveOutOfStockItems = () => {
    outOfStockItems.forEach(item => {
      removeFromCart(item.product.id, item.selectedSize);
    });
    setFeedbackMsg('Out-of-stock items removed from shopping bag');
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => {
      setFeedbackMsg('');
    }, 3000);
  };

  const handleProceedToCheckout = (skipSelectionCheck = false) => {
    if (isProceeding) return;
    if (!skipSelectionCheck && selectedItems.length === 0) {
      setFeedbackMsg('Please select at least one item to proceed to checkout.');
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => {
        setFeedbackMsg('');
      }, 4000);
      return;
    }
    if (!skipSelectionCheck && hasSelectedOutOfStock) {
      setFeedbackMsg('Your selected items contain out-of-stock products. Please deselect or remove them.');
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => {
        setFeedbackMsg('');
      }, 4000);
      return;
    }
    setIsProceeding(true);

    setTimeout(() => {
      setIsCartOpen(false);
      setIsProceeding(false);
      const hasToken = localStorage.getItem('urvaah_token') || localStorage.getItem('sb-access-token');
      if (user || hasToken) {
        navigate('/checkout');
      } else {
        if (setPendingAction) {
          setPendingAction(() => () => navigate('/checkout'));
        }
        openAuthModal('login');
      }
    }, 700);
  };

  const formatPrice = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const activeSubtotal = selectedItems.length > 0 ? selectedSubtotal : 0;
  const freeShippingNeeded = Math.max(0, 2999 - activeSubtotal);
  const activeFreeShippingProgress = Math.min(100, Math.round((activeSubtotal / 2999) * 100));

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-serif selection:bg-brand-dark selection:text-white select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setIsCartOpen(false)}
            onWheel={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onTouchMove={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40"
          />

          {/* Right Slide-in Side Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            onWheel={(e) => e.stopPropagation()}
            style={{ overscrollBehavior: 'contain' }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md h-full bg-white border-l border-neutral-200 shadow-2xl overflow-hidden flex flex-col text-brand-dark overscroll-contain"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-neutral-100 flex items-center justify-between bg-ui-bag-header-bg">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-neutral-800 stroke-[1.75]" />
                <h2 className="text-sm sm:text-base font-semibold tracking-widest uppercase text-neutral-900">
                  SHOPPING BAG ({cart.length})
                </h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 text-neutral-500 hover:text-black transition-colors cursor-pointer"
                aria-label="Close cart popup"
              >
                <X className="w-5 h-5 stroke-[1.75]" />
              </button>
            </div>

            {/* Free Shipping Meter */}
            <div className="bg-brand-powder-blue-soft px-5 sm:px-6 py-3 border-b border-neutral-200/80">
              <div className="flex justify-between items-center text-xs tracking-wide mb-1.5 font-medium">
                <span>
                  {freeShippingNeeded === 0 ? (
                    <span className="text-ui-success font-semibold">
                      🎉 YOU QUALIFY FOR FREE EXPRESS SHIPPING!
                    </span>
                  ) : (
                    <span className="text-neutral-700">
                      Add <strong className="text-black font-semibold">{formatPrice(freeShippingNeeded)}</strong> more for FREE Express Shipping
                    </span>
                  )}
                </span>
                <span className="text-[11px] text-neutral-600 font-mono font-bold">{activeFreeShippingProgress}%</span>
              </div>
              <div className="w-full bg-neutral-200/90 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-ui-success h-full transition-all duration-500"
                  style={{ width: `${activeFreeShippingProgress}%` }}
                />
              </div>
            </div>

            {/* Move to Wishlist feedback notification */}
            <AnimatePresence>
              {feedbackMsg && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-neutral-900 text-white text-[11px] px-5 py-2 flex items-center justify-between tracking-wide font-medium overflow-hidden border-b border-neutral-800"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Heart className="w-3 h-3 fill-ui-wishlist-active text-ui-wishlist-active shrink-0" />
                    <span className="truncate">{feedbackMsg}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFeedbackMsg('')}
                    className="text-neutral-400 hover:text-white p-0.5 ml-2 cursor-pointer shrink-0"
                    aria-label="Dismiss message"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Out-of-stock items warning banner */}
            {hasOutOfStockItems && (
              <div className="bg-rose-50 border-b border-rose-200 px-5 sm:px-6 py-2.5 flex items-center justify-between text-xs text-rose-800">
                <span className="font-medium text-[11px] sm:text-xs">
                  ⚠️ {outOfStockItems.length} item{outOfStockItems.length > 1 ? 's in your bag are' : ' in your bag is'} out of stock.
                </span>
                <button
                  type="button"
                  onClick={handleRemoveOutOfStockItems}
                  className="font-bold underline text-rose-700 hover:text-rose-900 uppercase tracking-wider text-[10px] sm:text-[11px] cursor-pointer shrink-0 ml-2"
                >
                  Remove
                </button>
              </div>
            )}

            {/* Cart Items List */}
            <div
              style={{ overscrollBehavior: 'contain', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 divide-y divide-neutral-100 no-scrollbar scrollbar-none"
            >
              {cart.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center text-neutral-400">
                  <ShoppingBag className="w-12 h-12 stroke-[1] mb-4 text-neutral-300" />
                  <p className="text-sm tracking-wider uppercase mb-6 text-neutral-700 font-medium">
                    YOUR SHOPPING BAG IS EMPTY
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setIsCartOpen(false)}
                    className="text-xs tracking-widest uppercase"
                  >
                    CONTINUE SHOPPING
                  </Button>
                </div>
              ) : (
                <>
                  <div className="pb-3 mb-1 flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        ref={(el) => {
                          // Some but not all lines selected: mixed (indeterminate) state
                          if (el) el.indeterminate = selectedItems.length > 0 && !allSelected;
                        }}
                        onChange={() => (allSelected ? setSelectedCartItemKeys([]) : selectAllCartItems())}
                        className="w-4 h-4 accent-ui-wishlist-active border-neutral-300 rounded-none cursor-pointer"
                      />
                      <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-neutral-800">
                        Select All ({selectedItems.length}/{cart.length})
                      </span>
                    </label>
                  </div>

                  {displayCart.map(({ item, index: idx }) => {
                    const itemKey = getCartItemKey(item);
                    const isItemSelected = validSelectedKeys.includes(itemKey);
                    return (
                  <div
                    key={`${item.product.id}-${item.selectedSize}-${idx}`}
                    className="py-4 first:pt-2 last:pb-0 flex gap-3"
                  >
                    <input
                      type="checkbox"
                      checked={isItemSelected}
                      onChange={() => toggleCartItemSelection(itemKey)}
                      aria-label={`Select ${item.product.name} for checkout`}
                      className="mt-1 w-4 h-4 accent-ui-wishlist-active border-neutral-300 rounded-none cursor-pointer shrink-0"
                    />
                    <img
                      src={getSupabaseMediaUrl(item.product.image)}
                      alt={item.product.name}
                      className="w-20 h-24 object-cover object-top bg-neutral-100 flex-shrink-0 border border-neutral-200/60"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = getSupabaseMediaUrl('Images/Blue02.png');
                      }}
                    />

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap min-w-0 flex-1">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 line-clamp-1">
                              {item.product.name}
                            </h4>
                            {checkItemStockStatus(item).isOutOfStock && (
                              <span className="px-1.5 py-0.5 text-[8px] font-bold tracking-wider uppercase bg-rose-100 text-rose-700 rounded border border-rose-200 shrink-0">
                                OUT OF STOCK
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {/* Move to Wishlist button */}
                            <button
                              type="button"
                              onClick={() => handleMoveToWishlist(item.product, item.selectedSize)}
                              className={`p-1 rounded-full hover:bg-neutral-100 transition-colors cursor-pointer ${
                                isInWishlist(item.product.id)
                                  ? 'text-ui-wishlist-active'
                                  : 'text-neutral-400 hover:text-neutral-900'
                              }`}
                              title="Move to Wishlist"
                              aria-label="Move to Wishlist"
                            >
                              <Heart
                                className={`w-4 h-4 stroke-[1.9] transition-colors ${
                                  isInWishlist(item.product.id) ? 'fill-ui-wishlist-active text-ui-wishlist-active' : ''
                                }`}
                              />
                            </button>

                            {/* Remove from cart button */}
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.product.id, item.selectedSize, item.pieceOption)}
                              className="text-neutral-700 hover:text-red-700 transition-colors p-1 rounded-full hover:bg-neutral-100 cursor-pointer"
                              title="Remove item"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-4 h-4 stroke-[1.9]" />
                            </button>
                          </div>
                        </div>
                        <p className="text-[11px] text-neutral-600 tracking-wider mt-1 font-medium">
                          {(item.pieceLabel || item.pieceOption) && (
                            <span className="mr-2">
                              OPTION: <span className="font-bold text-neutral-900 uppercase">{item.pieceLabel || item.pieceOption}</span> &bull;
                            </span>
                          )}
                          SIZE: <span className="font-bold text-neutral-900">{item.selectedSize}</span>
                        </p>
                        <p className="text-xs font-semibold text-neutral-900 mt-1">
                          {formatPrice(item.product.price)}
                        </p>
                      </div>

                      {/* Quantity selector */}
                      {(() => {
                        const stockStatus = checkItemStockStatus(item);
                        const isOutOfStock = stockStatus.isOutOfStock;
                        const maxStock = stockStatus.availableStock;
                        const isMaxStockReached = isOutOfStock || item.quantity >= maxStock;

                        if (isOutOfStock) {
                          return (
                            <div className="flex items-center justify-between mt-3 pt-2 border-t border-rose-100">
                              <span className="text-[10px] text-rose-700 font-semibold tracking-tight bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                                {stockStatus.reason || 'Out of stock'}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.product.id, item.selectedSize, item.pieceOption)}
                                className="text-[10px] text-neutral-400 hover:text-rose-600 transition-colors uppercase font-sans font-bold tracking-wider cursor-pointer"
                              >
                                REMOVE
                              </button>
                            </div>
                          );
                        }

                        return (
                          <div className="flex items-center justify-between mt-3 pt-2 border-t border-neutral-100">
                            <div className="flex items-center gap-2">
                              <div className="flex items-center border border-neutral-300 text-xs">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.product.id, item.selectedSize, -1, item.pieceOption)}
                                  className="p-1.5 px-2 hover:bg-neutral-100 transition-colors cursor-pointer"
                                  title="Decrease quantity"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="w-3 h-3 stroke-[1.75]" />
                                </button>
                                <span className="px-3 font-semibold text-xs text-neutral-900">{item.quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.product.id, item.selectedSize, 1, item.pieceOption)}
                                  disabled={isMaxStockReached}
                                  className={`p-1.5 px-2 transition-colors ${
                                    isMaxStockReached
                                      ? 'opacity-30 cursor-not-allowed bg-neutral-100 text-neutral-400'
                                      : 'hover:bg-neutral-100 cursor-pointer text-neutral-900'
                                  }`}
                                  title={isMaxStockReached ? `Maximum available stock reached (${maxStock} units)` : 'Increase quantity'}
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="w-3 h-3 stroke-[1.75]" />
                                </button>
                              </div>

                              {isMaxStockReached && maxStock < 99 && (
                                <span className="text-[10px] text-amber-700 font-medium tracking-tight bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                  Max stock ({maxStock})
                                </span>
                              )}
                              {!isMaxStockReached && maxStock <= 5 && (
                                <span className="text-[10px] text-amber-600 font-medium tracking-tight">
                                  Only {maxStock} left
                                </span>
                              )}
                            </div>

                            <span className="text-xs font-bold text-neutral-900">
                              {formatPrice(item.product.price * item.quantity)}
                            </span>
                          </div>
                        );
                      })()}

                      {/* Buy only this item quick action if multiple items in cart and item is in stock */}
                      {cart.length > 1 && !checkItemStockStatus(item).isOutOfStock && (
                        <div className="mt-2.5 pt-1.5 border-t border-neutral-100 flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              const key = getCartItemKey(item);
                              selectOnlyCartItem(key);
                              handleProceedToCheckout(true);
                            }}
                            className="text-[10px] font-sans font-bold tracking-[0.14em] text-neutral-600 hover:text-black uppercase flex items-center gap-1 transition-colors cursor-pointer group"
                          >
                            <span>Buy This Item Only</span>
                            <ArrowRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                    );
                  })}
                </>
              )}
            </div>

            {/* Footer / Summary */}
            {cart.length > 0 && (
              <div className="p-5 sm:p-6 border-t border-neutral-200 bg-white">
                <div className="flex justify-between items-center mb-1 text-xs tracking-wider">
                  <span className="text-neutral-600 uppercase font-semibold">
                    SUBTOTAL ({selectedItems.length} {selectedItems.length === 1 ? 'ITEM' : 'ITEMS'})
                  </span>
                  <span className="font-bold text-base text-neutral-900">{formatPrice(activeSubtotal)}</span>
                </div>
                <p className="text-[10px] text-neutral-500 tracking-wide mb-4 font-light">
                  Taxes and shipping calculated at checkout.
                </p>

                <Button
                  fullWidth
                  variant="accent"
                  disabled={isProceeding || hasNoSelection || hasSelectedOutOfStock}
                  className="group flex items-center justify-center gap-2.5 py-4 disabled:bg-neutral-700 disabled:text-white text-xs font-semibold tracking-[0.25em] uppercase transition-all cursor-pointer disabled:cursor-not-allowed shadow-md"
                  onClick={() => handleProceedToCheckout(false)}
                >
                  {isProceeding ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white flex-shrink-0" />
                      <span>REDIRECTING TO CHECKOUT...</span>
                    </>
                  ) : hasNoSelection ? (
                    <span>SELECT AN ITEM TO CHECKOUT</span>
                  ) : hasSelectedOutOfStock ? (
                    <span>REMOVE OUT OF STOCK ITEMS TO CHECKOUT</span>
                  ) : (
                    <>
                      <span>PROCEED TO CHECKOUT</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform stroke-[1.75]" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
