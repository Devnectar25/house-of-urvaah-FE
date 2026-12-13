import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BEST_SELLERS_PRODUCTS } from '../../data/mockProducts';
import { ProductCard } from '../common/ProductCard';
import { productApi } from '../../services/productApi';
import { startVisiblePolling } from '../../lib/livePolling';
import { useCart } from '../../context/CartContext';

export const BestSellers = ({ onQuickView }) => {
  const { cart, wishlist, user } = useCart();
  const [products, setProducts] = useState(() => {
    try {
      const cached = sessionStorage.getItem('urvaah_best_sellers_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const filtered = parsed.filter((item) => !item.name?.toLowerCase().includes('ivory heart corset'));
          const sonaIdx = filtered.findIndex((p) => p.name?.trim().toLowerCase() === 'sona co-ord set');
          if (sonaIdx > 0) {
            const [sona] = filtered.splice(sonaIdx, 1);
            filtered.unshift(sona);
          }
          return filtered.slice(0, 5);
        }
      }
    } catch {}
    return [];
  });
  const [loading, setLoading] = useState(() => products.length === 0);

  useEffect(() => {
    let isMounted = true;
    const fetchBestSellers = () => {
      let recentlyViewed = [];
      try {
        const raw = localStorage.getItem('urvaah_recently_viewed');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) recentlyViewed = parsed.filter(Boolean);
        }
      } catch {}

      const cartIds = (cart || []).map((it) => it?.product?.id || it?.id).filter(Boolean);
      const wishlistIds = (wishlist || []).map((it) => it?.id || it?.product?.id || it).filter(Boolean);

      productApi.getFeaturedProducts({
        recentlyViewed,
        cart: cartIds,
        wishlist: wishlistIds,
        userId: user?.id || user?.username || ''
      })
        .then((data) => {
          if (isMounted && data && data.length > 0) {
            const seenNames = new Set();
            const uniqueProducts = [];
            for (const item of data) {
              const normName = item.name.trim().toLowerCase();
              if (!seenNames.has(normName)) {
                seenNames.add(normName);
                uniqueProducts.push(item);
              }
            }
            if (uniqueProducts.length < 5) {
              for (const item of BEST_SELLERS_PRODUCTS) {
                const normName = item.name.trim().toLowerCase();
                if (normName.includes('ivory heart corset')) continue;
                if (!seenNames.has(normName)) {
                  seenNames.add(normName);
                  uniqueProducts.push(item);
                }
              }
            }
            const finalProducts = uniqueProducts.slice(0, 5);
            const sonaIdx = finalProducts.findIndex((p) => p.name?.trim().toLowerCase() === 'sona co-ord set');
            if (sonaIdx > 0) {
              const [sona] = finalProducts.splice(sonaIdx, 1);
              finalProducts.unshift(sona);
            }
            setProducts(finalProducts);
            try {
              sessionStorage.setItem('urvaah_best_sellers_cache', JSON.stringify(finalProducts));
            } catch {}
          }
        })
        .catch((err) => {
          console.warn('Using fallback best sellers:', err.message);
          if (isMounted) {
            setProducts((prev) =>
              prev.length > 0
                ? prev
                : BEST_SELLERS_PRODUCTS.filter((item) => !item.name?.toLowerCase().includes('ivory heart corset')).slice(0, 5)
            );
          }
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    };

    fetchBestSellers();

    window.addEventListener('urvaah_products_updated', fetchBestSellers);
    window.addEventListener('storage', fetchBestSellers);

    // Auto-polling every 3s for live real-time sync with Admin panel
    const stopLivePolling = startVisiblePolling(fetchBestSellers);

    return () => {
      isMounted = false;
      window.removeEventListener('urvaah_products_updated', fetchBestSellers);
      window.removeEventListener('storage', fetchBestSellers);
      stopLivePolling();
    };
  }, [cart, wishlist, user?.id]);

  return (
    <section id="best-sellers" className="pt-16 md:pt-20 pb-0 bg-white font-serif scroll-mt-20">
      <div className="max-w-[1800px] mx-auto px-4 md:px-8">
        {/* Section Heading */}
        <div className="mb-10 md:mb-14 border-b border-neutral-200 pb-6 md:pb-7">
          <span className="text-[10px] tracking-[0.15em] uppercase text-neutral-400 font-serif block mb-1">
            CURATED ESSENTIALS
          </span>
          <h2 className="section-heading font-serif tracking-[0.08em] text-brand-dark">
            BEST SELLERS
          </h2>
        </div>

        {/* 5-Column Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 md:gap-8">
          {loading && products.length === 0
            ? Array.from({ length: 5 }).map((_, idx) => (
                <div key={`skeleton-${idx}`} className="animate-pulse">
                  <div className="aspect-[3/4] w-full bg-neutral-100 mb-3" />
                  <div className="h-3 bg-neutral-100 w-3/4 mb-2" />
                  <div className="h-3 bg-neutral-100 w-1/3" />
                </div>
              ))
            : products.map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                >
                  <ProductCard product={product} onQuickView={onQuickView} hideColorDots={true} hideOriginalPrice={true} />
                </motion.div>
              ))}
        </div>
      </div>
    </section>
  );
};
