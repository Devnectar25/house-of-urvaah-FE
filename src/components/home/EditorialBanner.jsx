import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';
import { supabase, BUCKET_NAME, getSupabaseMediaUrl } from '../../lib/supabase';
import { apiClient } from '../../lib/apiClient';
import { startVisiblePolling } from '../../lib/livePolling';

const EDITORIAL_VIDEOS = [
  {
    id: 'blush-pink',
    name: 'Blush Pink Embroidered Floral Co-Ord Set',
    tag: 'PETAL THREADWORK',
    slug: 'petal-threadwork',
    defaultPath: 'videos/Blush Pink Embroidered Floral Co-Ord Set_h264.mp4',
    matcher: (fileName) => {
      const lower = fileName.toLowerCase();
      return lower.includes('blush') && lower.includes('pink') && lower.includes('h264');
    }
  },
  {
    id: 'mocha-brown',
    name: 'Mocha Brown Embroidered Co-Ord Set',
    tag: 'HERITAGE WEAVE',
    slug: 'heritage-weave',
    defaultPath: 'videos/Mocha Brown Embroidered Co-Ord Set_h264.mp4',
    matcher: (fileName) => {
      const lower = fileName.toLowerCase();
      return lower.includes('mocha') && lower.includes('brown') && lower.includes('h264');
    }
  },
  {
    id: 'teal',
    name: 'Teal Embroidered Floral Co-Ord Set',
    tag: 'OCEAN BLOOM',
    slug: 'ocean-bloom',
    defaultPath: 'videos/Teal Embroidered Floral Co-Ord Set_h264.mp4',
    matcher: (fileName) => {
      const lower = fileName.toLowerCase();
      return lower.includes('teal') && lower.includes('h264');
    }
  },
  {
    id: 'aqua-gold',
    name: 'Firoza Aqua Gold Hand-Embroidered Gharara Set',
    tag: 'AQUA GOLD THREADWORK',
    slug: 'aqua-gold-threadwork',
    defaultPath: 'videos/VID_20261022_044316_193_bsl.mp4',
    matcher: (fileName) => {
      const lower = fileName.toLowerCase();
      return lower.includes('vid_20261022') || (lower.includes('firoza') && lower.includes('aqua'));
    }
  }
];

const appendVersion = (url) => {
  if (!url) return url;
  return url.includes('?') ? `${url}&v=2` : `${url}?v=2`;
};

const getInitialVideoUrl = (path) => {
  try {
    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
    if (data?.publicUrl) return appendVersion(data.publicUrl);
  } catch (err) {
    console.warn('Initial public URL lookup failed:', err);
  }
  return appendVersion(getSupabaseMediaUrl(path));
};

export const EditorialBanner = () => {
  const navigate = useNavigate();
  const [videos, setVideos] = useState(() =>
    EDITORIAL_VIDEOS.map((item) => ({
      ...item,
      url: getInitialVideoUrl(item.defaultPath)
    }))
  );
  const [fabricConfig, setFabricConfig] = useState(null);

  const containerRef = useRef(null);
  const carouselRef = useRef(null);
  const videoRefs = useRef([]);
  const snapTimerRef = useRef(null);
  const [videoLoaded, setVideoLoaded] = useState({});
  const [videoErrors, setVideoErrors] = useState({});
  const [isInView, setIsInView] = useState(false);

  const scrollPrev = () => {
    const el = carouselRef.current;
    if (!el) return;
    const card = el.querySelector('[data-video-card]');
    const cardWidth = card ? card.offsetWidth : 280;
    const scrollAmount = cardWidth + 10;
    el.style.scrollSnapType = 'none';
    if (el.scrollLeft <= 15) {
      el.scrollTo({ left: el.scrollWidth - el.clientWidth, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    }
    clearTimeout(snapTimerRef.current);
    snapTimerRef.current = setTimeout(() => {
      if (carouselRef.current) {
        carouselRef.current.style.scrollSnapType = '';
      }
    }, 450);
  };

  const scrollNext = () => {
    const el = carouselRef.current;
    if (!el) return;
    const card = el.querySelector('[data-video-card]');
    const cardWidth = card ? card.offsetWidth : 280;
    const scrollAmount = cardWidth + 10;
    el.style.scrollSnapType = 'none';
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 25) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
    clearTimeout(snapTimerRef.current);
    snapTimerRef.current = setTimeout(() => {
      if (carouselRef.current) {
        carouselRef.current.style.scrollSnapType = '';
      }
    }, 450);
  };

  const hasAdminConfiguredRef = useRef(false);

  // Dynamically resolve fabric video config from backend API
  useEffect(() => {
    let isMounted = true;
    const fetchFabricConfig = () => {
      apiClient('/api/ui/fabric-video')
        .then((res) => {
          if (isMounted && res?.success && res.data) {
            setFabricConfig(res.data);
            if (Array.isArray(res.data.videos) && res.data.videos.length > 0) {
              hasAdminConfiguredRef.current = true;
              setVideos(
                res.data.videos.map((v, idx) => {
                  const tag = Object.prototype.hasOwnProperty.call(v, 'tag')
                    ? String(v.tag || '').trim()
                    : (EDITORIAL_VIDEOS[idx]?.tag || '');
                  const derivedSlug =
                    v.slug ||
                    v.fabric_slug ||
                    (tag ? tag.toLowerCase().replace(/[^a-z0-9]+/g, '-') : (v.id || EDITORIAL_VIDEOS[idx]?.slug || `fabric-${idx + 1}`));
                  return {
                    id: v.id || EDITORIAL_VIDEOS[idx]?.id || `video-${idx + 1}`,
                    name: v.title || v.name || EDITORIAL_VIDEOS[idx]?.name || '',
                    tag,
                    slug: derivedSlug,
                    url: appendVersion(v.video_url || v.url || getInitialVideoUrl(EDITORIAL_VIDEOS[idx]?.defaultPath))
                  };
                })
              );
            }
          }
        })
        .catch((err) => {
          console.warn('[EditorialBanner] Error fetching fabric video config:', err);
        });
    };

    fetchFabricConfig();

    const handleUpdate = () => fetchFabricConfig();
    window.addEventListener('urvaah_fabric_video_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    const stopLivePolling = startVisiblePolling(fetchFabricConfig);

    return () => {
      isMounted = false;
      window.removeEventListener('urvaah_fabric_video_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      stopLivePolling();
    };
  }, []);

  // Dynamically resolve video URLs from the Supabase houseofurvaah-media bucket by matching names as fallback
  useEffect(() => {
    let isMounted = true;

    const resolveVideosFromBucket = async () => {
      try {
        const { data, error } = await supabase.storage.from(BUCKET_NAME).list('videos');
        if (data && !error && data.length > 0 && !hasAdminConfiguredRef.current) {
          const updated = EDITORIAL_VIDEOS.map((item) => {
            const matchedFile = data.find((f) => item.matcher(f.name));
            const path = matchedFile ? `videos/${matchedFile.name}` : item.defaultPath;
            const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
            const resolvedUrl = urlData?.publicUrl || getSupabaseMediaUrl(path);
            return {
              ...item,
              url: appendVersion(resolvedUrl)
            };
          });
          if (isMounted && !hasAdminConfiguredRef.current) {
            setVideos(updated);
          }
        }
      } catch (err) {
        console.warn('Error fetching editorial video list from Supabase:', err);
      }
    };

    resolveVideosFromBucket();
    return () => {
      isMounted = false;
    };
  }, []);

  // Intersection Observer to autoplay when in view and pause when scrolled out
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            videoRefs.current.forEach((video) => {
              if (video && video.paused) {
                video.muted = true;
                video.defaultMuted = true;
                const playPromise = video.play();
                if (playPromise !== undefined) {
                  playPromise.catch((err) => {
                    // Autoplay restriction or unready state: handled gracefully without triggering error banner
                    console.debug('[EditorialVideo] Play promise caught:', err.name);
                  });
                }
              }
            });
          } else {
            videoRefs.current.forEach((video) => {
              if (video && !video.paused) {
                video.pause();
              }
            });
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '60px 0px'
      }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section id="editorial" className="mt-16 md:mt-20 mb-6 md:mb-8 py-10 md:py-12 bg-brand-sand text-brand-dark overflow-hidden font-serif scroll-mt-20">
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 items-center">
          {/* Left Editorial 3-Video Frame */}
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-8 xl:col-span-8 min-w-0 relative w-full"
          >
            {/* Unified Frame Container blending seamlessly into section background (bg-brand-sand) */}
            <div
              style={{ '--frame-color': 'var(--brand-sand, #F5F5F0)' }}
              className="relative w-full bg-brand-sand rounded-sm overflow-hidden p-1.5 sm:p-2 border border-brand-sand shadow-none group/carousel"
            >
              {/* Carousel Navigation Arrows */}
              {videos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      scrollPrev();
                    }}
                    aria-label="Previous fabric video"
                    className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white text-neutral-900 shadow-md border border-neutral-300/80 flex items-center justify-center backdrop-blur-md transition-all hover:scale-110 active:scale-95 cursor-pointer opacity-90 hover:opacity-100"
                  >
                    <ChevronLeft className="w-5 h-5 stroke-[2] text-neutral-900 -ml-0.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      scrollNext();
                    }}
                    aria-label="Next fabric video"
                    className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white text-neutral-900 shadow-md border border-neutral-300/80 flex items-center justify-center backdrop-blur-md transition-all hover:scale-110 active:scale-95 cursor-pointer opacity-90 hover:opacity-100"
                  >
                    <ChevronRight className="w-5 h-5 stroke-[2] text-neutral-900 -mr-0.5" />
                  </button>
                </>
              )}

              {/* Videos Carousel Container (Slides 1-10 videos smoothly) */}
              <div
                ref={carouselRef}
                className="flex gap-2 sm:gap-2.5 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-none py-0.5"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {videos.map((item, idx) => {
                  const targetSlug =
                    item.slug ||
                    (item.tag ? item.tag.toLowerCase().replace(/[^a-z0-9]+/g, '-') : item.id);

                  return (
                    <Link
                      key={item.id || idx}
                      to={`/true-to-fabric/${targetSlug}`}
                      state={{ videoName: item.name, tag: item.tag, fromSection: 'editorial', fromScrollY: window.scrollY || 0 }}
                      onClick={() => {
                        try {
                          sessionStorage.setItem('urvaah_home_last_section', 'editorial');
                          sessionStorage.setItem('urvaah_home_scroll_y', String(window.scrollY || 0));
                          sessionStorage.setItem('urvaah_home_should_restore', 'true');
                        } catch {}
                      }}
                      data-video-card="true"
                      aria-label={`Explore all outfits crafted in ${item.tag || item.name} fabric`}
                      className="relative block flex-shrink-0 w-full min-w-full sm:min-w-[calc(50%-5px)] sm:w-[calc(50%-5px)] md:min-w-[calc(33.333%-7px)] md:w-[calc(33.333%-7px)] snap-start aspect-[9/14] overflow-hidden bg-[#EBEBE6] group select-none cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-black focus:ring-offset-2 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 text-left"
                    >
                      {/* Individual Video Tag with subtle hover state (only shown when tag/title is set) */}
                      {item.tag && item.tag.trim() && (
                        <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-20 bg-white/95 backdrop-blur-md px-2.5 sm:px-3 py-1 text-[8px] sm:text-[9px] md:text-[9.5px] tracking-[0.22em] sm:tracking-[0.25em] font-serif uppercase text-brand-dark shadow-sm pointer-events-none select-none whitespace-nowrap transition-colors duration-200 group-hover:bg-black group-hover:text-white">
                          {item.tag.trim()}
                        </div>
                      )}

                    {/* Warm sand neutral loading skeleton/background (4% darker than section bg) */}
                    {!videoLoaded[item.id] && !videoErrors[item.id] && (
                      <div className="absolute inset-0 bg-[#EBEBE6] animate-pulse flex items-center justify-center pointer-events-none">
                        <div className="w-6 h-6 rounded-full border border-neutral-300 border-t-neutral-600 animate-spin" />
                      </div>
                    )}

                    {/* Fallback placeholder if video fails to load */}
                    {videoErrors[item.id] ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-[#EBEBE6] text-neutral-600 text-center font-serif pointer-events-none">
                        <div className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center mb-2">
                          <span className="text-xs text-neutral-700">✕</span>
                        </div>
                        <span className="text-[11px] text-neutral-800 tracking-wider uppercase font-serif">
                          {item.name}
                        </span>
                        <span className="text-[9px] text-neutral-500 mt-1">Preview temporarily unavailable</span>
                      </div>
                    ) : (
                      <video
                        key={item.url}
                        ref={(el) => {
                          videoRefs.current[idx] = el;
                          if (el) {
                            el.muted = true;
                            el.defaultMuted = true;
                          }
                        }}
                        src={item.url}
                        autoPlay={isInView}
                        muted
                        playsInline
                        loop
                        preload={isInView ? 'metadata' : 'none'}
                        onLoadedData={() =>
                          setVideoLoaded((prev) => ({ ...prev, [item.id]: true }))
                        }
                        onCanPlay={(e) => {
                          const v = e.currentTarget;
                          if (v.paused) {
                            v.muted = true;
                            v.defaultMuted = true;
                            const p = v.play();
                            if (p !== undefined) {
                              p.catch((err) => {
                                console.debug('[EditorialVideo] Autoplay promise caught on canplay:', err.name);
                              });
                            }
                          }
                        }}
                        onError={(e) => {
                          const video = e.currentTarget;
                          const err = video.error;
                          console.error(`[EditorialVideo Error] Video "${item.name}":`, {
                            code: err ? err.code : 'UNKNOWN',
                            message: err ? err.message : 'No error message available',
                            url: item.url,
                            networkState: video.networkState,
                            readyState: video.readyState
                          });
                          setVideoErrors((prev) => ({ ...prev, [item.id]: true }));
                        }}
                        className={`w-full h-full object-cover pointer-events-none transition-opacity duration-700 ${
                          videoLoaded[item.id] ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        <source
                          src={item.url}
                          type="video/mp4"
                          onError={(e) => {
                            const parentVideo = e.currentTarget.parentElement;
                            const err = parentVideo?.error;
                            console.error(`[EditorialVideo Source Error] Video "${item.name}":`, {
                              code: err ? err.code : 'UNKNOWN',
                              message: err ? err.message : 'Source failed to load',
                              url: item.url
                            });
                            setVideoErrors((prev) => ({ ...prev, [item.id]: true }));
                          }}
                        />
                      </video>
                    )}

                    {/* Gradient Scrim for caption legibility & View Outfits Action */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-16 pb-4 px-3 flex flex-col justify-end text-center pointer-events-none z-10 transition-all duration-300">
                      <span className="font-serif text-[10.5px] sm:text-[11.5px] text-white/95 uppercase tracking-wider leading-snug line-clamp-2 drop-shadow-sm mb-1.5 font-medium">
                        {item.name}
                      </span>
                      <div className="flex items-center justify-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 group-hover:bg-white text-white group-hover:text-black backdrop-blur-md rounded-full text-[9px] font-sans tracking-[0.2em] uppercase font-semibold border border-white/30 shadow-xs transition-all duration-300">
                          <span>EXPLORE OUTFITS</span>
                          <span className="transition-transform duration-300 group-hover:translate-x-0.5">&rarr;</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
              </div>
            </div>
          </motion.div>

          {/* Right Text Column */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-4 xl:col-span-4 min-w-0 flex flex-col justify-center px-2 md:px-0 py-4"
          >
            <span className="text-[10px] tracking-[0.15em] uppercase text-neutral-400 font-serif block mb-1">
              {fabricConfig?.subheading || 'EDITORIAL VISION'}
            </span>
            <h2 className="section-heading font-serif tracking-[0.1em] text-brand-dark mb-5 md:mb-6 uppercase text-[29px] sm:text-[35px] md:text-[41px] lg:text-[clamp(2.0625rem,calc(3vw+5px),53px)] break-words">
              {fabricConfig?.heading || 'LUXURY TEXTILE ARTISTRY'}
            </h2>
            <p className="text-xs md:text-sm text-neutral-600 tracking-wider leading-relaxed mb-6 font-light max-w-md">
              {fabricConfig?.description || 'Discover the sensory elegance of our mastercrafted fabrics: mulberry silk, structured linens, and couture jacquards.'}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full sm:w-auto">
              <Link
                to={fabricConfig?.button_link || "/true-to-fabric"}
                state={{ fromSection: 'editorial', fromScrollY: window.scrollY || 0 }}
                onClick={() => {
                  try {
                    sessionStorage.setItem('urvaah_home_last_section', 'editorial');
                    sessionStorage.setItem('urvaah_home_scroll_y', String(window.scrollY || 0));
                    sessionStorage.setItem('urvaah_home_should_restore', 'true');
                  } catch {}
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center font-medium text-xs px-6 py-3 tracking-widest uppercase bg-brand-dark text-white border border-brand-dark hover:bg-neutral-800 transition-colors cursor-pointer select-none"
              >
                {fabricConfig?.button_text || 'EXPLORE FABRICS'}
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
