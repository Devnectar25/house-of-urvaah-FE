import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { apiClient } from '../../lib/apiClient';
import { getSupabaseMediaUrl, getOptimizedImageUrl } from '../../lib/supabase';
import { startVisiblePolling } from '../../lib/livePolling';

const DEFAULT_CATEGORIES = [
  {
    id: 'hot-1',
    anchorId: 'co-ord-sets',
    title: 'CO-ORD SET',
    image: '/assets/Images/Blue02.png',
    link: '/co-ord-sets'
  },
  {
    id: 'hot-2',
    anchorId: 'festive-wear',
    title: 'FESTIVE WEAR',
    image: '/assets/Images/Peach01.png',
    link: '/festive-wear'
  },
  {
    id: 'hot-3',
    anchorId: 'kurtis-and-dresses',
    title: 'KURTIS AND DRESSES',
    image: '/assets/Images/Kurti_1.png',
    link: '/kurtis-and-dresses'
  },
  {
    id: 'hot-4',
    anchorId: 'corset-tops',
    title: 'CORSET',
    image: '/assets/Images/Corset04.png',
    link: '/corset-tops'
  }
];

export const WhatsHot = () => {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const scrollRef = useRef(null);
  const targetScrollLeftRef = useRef(null);
  const snapTimerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);

  const getCanonicalCategoryUrl = (slug) => {
    const s = String(slug || '').toLowerCase().trim();
    if (s.includes('new-arrival')) return '/new-arrivals';
    if (s.includes('co-ord')) return '/co-ord-sets';
    if (s.includes('festive') || s.includes('ethnic')) return '/festive-wear';
    if (s.includes('kurti') || s.includes('dress')) return '/kurtis-and-dresses';
    if (s.includes('corset')) return '/corset-tops';
    return `/category/${s}`;
  };

  const fetchCategories = async () => {
    try {
      const res = await apiClient('/api/categories/active');
      const list = Array.isArray(res) ? res : (res?.data || res?.data?.data || []);
      if (Array.isArray(list) && list.length > 0) {
        const mapped = list
          .filter((cat) => {
            const rawImg = cat.category_image || cat.image_url || cat.image || '';
            return !rawImg.includes('Brown01.png');
          })
          .map((cat, idx) => {
            const rawName = cat.name || cat.title || `Category ${idx + 1}`;
            let title = rawName.toUpperCase();
            if (title === 'KURTI' || title === 'KURTIS') {
              title = 'KURTIS AND DRESSES';
            }
            if (title === 'ETHNIC WEAR' || title === 'ETHNIC') {
              title = 'FESTIVE WEAR';
            }
            const anchorId = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
            const rawImg = cat.category_image || cat.image_url || cat.image || '';
            
            return {
              id: cat.id || cat.category_id || `cat-${idx}`,
              anchorId: anchorId || `cat-${idx}`,
              title: title,
              imageAlt: cat.imageAlt || cat.image_alt || title,
              image: rawImg ? getOptimizedImageUrl(rawImg, 700, 75) : '/assets/Images/Blue02.png',
              rawImage: rawImg ? getSupabaseMediaUrl(rawImg) : '/assets/Images/Blue02.png',
              link: getCanonicalCategoryUrl(anchorId)
            };
          });

        if (mapped.length > 0) {
          setCategories(mapped);
        }
      }
    } catch (err) {
      console.warn('[WhatsHot] Failed to fetch live categories:', err.message);
    }
  };

  const checkScrollPosition = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll <= 5) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < maxScroll - 10);
  }, []);

  const getScrollStep = () => {
    if (!scrollRef.current) return 320;
    const cards = scrollRef.current.children;
    if (!cards || cards.length === 0) return 320;
    const firstCard = cards[0];
    const secondCard = cards[1];
    if (firstCard && secondCard) {
      const firstRect = firstCard.getBoundingClientRect();
      const secondRect = secondCard.getBoundingClientRect();
      const step = Math.round(secondRect.left - firstRect.left);
      if (step > 50) return step;
    }
    return Math.round(firstCard.getBoundingClientRect().width) + 20;
  };

  const handleScroll = (direction) => {
    if (!scrollRef.current) return;
    const el = scrollRef.current;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 5) return;

    const step = getScrollStep();
    const currentScroll = el.scrollLeft;

    let baseScroll = targetScrollLeftRef.current !== null ? targetScrollLeftRef.current : currentScroll;
    if (Math.abs(baseScroll - currentScroll) > step * 2) {
      baseScroll = currentScroll;
    }

    let nextScroll;
    if (direction === 'right') {
      nextScroll = Math.min(maxScroll, baseScroll + step);
    } else {
      nextScroll = Math.max(0, baseScroll - step);
    }

    if (maxScroll - nextScroll < 30) nextScroll = maxScroll;
    if (nextScroll < 30) nextScroll = 0;

    targetScrollLeftRef.current = nextScroll;

    if (step > 0) {
      const idx = Math.round(nextScroll / step);
      setActiveCategoryIndex(Math.max(0, Math.min(categories.length - 1, idx)));
    }

    // Disarm CSS scroll-snap during programmatic smooth scroll so it won't snap back on single click
    el.style.scrollSnapType = 'none';
    el.scrollTo({ left: nextScroll, behavior: 'smooth' });

    clearTimeout(snapTimerRef.current);
    snapTimerRef.current = setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.style.scrollSnapType = '';
      }
    }, 450);

    setTimeout(checkScrollPosition, 60);
    setTimeout(checkScrollPosition, 200);
    setTimeout(checkScrollPosition, 500);
  };

  useEffect(() => {
    fetchCategories();

    // Event listeners for instant live updates when Admin creates/edits categories
    const handleUpdate = () => fetchCategories();
    window.addEventListener('urvaah_categories_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    // Continuous polling interval for seamless multi-tab / session synchronization
    const stopLivePolling = startVisiblePolling(fetchCategories);

    return () => {
      window.removeEventListener('urvaah_categories_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      stopLivePolling();
    };
  }, []);

  const scrollToCard = (idx) => {
    if (!scrollRef.current) return;
    const step = getScrollStep();
    const nextScroll = idx * step;
    targetScrollLeftRef.current = nextScroll;
    scrollRef.current.style.scrollSnapType = 'none';
    scrollRef.current.scrollTo({ left: nextScroll, behavior: 'smooth' });
    setActiveCategoryIndex(idx);
    clearTimeout(snapTimerRef.current);
    snapTimerRef.current = setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.style.scrollSnapType = '';
      }
    }, 450);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScrollEvent = () => {
      checkScrollPosition();
      if (scrollRef.current) {
        targetScrollLeftRef.current = scrollRef.current.scrollLeft;
        const step = getScrollStep();
        if (step > 0) {
          const idx = Math.round(scrollRef.current.scrollLeft / step);
          setActiveCategoryIndex(Math.max(0, Math.min(categories.length - 1, idx)));
        }
      }
    };

    checkScrollPosition();
    el.addEventListener('scroll', handleScrollEvent, { passive: true });
    window.addEventListener('resize', checkScrollPosition, { passive: true });

    const timer = setTimeout(checkScrollPosition, 200);

    return () => {
      el.removeEventListener('scroll', handleScrollEvent);
      window.removeEventListener('resize', checkScrollPosition);
      clearTimeout(timer);
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    };
  }, [checkScrollPosition, categories]);

  return (
    <section className="pt-16 md:pt-20 pb-0 px-4 md:px-8 max-w-[1800px] mx-auto bg-white font-serif">
      {/* Section Heading matching Trending on the gram / BestSellers typography */}
      <div className="mb-10 md:mb-14 border-b border-neutral-200 pb-6 md:pb-7 text-left">
        <span className="text-[10px] tracking-[0.15em] uppercase text-neutral-400 font-serif block mb-1">
          HOUSE OF URVAAH
        </span>
        <h2 className="section-heading font-serif tracking-[0.1em] text-brand-dark">
          THE HOT LIST
        </h2>
      </div>

      {/* Relative Carousel Track with Floating Arrow Navigation */}
      <div className="relative group">
        {/* Left Floating Arrow Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleScroll('left');
          }}
          className={`absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-white/95 shadow-xl text-brand-dark transition-all duration-300 border border-neutral-200/90 items-center justify-center flex ${
            canScrollLeft
              ? 'opacity-100 hover:bg-white hover:scale-110 cursor-pointer pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
          aria-label="Scroll left categories"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2] pointer-events-none" />
        </button>

        {/* Right Floating Arrow Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleScroll('right');
          }}
          className={`absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-white/95 shadow-xl text-brand-dark transition-all duration-300 border border-neutral-200/90 items-center justify-center flex ${
            canScrollRight
              ? 'opacity-100 hover:bg-white hover:scale-110 cursor-pointer pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
          aria-label="Scroll right categories"
        >
          <ChevronRight className="w-5 h-5 stroke-[2] pointer-events-none" />
        </button>

        {/* Scrollable Track: 4 visible at once on desktop, seamlessly scrollable */}
        <div
          ref={scrollRef}
          className="flex gap-4 md:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory sm:snap-none pb-3"
        >
          {categories.map((category, idx) => (
            <motion.div
              key={category.id}
              id={category.anchorId}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="group/card relative block aspect-[3/4] overflow-hidden bg-neutral-100 w-full min-w-full sm:min-w-[calc(50%-8px)] sm:w-[calc(50%-8px)] md:min-w-[calc(33.333%-14px)] md:w-[calc(33.333%-14px)] lg:min-w-[calc(25%-15px)] lg:w-[calc(25%-15px)] flex-shrink-0 snap-start"
            >
              <Link
                to={category.link}
                onClick={() => {
                  try {
                    sessionStorage.setItem('urvaah_home_last_section', 'whats-hot');
                    sessionStorage.setItem('urvaah_home_scroll_y', String(window.scrollY || 0));
                    sessionStorage.setItem('urvaah_home_should_restore', 'true');
                  } catch (err) {}
                }}
                state={{ fromSection: 'whats-hot', fromScrollY: window.scrollY || 0 }}
                className="block w-full h-full relative cursor-pointer"
                aria-label={category.title}
              >

                <img
                  src={category.image}
                  alt={category.imageAlt || category.title}
                  width={700}
                  height={933}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    const fallback = category.rawImage || '/assets/Images/Blue02.png';
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    } else {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/assets/Images/Blue02.png';
                    }
                  }}
                  className="w-full h-full object-contain sm:object-cover object-center transition-transform duration-700 ease-out group-hover/card:scale-[1.03]"
                />
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Mobile Carousel Dot Indicators */}
        {categories.length > 1 && (
          <div className="flex sm:hidden justify-center items-center gap-1.5 mt-5">
            {categories.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToCard(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeCategoryIndex ? 'w-6 bg-black' : 'w-1.5 bg-neutral-300'
                }`}
                aria-label={`Go to category ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default WhatsHot;


