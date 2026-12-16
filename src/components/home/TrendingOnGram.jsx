import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ShoppingBag, ShoppingCart, Check, Volume2, VolumeX, Play, Pause, Maximize2, Minimize2, ExternalLink, Film } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getSupabaseMediaUrl, getOptimizedImageUrl, isPersistentMediaUrl } from '../../lib/supabase';
import { apiClient } from '../../lib/apiClient';
import { getProductUrl } from '../../utils/productUrl';
import { startVisiblePolling } from '../../lib/livePolling';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

const isVideoMedia = (mediaType, url) => {
  if (url && typeof url === 'string') {
    const clean = url.split('?')[0].toLowerCase().trim();
    if (
      clean.endsWith('.jpg') ||
      clean.endsWith('.jpeg') ||
      clean.endsWith('.png') ||
      clean.endsWith('.webp') ||
      clean.endsWith('.gif') ||
      clean.endsWith('.avif') ||
      clean.endsWith('.svg')
    ) {
      return false;
    }
    if (
      clean.endsWith('.mp4') ||
      clean.endsWith('.webm') ||
      clean.endsWith('.mov') ||
      clean.endsWith('.m4v') ||
      clean.endsWith('.ogg') ||
      clean.includes('/videos/') ||
      clean.includes('/video/')
    ) {
      return true;
    }
  }
  return mediaType === 'video';
};


const GRAM_VIDEOS = [
  {
    id: 'gram-1',
    src: '/assets/video/video6.mp4',
    title: 'CORSET TOPS',
    category: 'STUDIO EDIT',
    handle: '@houseofurvaah',
    link: '#corsets',
    product: {
      id: 'bs-102',
      name: 'Teal Embroidered Floral Co-Ord Set',
      price: 10990,
      formattedPrice: '₹ 10,990',
      category: 'CO-ORD SETS',
      subcategory: 'Corsets & Bodices',
      tag: 'AS SEEN ON REELS',
      image: '/assets/Images/Blue01.png',
      hoverImage: '/assets/Images/Blue02.png',
      gallery: [
        '/assets/Images/Blue01.png',
        '/assets/Images/Blue02.png',
        '/assets/Images/Blue03.png',
        '/assets/Images/Blue04.png'
      ],
      colors: ['#7BB3CC', '#F5C6D0'],
      sizes: ['XS', 'S', 'M', 'L'],
      description: 'Artisan embroidered structured corset top featuring contour boning, sweetheart neckline, and delicate floral motifs.',
      specs: {
        color: 'Cornflower Blue & Blush Pink',
        fabric: 'Artisan Cotton Jacquard',
        topTitle: 'Top:',
        top: {
          'Type': 'Corset Bustier',
          'Fit': 'Structured Slim Fit',
          'Length': 'Crop',
          'Neck': 'Sweetheart Neck',
          'Sleeves': 'Sleeveless',
          'Closure': 'Lace-Up Back Tie'
        },
        bottomTitle: 'Skirt:',
        bottom: {
          'Length': '17-18 Inches',
          'Fit': 'A-Line Flared Fit',
          'Waist': 'High Rise',
          'Closure': 'Concealed Side Zip'
        }
      }
    }
  },
  {
    id: 'gram-2',
    src: '/assets/video/Video2.mp4',
    title: 'CO-ORD SETS',
    category: 'RESORT WEAR',
    handle: '@houseofurvaah',
    link: '#coords',
    product: {
      id: 'gram-prod-2',
      name: 'BROWN FLORAL EMBROIDERED CO-ORD SET',
      price: 6999,
      formattedPrice: '₹ 6,999',
      category: 'CO-ORD SETS',
      subcategory: 'Two-Piece Sets',
      tag: 'BEST SELLER',
      image: '/assets/Images/Brown02.png',
      hoverImage: '/assets/Images/Brown_Floral.jpg',
      gallery: [
        '/assets/Images/Brown01.png',
        '/assets/Images/Brown02.png',
        '/assets/Images/Brown03.png',
        '/assets/Images/Brown04.png'
      ],
      colors: ['#4A3B32'],
      sizes: ['XS', 'S', 'M', 'L'],
      description: 'Handcrafted floral co-ord set featuring a backless halter top with matching high-rise tiered mini skirt.',
      specs: {
        color: 'Espresso Brown & Cream Floral',
        fabric: 'Breathable Linen-Cotton',
        topTitle: 'Top:',
        top: {
          'Type': 'Halter Crop Top',
          'Fit': 'Slim Fit',
          'Length': 'Crop',
          'Neck': 'Halter Neck with Back Ties',
          'Sleeves': 'Sleeveless'
        },
        bottomTitle: 'Skirt:',
        bottom: {
          'Length': '18 Inches',
          'Fit': 'Tiered Flared Fit',
          'Waist': 'Mid Rise',
          'Closure': 'Elasticized Waist'
        }
      }
    }
  },
  {
    id: 'gram-4',
    src: '/assets/video/Video4.mp4',
    title: 'PARTY WEAR',
    category: 'EVENING SILHOUETTES',
    handle: '@houseofurvaah',
    link: '#party-wear',
    product: {
      id: 'bs-104',
      name: 'Blush Pink Embroidered Floral Co-Ord Set',
      price: 4990,
      formattedPrice: '₹ 4,990',
      category: 'PARTY WEAR',
      subcategory: 'Evening & Festive',
      tag: 'EXCLUSIVE',
      image: '/assets/Images/Peach03.png',
      hoverImage: '/assets/Images/Peach_Floral.jpg',
      gallery: [
        '/assets/Images/Peach01.png',
        '/assets/Images/Peach02.png',
        '/assets/Images/Peach03.png',
        '/assets/Images/Peach04.png'
      ],
      colors: ['#F5D6CE', '#D4AF37'],
      sizes: ['XS', 'S', 'M'],
      description: 'Festive brocade bustier top paired with matching straight-fit skirt embellished with fine zari weaves.',
      specs: {
        color: 'Dusty Rose & Zari Gold',
        fabric: 'Metallic Brocade Silk',
        topTitle: 'Top:',
        top: {
          'Type': 'Structured Bustier Top',
          'Fit': 'Contoured Slim Fit',
          'Length': 'Waist Length',
          'Neck': 'Square Boat Neck',
          'Sleeves': 'Cap Sleeves'
        },
        bottomTitle: 'Skirt:',
        bottom: {
          'Length': '19 Inches',
          'Fit': 'Straight Pencil Fit',
          'Waist': 'High Rise',
          'Closure': 'Concealed Side Zip'
        }
      }
    }
  },
  {
    id: 'gram-5',
    src: '/assets/video/Video5.mp4',
    title: 'SILK & SATIN',
    category: 'TIMELESS LUXURY',
    handle: '@houseofurvaah',
    link: '#silk-collection',
    product: {
      id: 'bs-105',
      name: 'Ivory Heart Corset Kurti/Dress',
      price: 8990,
      formattedPrice: '₹ 8,990',
      category: 'CO-ORD SETS',
      subcategory: 'Silk & Satin Midis',
      tag: 'NEW IN',
      image: '/assets/Images/Kurti_2.png',
      hoverImage: '/assets/Images/Kurti_1.png',
      gallery: [
        '/assets/Images/Kurti_2.png',
        '/assets/Images/Kurti_1.png',
        '/assets/Images/Kurti_3.png',
        '/assets/Images/Kurti_4.png'
      ],
      colors: ['#EFE8DE', '#111111'],
      sizes: ['S', 'M', 'L'],
      description: 'Pure mulberry silk mid-length silhouette featuring asymmetrical draped cowl neckline and fluid side slit.',
      specs: {
        color: 'Champagne Ivory',
        fabric: '100% Pure Mulberry Silk (22 Momme)',
        topTitle: 'Dress:',
        top: {
          'Type': 'Draped Slip Dress',
          'Fit': 'Fluid Bias-Cut Fit',
          'Length': '46 Inches (Midi)',
          'Neck': 'Asymmetrical Cowl Neck',
          'Sleeves': 'Sleeveless'
        },
        bottomTitle: 'Features:',
        bottom: {
          'Hem': 'High Side Slit',
          'Finish': 'French Seams',
          'Lining': 'Double Layered Bodice'
        }
      }
    }
  },
  {
    id: 'gram-3',
    src: '/assets/video/Video3.mp4',
    title: 'SUMMER DRESSES',
    category: 'EDITORIAL CAPSULE',
    handle: '@houseofurvaah',
    link: '#summer-dresses',
    product: {
      id: 'gram-prod-3',
      name: 'BLUE FLORAL HALTER CO-ORD SET',
      price: 3999,
      formattedPrice: '₹ 3,999',
      category: 'SUMMER DRESSES',
      subcategory: 'Printed Ensembles',
      tag: 'VIRAL LOOK',
      image: '/assets/Images/Blue01.png',
      hoverImage: '/assets/Images/Blue02.png',
      gallery: [
        '/assets/Images/Blue01.png',
        '/assets/Images/Blue02.png',
        '/assets/Images/Blue03.png',
        '/assets/Images/Blue04.png'
      ],
      colors: ['#5B9BD5', '#E8EFF9'],
      sizes: ['XS', 'S', 'M', 'L'],
      description: 'Airy cyan blue botanical printed halter ensemble with tassel pom-pom trim and tie-back backless detail.',
      specs: {
        color: 'Cyan Floral Multi',
        fabric: 'Fine Cotton Voile',
        topTitle: 'Top:',
        top: {
          'Type': 'Halter Crop Top',
          'Fit': 'Slim Fit',
          'Length': 'Crop',
          'Neck': 'Self-Tie Halter Neck',
          'Sleeves': 'Sleeveless'
        },
        bottomTitle: 'Skirt:',
        bottom: {
          'Length': '17 Inches',
          'Fit': 'Flared with Pom-Pom Hem',
          'Waist': 'High Rise',
          'Closure': 'Elasticized Smocked Waist'
        }
      }
    }
  }
];

const InstagramIcon = () => (
  <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const VideoCard = ({ item, isActive, isMobile, isSectionInView, onOpenLook, onEnded }) => {
  const videoRef = useRef(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const isVideo = !videoError && isVideoMedia(item.media_type, item.src);

  useEffect(() => {
    if (!videoRef.current || !isVideo) return;
    const vid = videoRef.current;
    if (isMobile) {
      if (isActive && isSectionInView) {
        vid.muted = true;
        vid.defaultMuted = true;
        vid.playsInline = true;
        vid.play().catch(() => {});
      } else {
        vid.pause();
        if (!isActive) {
          vid.currentTime = 0;
          setVideoProgress(0);
        }
      }
    } else {
      if (isSectionInView) {
        vid.muted = true;
        vid.defaultMuted = true;
        vid.playsInline = true;
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    }
  }, [isActive, isMobile, isVideo, isSectionInView]);

  const handleCardClick = () => {
    onOpenLook();
  };

  const handleShopLookClick = (e) => {
    e.stopPropagation();
    onOpenLook();
  };

  const handleInstagramPillClick = (e) => {
    e.stopPropagation();
    window.open(item.link || 'https://www.instagram.com/houseofurvaah/', '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative w-full aspect-[9/16] rounded-xl overflow-hidden bg-neutral-900 select-none transition-all duration-300 cursor-pointer hover:shadow-xl"
      title="Click to view full video and shop the look"
    >
      {/* Mobile Top Progress Bar for Active Reel */}
      {isMobile && isVideo && isActive && (
        <div className="absolute top-0 inset-x-0 h-1 bg-white/20 z-20 overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-100 ease-linear"
            style={{ width: `${videoProgress}%` }}
          />
        </div>
      )}

      {/* Controlled Video or High-Res Image */}
      {isVideo ? (
        <video
          ref={(el) => {
            videoRef.current = el;
            if (el) {
              el.muted = true;
              el.defaultMuted = true;
            }
          }}
          src={item.src}
          muted
          loop={!isMobile}
          playsInline
          preload={isSectionInView ? 'metadata' : 'none'}
          onError={() => setVideoError(true)}
          onTimeUpdate={(e) => {
            if (isMobile && isActive) {
              const vid = e.currentTarget;
              if (vid.duration) {
                setVideoProgress((vid.currentTime / vid.duration) * 100);
              }
            }
          }}
          onEnded={() => {
            if (isMobile && isSectionInView && onEnded) {
              setVideoProgress(100);
              onEnded();
            }
          }}
          onPlay={(e) => {
            if (e.currentTarget) {
              e.currentTarget.muted = true;
            }
          }}
          onLoadedMetadata={(e) => {
            if (e.currentTarget) {
              e.currentTarget.muted = true;
            }
          }}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        <img
          src={item.src}
          alt={item.title || 'Trending Look'}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/assets/Images/Blue01.png';
          }}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      )}

      {/* Top Bar Overlay: Brand Tag */}
      <div className="absolute top-3 left-3 z-10">
        <button
          type="button"
          onClick={handleInstagramPillClick}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-white/95 text-[10px] tracking-wider uppercase font-sans hover:bg-black/60 transition-colors cursor-pointer"
          title="Open in Instagram"
        >
          <InstagramIcon />
          <span>{item.handle}</span>
        </button>
      </div>

      {/* Bottom Editorial Content Scrim Overlay */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-4 sm:p-5 pt-16 flex flex-col justify-end text-left z-10">
        <span className="text-[10px] tracking-[0.25em] text-white/75 uppercase font-sans mb-1">
          {item.category}
        </span>
        <h3 className="text-base sm:text-lg font-serif tracking-[0.15em] text-white font-normal uppercase leading-tight">
          {item.title}
        </h3>
        <div className="mt-2.5 pt-1">
          <button
            type="button"
            onClick={handleShopLookClick}
            className="inline-flex items-center gap-1 text-[10px] tracking-[0.2em] uppercase text-white font-sans border-b border-white hover:border-white transition-colors cursor-pointer font-medium"
          >
            SHOP THE LOOK
          </button>
        </div>
      </div>
    </div>
  );
};

// Shop The Look Modal (Full Video & Shoppable Look Experience)
const ShopTheLookModal = ({ look, currentIndex, totalLooks, onClose, onPrev, onNext }) => {
  const modalVideoRef = useRef(null);
  const [selectedImage, setSelectedImage] = useState(look.product.image);
  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [isAdded, setIsAdded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);
  const [isFullVideoMode, setIsFullVideoMode] = useState(false);
  const [mobileTab, setMobileTab] = useState('video'); // 'video' | 'product'
  const [selectedSize, setSelectedSize] = useState('');
  const [sizeError, setSizeError] = useState('');
  const [liveProductDetails, setLiveProductDetails] = useState(null);
  const { addToCart, setPdpProduct, setIsCartOpen } = useCart();
  const navigate = useNavigate();

  const isVideo = isVideoMedia(look.media_type, look.src);

  useEffect(() => {
    setSelectedImage(look.product.image);
    setSelectedImgIndex(0);
    setVideoProgress(0);
    setMobileTab('video');
    setSelectedSize('');
    setSizeError('');
    setLiveProductDetails(null);

    let cancelled = false;
    const customUrl = String(look?.more_info_url || '').trim();
    const urlIdMatch = customUrl.match(/\/product\/([^/?#]+)/i);
    const lookupId = (urlIdMatch && urlIdMatch[1]) || look?.product?.id;
    if (lookupId) {
      apiClient(`/api/products/${encodeURIComponent(lookupId)}`)
        .then((res) => {
          const data = res?.data || res;
          if (!cancelled && data && (data.id || data.name)) {
            setLiveProductDetails(data);
          }
        })
        .catch(() => {});
    }

    if (modalVideoRef.current && isVideo) {
      modalVideoRef.current.muted = isMuted;
      modalVideoRef.current.currentTime = 0;
      modalVideoRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
    return () => {
      cancelled = true;
    };
  }, [look, isVideo]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === ' ' && modalVideoRef.current && isVideo) {
        e.preventDefault();
        handleTogglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onNext, isPlaying, isVideo]);

  // Lock the page behind the modal (shared lock: pins the body so it cannot scroll, also on iOS)
  useModalScrollLock(true, onClose);

  // Preload every gallery photo (same resized URLs the viewer uses) so the arrows switch instantly
  useEffect(() => {
    const gallery = Array.isArray(look?.product?.gallery) ? look.product.gallery : [];
    const preloaded = gallery.flatMap((img) => [900, 160].map((w) => {
      const im = new Image();
      im.decoding = 'async';
      im.src = getOptimizedImageUrl(img, w);
      return im;
    }));
    return () => { preloaded.forEach((im) => { im.src = ''; }); };
  }, [look]);

  const handleTogglePlay = (e) => {
    if (e) e.stopPropagation();
    if (!modalVideoRef.current) return;
    if (isPlaying) {
      modalVideoRef.current.pause();
      setIsPlaying(false);
    } else {
      modalVideoRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  const handleToggleMute = (e) => {
    if (e) e.stopPropagation();
    if (!modalVideoRef.current) return;
    const newMuted = !isMuted;
    modalVideoRef.current.muted = newMuted;
    setIsMuted(newMuted);
  };

  const handleTimeUpdate = (e) => {
    const vid = e.currentTarget;
    if (vid && vid.duration) {
      setVideoProgress((vid.currentTime / vid.duration) * 100);
    }
  };

  const handleThumbnailClick = (img, index) => {
    setSelectedImage(img);
    setSelectedImgIndex(index);
  };

  const handlePrevImg = () => {
    const gallery = look.product.gallery;
    const nextIdx = (selectedImgIndex - 1 + gallery.length) % gallery.length;
    setSelectedImgIndex(nextIdx);
    setSelectedImage(gallery[nextIdx]);
  };

  const handleNextImg = () => {
    const gallery = look.product.gallery;
    const nextIdx = (selectedImgIndex + 1) % gallery.length;
    setSelectedImgIndex(nextIdx);
    setSelectedImage(gallery[nextIdx]);
  };

  const effectiveProduct = liveProductDetails
    ? {
        ...look.product,
        ...liveProductDetails,
        name: look.product.name || liveProductDetails.name,
        formattedPrice: look.product.formattedPrice || liveProductDetails.formattedPrice,
        image: look.product.image || liveProductDetails.image,
        gallery: look.product.gallery?.length ? look.product.gallery : (liveProductDetails.gallery || [])
      }
    : look.product;

  const availableSizes = Array.isArray(effectiveProduct?.sizes) && effectiveProduct.sizes.length > 0
    ? effectiveProduct.sizes
    : ['XS', 'S', 'M', 'L'];
  const effectiveSizeStock = effectiveProduct?.sizeStock || effectiveProduct?.size_stock || {};

  const handleAddToCart = (e) => {
    if (e) e.stopPropagation();
    if (!selectedSize) {
      setSizeError('Please select a size.');
      return;
    }

    setSizeError('');
    addToCart(effectiveProduct, selectedSize);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  const handleMoreInfo = () => {
    const customUrl = String(look?.more_info_url || '').trim();
    if (customUrl) {
      try {
        sessionStorage.setItem('urvaah_home_last_section', 'trending');
        sessionStorage.setItem('urvaah_home_scroll_y', String(window.scrollY || 0));
        sessionStorage.setItem('urvaah_home_should_restore', 'true');
      } catch (err) {}

      if (/^https?:\/\//i.test(customUrl)) {
        try {
          const parsed = new URL(customUrl);
          if (parsed.origin === window.location.origin || parsed.pathname.startsWith('/product/')) {
            navigate(`${parsed.pathname}${parsed.search}${parsed.hash}`, {
              state: { fromSection: 'trending', fromScrollY: window.scrollY || 0 }
            });
            window.scrollTo({ top: 0, behavior: 'instant' });
            onClose();
            return;
          }
        } catch (_) {}
        window.location.assign(customUrl);
        onClose();
        return;
      }

      const targetPath = customUrl.startsWith('/') ? customUrl : `/product/${customUrl}`;
      navigate(targetPath, {
        state: { fromSection: 'trending', fromScrollY: window.scrollY || 0 }
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      onClose();
      return;
    }

    if (look?.product) {
      try {
        sessionStorage.setItem('urvaah_home_last_section', 'trending');
        sessionStorage.setItem('urvaah_home_scroll_y', String(window.scrollY || 0));
        sessionStorage.setItem('urvaah_home_should_restore', 'true');
      } catch (err) {}
      navigate(getProductUrl(look.product), {
        state: { fromSection: 'trending', fromScrollY: window.scrollY || 0 }
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    onClose();
  };


  const handleInstagramRedirect = (e) => {
    if (e) e.stopPropagation();
    window.open(look.link || 'https://www.instagram.com/houseofurvaah/', '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 select-none overflow-hidden overscroll-none font-sans">
      {/* Darkened Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/85 backdrop-blur-md"
      />

      {/* Close Button on Top Right */}
      <button
        onClick={onClose}
        className="fixed top-3 right-3 sm:top-5 sm:right-5 z-50 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer shadow-lg border border-neutral-700/50"
        aria-label="Close modal"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Prev Look Navigation Arrow */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        className="fixed left-2 sm:left-4 md:left-8 top-1/2 -translate-y-1/2 z-50 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer shadow-xl border border-neutral-700/50"
        aria-label="Previous look"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Next Look Navigation Arrow */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        className="fixed right-2 sm:right-4 md:right-8 top-1/2 -translate-y-1/2 z-50 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer shadow-xl border border-neutral-700/50"
        aria-label="Next look"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Center Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 15 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className={`relative z-40 w-full ${
          isFullVideoMode
            ? 'max-w-md sm:max-w-lg md:max-w-xl h-[90vh] md:h-[720px]'
            : 'max-w-4xl max-h-[94vh] md:h-[660px]'
        } bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row border border-neutral-200/60 transition-all duration-300`}
      >
        {/* Mobile Tab Switcher (Visible only on mobile when not in full video mode) */}
        {!isFullVideoMode && (
          <div className="md:hidden flex items-center border-b border-neutral-200 bg-neutral-100 p-1 flex-shrink-0">
            <button
              type="button"
              onClick={() => setMobileTab('video')}
              className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                mobileTab === 'video'
                  ? 'bg-neutral-900 text-white shadow-xs'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>Full Video Reel</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('product')}
              className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                mobileTab === 'product'
                  ? 'bg-neutral-900 text-white shadow-xs'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Shop Outfit</span>
            </button>
          </div>
        )}

        {/* Video Column (Visible on Desktop always, or on Mobile when mobileTab === 'video' or in full video mode) */}
        <div
          className={`relative ${
            isFullVideoMode
              ? 'w-full h-full'
              : mobileTab === 'video'
              ? 'w-full h-[62vh] sm:h-[68vh] md:w-[48%] md:h-full'
              : 'hidden md:flex md:w-[48%] md:h-full'
          } bg-neutral-950 flex-shrink-0 overflow-hidden flex items-center justify-center select-none group`}
        >
          {isVideo ? (
            <>
              {/* Main Video (fills container cleanly without letterbox borders) */}
              <video
                ref={(el) => {
                  modalVideoRef.current = el;
                  if (el) {
                    el.muted = isMuted;
                  }
                }}
                key={look.src}
                src={look.src}
                autoPlay
                muted={isMuted}
                loop
                playsInline
                onClick={handleTogglePlay}
                onTimeUpdate={handleTimeUpdate}
                onError={() => console.warn('Modal video playback error:', look.src)}
                className="relative z-10 w-full h-full object-cover object-center cursor-pointer"
                title="Click to play / pause video"
              />

              {/* Center Play Indicator when paused */}
              <AnimatePresence>
                {!isPlaying && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    onClick={handleTogglePlay}
                    className="absolute inset-0 z-20 flex items-center justify-center bg-black/35 backdrop-blur-[1px] cursor-pointer"
                  >
                    <div className="w-14 h-14 rounded-full bg-white/90 text-neutral-950 flex items-center justify-center shadow-2xl pl-1 hover:scale-105 transition-transform">
                      <Play className="w-7 h-7 fill-current" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Video Timeline Progress Bar */}
              <div className="absolute bottom-0 inset-x-0 h-1 bg-white/20 z-30 overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-100 ease-linear"
                  style={{ width: `${videoProgress}%` }}
                />
              </div>
            </>
          ) : (
            <img
              key={look.src}
              src={look.src}
              alt={look.title || 'Look'}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/assets/Images/Blue01.png';
              }}
              className="relative z-10 w-full h-full object-contain"
            />
          )}

          {/* Top Left: Instagram Account Badge */}
          <div className="absolute top-3.5 left-3.5 z-30">
            <button
              type="button"
              onClick={handleInstagramRedirect}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white/95 text-[11px] tracking-wider uppercase font-sans hover:bg-black/80 transition-colors shadow-lg cursor-pointer border border-white/10"
              title="Open profile on Instagram"
            >
              <InstagramIcon />
              <span>{look.handle}</span>
              <ExternalLink className="w-3 h-3 text-white/70 ml-0.5" />
            </button>
          </div>

          {/* Top Right: Video Controls (Sound Toggle & Full Video Mode Toggle) */}
          <div className="absolute top-3.5 right-3.5 z-30 flex items-center gap-2">
            {/* Storefront videos always play muted, so there is no sound toggle */}
            {/* Desktop Mode Toggle (Expand to Full Video Mode vs Split View) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFullVideoMode(!isFullVideoMode);
              }}
              className="hidden md:flex w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/60 hover:bg-black/80 text-white items-center justify-center backdrop-blur-md transition-all shadow-lg cursor-pointer border border-white/15"
              title={isFullVideoMode ? 'Switch to Split View (Video + Details)' : 'Expand to Full Video Mode'}
              aria-label="Toggle full video mode"
            >
              {isFullVideoMode ? (
                <Minimize2 className="w-4 h-4 text-white/90" />
              ) : (
                <Maximize2 className="w-4 h-4 text-white/90" />
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Product Details & Shoppable Panel (Visible on Desktop always, or on Mobile when mobileTab === 'product') */}
        {!isFullVideoMode && (
          <div
            className={`w-full ${
              mobileTab === 'product' ? 'flex flex-col' : 'hidden md:flex md:flex-col'
            } md:w-[52%] h-full overflow-hidden bg-white text-neutral-900 font-sans`}
          >
            {/* Scrollable Content Area */}
            <div
              className="flex-1 overflow-y-auto overscroll-contain no-scrollbar scrollbar-none p-5 sm:p-6 md:p-7 space-y-4"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {/* Main Product Image Viewer with Carousel Controls */}
              <div className="relative mx-auto h-[340px] sm:h-[380px] md:h-[400px] aspect-square max-w-full rounded-xl overflow-hidden bg-neutral-100 group shadow-xs flex items-center justify-center">
                <img
                  src={getOptimizedImageUrl(selectedImage, 900)}
                  alt={look.product.name}
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getSupabaseMediaUrl(selectedImage);
                  }}
                  className="w-full h-full object-cover object-center transition-all duration-300"
                />

                {look.product.gallery.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevImg}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-white text-neutral-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleNextImg}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-white text-neutral-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    {/* Indicator dots */}
                    <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1">
                      {look.product.gallery.map((_, i) => (
                        <span
                          key={i}
                          className={`h-1.5 rounded-full transition-all ${
                            i === selectedImgIndex ? 'w-4 bg-neutral-800' : 'w-1.5 bg-neutral-400/60'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Product Title & Formatted Price */}
              <div>
                <h3 className="font-serif text-base sm:text-lg md:text-xl font-normal tracking-[0.04em] uppercase text-neutral-900 leading-snug">
                  {look.product.name}
                </h3>
                <p className="text-sm sm:text-base font-semibold text-neutral-900 mt-1 font-sans">
                  {look.product.formattedPrice}
                </p>
              </div>

              {/* Selected Product Section with Thumbnails */}
              <div className="pt-2 border-t border-neutral-100">
                <span className="text-[11px] font-semibold text-neutral-800 uppercase tracking-wider block mb-2 font-sans">
                  Selected Product
                </span>
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                  {look.product.gallery.map((img, idx) => {
                    const isSelected = selectedImage === img;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleThumbnailClick(img, idx)}
                        className={`relative w-12 h-14 sm:w-14 sm:h-16 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-100 transition-all cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'border-2 border-black ring-2 ring-black/10'
                            : 'border border-neutral-200 hover:border-neutral-400 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={getOptimizedImageUrl(img, 160)}
                          alt={look.product.name}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getSupabaseMediaUrl(img);
                          }}
                          className="w-full h-full object-cover object-center"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Selection */}
              <div className="pt-2 border-t border-neutral-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-neutral-800 uppercase tracking-wider font-sans">
                    Size:{' '}
                    <span className="font-normal text-neutral-500 normal-case">
                      {selectedSize || 'Please select a size'}
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {availableSizes.map((sz) => {
                    const matchK = Object.keys(effectiveSizeStock).find(
                      (k) => k.trim().toUpperCase() === String(sz).trim().toUpperCase()
                    );
                    const isSizeOut =
                      matchK !== undefined && (parseInt(effectiveSizeStock[matchK], 10) || 0) <= 0;
                    const isSelected = selectedSize === sz;

                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={isSizeOut}
                        onClick={() => {
                          if (isSizeOut) return;
                          setSelectedSize(sz);
                          if (sizeError) setSizeError('');
                        }}
                        className={`min-w-[40px] h-9 px-3 rounded-md border text-xs font-semibold tracking-wider transition-all ${
                          isSizeOut
                            ? 'bg-neutral-100 text-neutral-400 border-neutral-200 line-through cursor-not-allowed'
                            : isSelected
                              ? 'bg-black text-white border-black cursor-pointer'
                              : 'bg-white text-neutral-900 border-neutral-300 hover:border-black cursor-pointer'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
                {sizeError && (
                  <p className="text-[11px] text-red-600 font-medium mt-1.5 font-sans">
                    {sizeError}
                  </p>
                )}
              </div>
            </div>

            {/* Sticky Action Buttons Bar at the Bottom */}
            <div className="p-4 sm:px-6 md:px-7 bg-white border-t border-neutral-100 flex items-center gap-2 sm:gap-3 flex-shrink-0 z-10 shadow-xs">
              {/* More info button */}
              <button
                type="button"
                onClick={handleMoreInfo}
                className="flex-1 py-2.5 px-3 border border-neutral-300 hover:border-black rounded-lg text-[11px] sm:text-xs tracking-wider uppercase font-semibold text-neutral-800 hover:text-black transition-colors text-center cursor-pointer"
              >
                More info
              </button>

              {/* Add to Cart button */}
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-[2] py-2.5 px-4 bg-neutral-950 hover:bg-black text-white rounded-lg text-[11px] sm:text-xs tracking-wider uppercase font-semibold transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                {isAdded ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Added</span>
                  </>
                ) : (
                  <span>Add to cart</span>
                )}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export const TrendingOnGram = () => {
  const [activeModalIndex, setActiveModalIndex] = useState(null);
  const [gramPosts, setGramPosts] = useState(GRAM_VIDEOS);

  const fetchTrendingGram = () => {
    apiClient('/api/ui/trending-gram')
      .then((res) => {
        if (!res?.success || !Array.isArray(res.data) || res.data.length === 0) return;

        const mapped = res.data.map((item, idx) => {
          const fallback = GRAM_VIDEOS[idx % GRAM_VIDEOS.length];
          const rawImage = item.image || fallback.src;
          const finalSrc = rawImage.startsWith('http') || rawImage.startsWith('/') ? rawImage : getSupabaseMediaUrl(rawImage);

          const fallbackProduct = fallback.product;
          const hasCustomProductImage = isPersistentMediaUrl(item.product_image);
          const finalProductImage = hasCustomProductImage ? String(item.product_image).trim() : fallbackProduct.image;

          // Parse dynamic product gallery
          let customGallery = [];
          if (Array.isArray(item.product_gallery) && item.product_gallery.length > 0) {
            customGallery = item.product_gallery.filter(isPersistentMediaUrl);
          } else if (typeof item.product_gallery === 'string') {
            try {
              const parsed = JSON.parse(item.product_gallery);
              if (Array.isArray(parsed) && parsed.length > 0) {
                customGallery = parsed.filter(isPersistentMediaUrl);
              }
            } catch (_) {}
          }

          let finalGallery = fallbackProduct.gallery || [];
          if (customGallery.length > 0) {
            // Main image first, then the rest of the gallery (main image is optional)
            if (hasCustomProductImage && !customGallery.includes(finalProductImage)) customGallery = [finalProductImage, ...customGallery];
            finalGallery = customGallery;
          } else if (hasCustomProductImage) {
            finalGallery = [finalProductImage];
          }

          let formattedPrice = fallbackProduct.formattedPrice;
          if (item.product_price && String(item.product_price).trim()) {
            const rawPriceStr = String(item.product_price).trim();
            if (rawPriceStr.startsWith('₹')) {
              formattedPrice = rawPriceStr;
            } else {
              const numPrice = parseFloat(rawPriceStr.replace(/[^\d.]/g, ''));
              formattedPrice = !isNaN(numPrice) ? `₹ ${numPrice.toLocaleString('en-IN')}` : rawPriceStr;
            }
          }

          const dynamicProduct = {
            ...fallbackProduct,
            id: item.product_id || fallbackProduct.id,
            name: item.product_name || fallbackProduct.name,
            formattedPrice,
            price: item.product_price
              ? (parseFloat(String(item.product_price).replace(/[^\d.]/g, '')) || fallbackProduct.price)
              : fallbackProduct.price,
            image: hasCustomProductImage ? finalProductImage : (customGallery[0] || fallbackProduct.image),
            gallery: finalGallery
          };

          return {
            id: item.id ? `gram-${item.id}` : fallback.id,
            src: finalSrc,
            media_type: isVideoMedia(item.media_type, finalSrc) ? 'video' : 'image',
            title: (item.title || fallback.title).toUpperCase(),
            category: item.caption ? item.caption.split('•')[0].trim() : fallback.category,
            handle: '@houseofurvaah',
            link: item.post_link || fallback.link,
            more_info_url: item.more_info_url || '',
            product: dynamicProduct
          };
        });

        setGramPosts(mapped);
      })
      .catch((err) => {
        console.warn('[TrendingOnGram] Could not load dynamic gram posts:', err);
      });
  };

  useEffect(() => {
    fetchTrendingGram();

    const handleUpdate = () => fetchTrendingGram();
    window.addEventListener('urvaah_trending_gram_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    const stopLivePolling = startVisiblePolling(fetchTrendingGram);

    return () => {
      window.removeEventListener('urvaah_trending_gram_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      stopLivePolling();
    };
  }, []);

  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDesktopHovered, setIsDesktopHovered] = useState(false);
  const carouselRef = useRef(null);
  const sectionRef = useRef(null);
  const snapTimerRef = useRef(null);
  const [isSectionInView, setIsSectionInView] = useState(false);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 1024;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Track whether the TrendingOnGram section is visible on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsSectionInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsSectionInView(Boolean(entry && entry.isIntersecting));
      },
      {
        threshold: 0.15,
      }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);

  const scrollToCard = (nextIndex) => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const cards = container.children;
    if (cards && cards[nextIndex]) {
      const card = cards[nextIndex];
      const targetLeft = card.offsetLeft - (container.offsetWidth - card.offsetWidth) / 2;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth'
      });
      setActiveVideoIndex(nextIndex);
    }
  };

  const handleVideoEnded = (idx) => {
    // Only auto-advance if mobile, more than 1 post, and user is ACTUALLY viewing this section!
    if (!isMobile || gramPosts.length <= 1 || !isSectionInView) return;
    const nextIdx = (idx + 1) % gramPosts.length;
    scrollToCard(nextIdx);
  };

  const updateScrollButtons = () => {
    const el = carouselRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [gramPosts.length, isMobile]);

  const handleDesktopScroll = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    const firstCard = el.children?.[0];
    const step = firstCard ? firstCard.offsetWidth + 32 : el.clientWidth / 5;
    el.style.scrollSnapType = 'none';
    if (direction === 'right') {
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    } else {
      if (el.scrollLeft <= 8) {
        el.scrollTo({ left: el.scrollWidth - el.clientWidth, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: -step, behavior: 'smooth' });
      }
    }
    clearTimeout(snapTimerRef.current);
    snapTimerRef.current = setTimeout(() => {
      if (carouselRef.current) {
        carouselRef.current.style.scrollSnapType = '';
      }
    }, 450);
  };

  useEffect(() => {
    if (isMobile || gramPosts.length <= 5 || isDesktopHovered || activeModalIndex !== null || !isSectionInView) {
      return;
    }
    const timer = setInterval(() => {
      handleDesktopScroll('right');
    }, 1800);
    return () => clearInterval(timer);
  }, [isMobile, gramPosts.length, isDesktopHovered, activeModalIndex, isSectionInView]);

  const handleCarouselScroll = () => {
    updateScrollButtons();
    if (!carouselRef.current || !isMobile) return;
    const container = carouselRef.current;
    const scrollLeft = container.scrollLeft;
    const containerWidth = container.offsetWidth;
    const cards = container.children;
    if (!cards || cards.length === 0) return;

    let closestIdx = 0;
    let minDistance = Infinity;
    const containerCenter = scrollLeft + containerWidth / 2;

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(containerCenter - cardCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIdx = i;
      }
    }

    if (closestIdx !== activeVideoIndex) {
      setActiveVideoIndex(closestIdx);
    }
  };

  const handleOpenModal = (index) => {
    setActiveModalIndex(index);
  };

  const handleCloseModal = () => {
    setActiveModalIndex(null);
  };

  const handlePrevLook = () => {
    setActiveModalIndex((prev) => (prev - 1 + gramPosts.length) % gramPosts.length);
  };

  const handleNextLook = () => {
    setActiveModalIndex((prev) => (prev + 1) % gramPosts.length);
  };

  const getGridColsClass = (count) => {
    switch (count) {
      case 1:
        return 'lg:grid-cols-1 max-w-md mx-auto';
      case 2:
        return 'lg:grid-cols-2 max-w-3xl mx-auto';
      case 3:
        return 'lg:grid-cols-3 max-w-5xl mx-auto';
      case 4:
        return 'lg:grid-cols-4 max-w-7xl mx-auto';
      case 5:
        return 'lg:grid-cols-5 mx-auto';
      case 6:
        return 'lg:grid-cols-3 xl:grid-cols-6 mx-auto';
      default:
        return 'lg:grid-cols-4 mx-auto';
    }
  };

  return (
    <section ref={sectionRef} className="pt-16 md:pt-20 pb-0 px-4 md:px-8 max-w-[1800px] mx-auto bg-white font-serif">
      {/* Section Heading matching BestSellers typography and left alignment */}
      <div className="mb-10 md:mb-14 border-b border-neutral-200 pb-6 md:pb-7 text-left">
        <span className="text-[10px] tracking-[0.15em] uppercase text-neutral-400 font-serif block mb-1">
          AS SEEN ON INSTAGRAM
        </span>
        <h2 className="text-2xl sm:text-3xl md:text-4xl text-black flex items-baseline">
          <span className="font-parfumerie capitalize inline-block mr-2">Trending</span>
          <span className="font-le-jour">on the gram</span>
        </h2>
      </div>

      {/* Responsive Video Cards:
          - Desktop (lg): 5-card horizontal carousel with right-side arrow
          - Mobile / Tablet (< lg): Full/focused card covering the mobile view with auto-advance on finish
      */}
      <div
        className="relative group"
        onMouseEnter={() => setIsDesktopHovered(true)}
        onMouseLeave={() => setIsDesktopHovered(false)}
      >
        {!isMobile && gramPosts.length > 5 && canScrollLeft && (
          <button
            type="button"
            onClick={() => handleDesktopScroll('left')}
            className="hidden lg:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-white/95 shadow-lg text-brand-dark border border-neutral-200/80 items-center justify-center hover:bg-white hover:scale-105 transition-all cursor-pointer"
            aria-label="Previous video"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2]" />
          </button>
        )}

        {!isMobile && gramPosts.length > 5 && (
          <button
            type="button"
            onClick={() => handleDesktopScroll('right')}
            className={`hidden lg:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-white/95 shadow-lg text-brand-dark border border-neutral-200/80 items-center justify-center hover:bg-white hover:scale-105 transition-all cursor-pointer ${
              canScrollRight || gramPosts.length > 5 ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            aria-label="Next video"
          >
            <ChevronRight className="w-5 h-5 stroke-[2]" />
          </button>
        )}

        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="w-full flex gap-4 sm:gap-6 md:gap-8 overflow-x-auto snap-x snap-mandatory pb-4 lg:pb-0 scrollbar-none"
        >
          {gramPosts.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="snap-center lg:snap-start flex-shrink-0 w-full min-w-full sm:min-w-[48vw] sm:w-[48vw] md:min-w-[38vw] md:w-[38vw] lg:w-[calc((100%-8rem)/5)] lg:min-w-[calc((100%-8rem)/5)]"
            >
              <VideoCard
                item={item}
                isActive={idx === activeVideoIndex}
                isMobile={isMobile}
                isSectionInView={isSectionInView}
                onOpenLook={() => handleOpenModal(idx)}
                onEnded={() => handleVideoEnded(idx)}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Mobile / Tablet Carousel Dot Indicators */}
      {isMobile && gramPosts.length > 1 && (
        <div className="flex justify-center items-center gap-1.5 mt-5 mb-2">
          {gramPosts.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => scrollToCard(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeVideoIndex ? 'w-6 bg-neutral-900' : 'w-1.5 bg-neutral-300'
              }`}
              aria-label={`Go to look ${idx + 1}`}
            />
          ))}
        </div>
      )}

      {/* Shop The Look Modal */}
      <AnimatePresence>
        {activeModalIndex !== null && gramPosts[activeModalIndex] && (
          <ShopTheLookModal
            look={gramPosts[activeModalIndex]}
            currentIndex={activeModalIndex}
            totalLooks={gramPosts.length}
            onClose={handleCloseModal}
            onPrev={handlePrevLook}
            onNext={handleNextLook}
          />
        )}
      </AnimatePresence>
    </section>
  );
};
