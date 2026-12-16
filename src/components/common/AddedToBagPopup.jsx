import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, X, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getSupabaseMediaUrl } from '../../lib/supabase';

export const AddedToBagPopup = () => {
  const navigate = useNavigate();
  const {
    addedToBagPopup,
    dismissAddedToBagPopup,
    isCartOpen,
    setIsCartOpen,
    user,
    openAuthModal,
    setPendingAction,
  } = useCart();

  const formatPrice = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(val || 0));

  const handleViewBag = () => {
    dismissAddedToBagPopup();
    setIsCartOpen(true);
  };

  const handleCheckout = () => {
    dismissAddedToBagPopup();
    const hasToken = localStorage.getItem('urvaah_token') || localStorage.getItem('sb-access-token');
    if (user || hasToken) {
      navigate('/checkout');
    } else {
      if (setPendingAction) {
        setPendingAction(() => () => navigate('/checkout'));
      }
      openAuthModal('login');
    }
  };

  return (
    <AnimatePresence>
      {addedToBagPopup && (
        <motion.div
          initial={{ opacity: 0, y: -16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.97 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-live="polite"
          className={`fixed top-20 right-3 left-3 sm:left-auto sm:w-[360px] z-50 bg-white border border-neutral-200 shadow-2xl rounded-[5px] p-4 font-serif text-[#111111] transition-all duration-300 ${
            isCartOpen ? 'hidden sm:block sm:right-[464px]' : 'sm:right-6'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-neutral-100">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 stroke-[2]" />
              <span className="text-[11px] font-sans font-bold uppercase tracking-[0.2em] text-neutral-900">
                Added to Bag
              </span>
            </div>
            <button
              type="button"
              onClick={dismissAddedToBagPopup}
              aria-label="Close Added to Bag popup"
              className="p-1 text-neutral-400 hover:text-black transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Product Preview */}
          <div className="flex items-center gap-3">
            <img
              src={getSupabaseMediaUrl(addedToBagPopup.image)}
              alt={addedToBagPopup.name}
              className="w-14 h-18 object-cover object-top bg-neutral-100 border border-neutral-200/70 shrink-0"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getSupabaseMediaUrl('Images/Blue02.png');
              }}
            />
            <div className="min-w-0 flex-1 space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 line-clamp-1">
                {addedToBagPopup.name}
              </h4>
              <p className="text-[11px] font-sans text-neutral-600 tracking-wide">
                {addedToBagPopup.pieceOption && (
                  <span className="mr-2">
                    OPTION: <strong className="text-neutral-900 uppercase">{addedToBagPopup.pieceOption}</strong> &bull;
                  </span>
                )}
                SIZE: <strong className="text-neutral-900">{addedToBagPopup.selectedSize}</strong>
              </p>
              <p className="text-xs font-sans font-bold text-neutral-900">
                {formatPrice(addedToBagPopup.price)}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-3.5 pt-3 border-t border-neutral-100 flex items-center gap-2">
            <button
              type="button"
              onClick={handleViewBag}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 border border-neutral-300 hover:border-black bg-white text-neutral-900 text-[10px] font-sans font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>View Bag</span>
            </button>
            <button
              type="button"
              onClick={handleCheckout}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#111111] hover:bg-black text-white text-[10px] font-sans font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              <span>Checkout</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddedToBagPopup;
