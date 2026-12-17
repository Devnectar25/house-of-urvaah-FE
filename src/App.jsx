import React, { useEffect, useState, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { MobileMenu } from './components/layout/MobileMenu';
import { ScrollToTop } from './components/common/ScrollToTop';
import { Home } from './pages/Home';
import { getAdminStoredUser, getStoredUser } from './lib/apiClient';
import { SEO_PRODUCT_MAPPINGS, getProductUrl } from './utils/productUrl';
import { productApi } from './services/productApi';

const lazyNamed = (loader, exportName) =>
  lazy(() => loader().then((m) => ({ default: m[exportName] || m.default })));

// Lazy-loaded global overlays (not needed on initial above-the-fold paint)
const FloatingChat = lazyNamed(() => import('./components/layout/FloatingChat'), 'FloatingChat');
const CartDrawer = lazyNamed(() => import('./components/common/CartDrawer'), 'CartDrawer');
const SearchOverlay = lazyNamed(() => import('./components/layout/SearchOverlay'), 'SearchOverlay');
const QuickViewModal = lazyNamed(() => import('./components/common/QuickViewModal'), 'QuickViewModal');
const ProductDetailModal = lazyNamed(() => import('./components/common/ProductDetailModal'), 'ProductDetailModal');
const AuthModal = lazyNamed(() => import('./components/common/AuthModal'), 'AuthModal');
const CookieConsentBanner = lazyNamed(() => import('./components/common/CookieConsentBanner'), 'CookieConsentBanner');
const AddedToBagPopup = lazyNamed(() => import('./components/common/AddedToBagPopup'), 'AddedToBagPopup');

// Lazy-loaded storefront routes
const AboutUs = lazyNamed(() => import('./pages/AboutUs'), 'AboutUs');
const ContactUs = lazyNamed(() => import('./pages/ContactUs'), 'ContactUs');
const Faqs = lazyNamed(() => import('./pages/Faqs'), 'Faqs');
const ProductDetail = lazyNamed(() => import('./pages/ProductDetail'), 'ProductDetail');
const Account = lazyNamed(() => import('./pages/Account'), 'Account');
const Wishlist = lazyNamed(() => import('./pages/Wishlist'), 'Wishlist');
const Checkout = lazyNamed(() => import('./pages/Checkout'), 'Checkout');
const AuthCallback = lazyNamed(() => import('./components/auth/AuthCallback'), 'AuthCallback');
const PrivacyPolicy = lazyNamed(() => import('./pages/PrivacyPolicy'), 'PrivacyPolicy');
const ShippingPolicy = lazyNamed(() => import('./pages/ShippingPolicy'), 'ShippingPolicy');
const ReturnRefundPolicy = lazyNamed(() => import('./pages/ReturnRefundPolicy'), 'ReturnRefundPolicy');
const CookiePolicy = lazyNamed(() => import('./pages/CookiePolicy'), 'CookiePolicy');
const TermsAndConditions = lazyNamed(() => import('./pages/TermsAndConditions'), 'TermsAndConditions');
const Sitemap = lazyNamed(() => import('./pages/Sitemap'), 'Sitemap');
const CategoryPage = lazyNamed(() => import('./pages/CategoryPage'), 'CategoryPage');
const ExploreFabricsBlog = lazyNamed(() => import('./pages/ExploreFabricsBlog'), 'ExploreFabricsBlog');
const TrueToFabricPage = lazyNamed(() => import('./pages/TrueToFabricPage'), 'TrueToFabricPage');
const StockUnsubscribe = lazyNamed(() => import('./pages/StockUnsubscribe'), 'StockUnsubscribe');
const NotFound = lazyNamed(() => import('./pages/NotFound'), 'NotFound');

// Lazy-loaded Admin routes (keeps admin portal + xlsx out of main storefront bundle)
const AdminLogin = lazyNamed(() => import('./pages/admin/AdminLogin'), 'AdminLogin');
const AdminLayout = lazyNamed(() => import('./components/admin/AdminLayout'), 'AdminLayout');
const AdminRouteGuard = lazyNamed(() => import('./components/admin/AdminRouteGuard'), 'AdminRouteGuard');
const AdminDashboard = lazyNamed(() => import('./pages/admin/AdminDashboard'), 'AdminDashboard');
const AdminProducts = lazyNamed(() => import('./pages/admin/AdminProducts'), 'AdminProducts');
const AdminCategories = lazyNamed(() => import('./pages/admin/AdminCategories'), 'AdminCategories');
const AdminOrders = lazyNamed(() => import('./pages/admin/AdminOrders'), 'AdminOrders');
const AdminCancellationFlowDemo = lazyNamed(() => import('./pages/admin/AdminCancellationFlowDemo'), 'AdminCancellationFlowDemo');
const AdminRefundDesk = lazyNamed(() => import('./pages/admin/AdminRefundDesk'), 'AdminRefundDesk');
const AdminCustomers = lazyNamed(() => import('./pages/admin/AdminCustomers'), 'AdminCustomers');
const AdminLeads = lazyNamed(() => import('./pages/admin/AdminLeads'), 'AdminLeads');
const AdminReviews = lazyNamed(() => import('./pages/admin/AdminReviews'), 'AdminReviews');
const AdminFaqs = lazyNamed(() => import('./pages/admin/AdminFaqs'), 'AdminFaqs');
const AdminAnalytics = lazyNamed(() => import('./pages/admin/AdminAnalytics'), 'AdminAnalytics');
const AdminSettings = lazyNamed(() => import('./pages/admin/AdminSettings'), 'AdminSettings');
const AdminSubAdmins = lazyNamed(() => import('./pages/admin/AdminSubAdmins'), 'AdminSubAdmins');
const AdminHeroSection = lazyNamed(() => import('./pages/admin/modify-ui/AdminHeroSection'), 'AdminHeroSection');
const AdminDualCampaign = lazyNamed(() => import('./pages/admin/modify-ui/AdminDualCampaign'), 'AdminDualCampaign');
const AdminTrendingGram = lazyNamed(() => import('./pages/admin/modify-ui/AdminTrendingGram'), 'AdminTrendingGram');
const AdminFabricVideo = lazyNamed(() => import('./pages/admin/modify-ui/AdminFabricVideo'), 'AdminFabricVideo');
const AdminBoutiquesConcierge = lazyNamed(() => import('./pages/admin/modify-ui/AdminBoutiquesConcierge'), 'AdminBoutiquesConcierge');
const AdminStockNotifications = lazyNamed(() => import('./pages/admin/AdminStockNotifications'), 'AdminStockNotifications');
const AdminErrorMonitoring = lazyNamed(() => import('./pages/admin/AdminErrorMonitoring'), 'AdminErrorMonitoring');
const AdminEmailNotifications = lazyNamed(() => import('./pages/admin/AdminEmailNotifications'), 'AdminEmailNotifications');

// Resolves root-level product SEO slugs (e.g. /firoza-aqua-gold-embroidered-crop-top-sharara-set)
// to their canonical /product/:id/:slug route, falling back to 404 NotFound for unknown routes.
const SlugOrNotFoundFallback = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const candidate = location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const isSingleSegment = Boolean(candidate) && !candidate.includes('/');

  const staticMatch = isSingleSegment
    ? Object.values(SEO_PRODUCT_MAPPINGS).find((m) => m.slug === candidate)
    : null;

  const [checkingRemote, setCheckingRemote] = useState(Boolean(isSingleSegment && !staticMatch));

  useEffect(() => {
    if (!isSingleSegment || staticMatch) return;
    let active = true;
    productApi
      .getProductById(candidate)
      .then((data) => {
        if (!active) return;
        if (data && (data.id || data.product_id)) {
          navigate(`${getProductUrl(data)}${location.search}${location.hash}`, { replace: true });
        } else {
          setCheckingRemote(false);
        }
      })
      .catch(() => {
        if (active) setCheckingRemote(false);
      });
    return () => {
      active = false;
    };
  }, [candidate, isSingleSegment, staticMatch, location.search, location.hash, navigate]);

  if (staticMatch) {
    return <Navigate to={`${staticMatch.url}${location.search}${location.hash}`} replace />;
  }

  if (checkingRemote) {
    return <div className="w-full min-h-screen bg-white" />;
  }

  return <NotFound />;
};

function PermissionGuard({ moduleKey, children }) {
  const user = getAdminStoredUser() || getStoredUser();
  const isSuperAdmin = !user?.role || user?.role === 'super_admin' || user?.username === 'Admin';
  const permissions = Array.isArray(user?.permissions) ? user.permissions : [];

  // Sub-admins only reach modules explicitly granted to them (Sub-Admin Management permissions)
  const hasAccess =
    isSuperAdmin ||
    permissions.includes(moduleKey) ||
    (moduleKey === 'refunds' && permissions.includes('refund-desk'));

  if (hasAccess) {
    return children;
  }

  return <Navigate to="/admin/dashboard?error=restricted" replace />;
}



import { SEOHead } from './components/common/SEOHead';

// Simple placeholder page component for future route stubs
const PlaceholderPage = ({ title }) => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center font-serif">
    <SEOHead
      title={`${title} | House of Urvaah`}
      description={`House of Urvaah ${title} page.`}
      noindex={true}
    />
    <span className="text-[10px] tracking-[0.15em] uppercase text-neutral-400 font-serif block mb-2">
      HOUSE OF URVAAH
    </span>
    <h1 className="text-2xl font-serif tracking-[0.2em] uppercase mb-4 text-brand-dark">
      {title}
    </h1>
    <p className="text-xs text-neutral-500 tracking-wider uppercase mb-6 max-w-md">
      This page is scheduled for release in Phase 2. Explore our Autumn / Winter 2026 Women's Collection.
    </p>
    <a
      href="/"
      className="inline-block bg-brand-dark text-white text-xs font-semibold tracking-widest px-6 py-3 uppercase hover:bg-neutral-800 transition-colors"
    >
      RETURN TO HOMEPAGE
    </a>
  </div>
);

export function StorefrontLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-brand-dark antialiased font-serif selection:bg-brand-dark selection:text-white relative w-full max-w-full">
      <ScrollToTop />
      {/* 4.2 Header / Nav */}
      <Header />

      {/* Dynamic Route View */}
      <div className="flex-1 w-full max-w-full">
        <Suspense fallback={<div className="w-full min-h-screen bg-white" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/true-to-fabric" element={<TrueToFabricPage />} />
          <Route path="/true-to-fabric/:fabricSlug" element={<TrueToFabricPage />} />
          <Route path="/explore-fabrics" element={<ExploreFabricsBlog />} />
          <Route path="/blog/explore-fabrics" element={<ExploreFabricsBlog />} />
          <Route path="/fabric-guide" element={<ExploreFabricsBlog />} />
          <Route path="/fabrics" element={<ExploreFabricsBlog />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/contact-us" element={<ContactUs />} />
          <Route path="/sitemap" element={<Sitemap />} />
          <Route path="/sidemap" element={<Sitemap />} />
          <Route path="/faqs" element={<Faqs />} />
          <Route path="/faq" element={<Faqs />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/shipping-policy" element={<ShippingPolicy />} />
          <Route path="/cookie-policy" element={<CookiePolicy />} />
          <Route path="/cookie-setting" element={<CookiePolicy />} />
          <Route path="/cookie-settings" element={<CookiePolicy />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/terms-of-purchase" element={<TermsAndConditions />} />
          <Route path="/terms" element={<TermsAndConditions />} />
          <Route path="/return-refund-policy" element={<ReturnRefundPolicy />} />
          <Route path="/returns" element={<ReturnRefundPolicy />} />
          <Route path="/returns-exchanges" element={<ReturnRefundPolicy />} />
          <Route path="/stock-notifications/unsubscribe" element={<StockUnsubscribe />} />
          <Route path="/product/:id/:slug" element={<ProductDetail />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/category" element={<CategoryPage defaultCategory="all" />} />
          <Route path="/collection/:slug" element={<CategoryPage />} />
          <Route path="/collections" element={<CategoryPage defaultCategory="all" />} />
          <Route path="/new-arrivals" element={<CategoryPage defaultCategory="new-arrivals" />} />
          <Route path="/co-ord-sets" element={<CategoryPage defaultCategory="co-ord-sets" />} />
          <Route path="/top" element={<CategoryPage defaultCategory="top" />} />
          <Route path="/bottom" element={<CategoryPage defaultCategory="bottom" />} />
          <Route path="/bottoms" element={<CategoryPage defaultCategory="bottom" />} />
          <Route path="/festive-wear" element={<CategoryPage defaultCategory="festive-wear" />} />
          <Route path="/kurtis-and-dresses" element={<CategoryPage defaultCategory="kurtis-and-dresses" />} />
          <Route path="/corset-tops" element={<CategoryPage defaultCategory="corset-tops" />} />
          <Route path="/new-in" element={<Home />} />
          <Route path="/clothing" element={<CategoryPage defaultCategory="clothing" />} />
          <Route path="/dresses" element={<CategoryPage defaultCategory="party-wear" />} />
          <Route path="/tops" element={<CategoryPage defaultCategory="corset" />} />
          <Route path="/knitwear" element={<Home />} />
          <Route path="/outerwear" element={<CategoryPage defaultCategory="party-wear" />} />
          <Route path="/trousers" element={<Home />} />
          <Route path="/shoes" element={<Home />} />
          <Route path="/accessories" element={<Home />} />
          <Route path="/sale" element={<Home />} />
          <Route path="/cart" element={<PlaceholderPage title="SHOPPING BAG" />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/account" element={<Account />} />
          <Route path="/account-details" element={<Account />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/login" element={<Home />} />
          <Route path="*" element={<SlugOrNotFoundFallback />} />
        </Routes>
        </Suspense>
      </div>

      {/* 4.10 Footer */}
      <Footer />

      {/* Global Overlays, Floating Chat & Modals */}
      <MobileMenu />
      <Suspense fallback={null}>
        <FloatingChat />
        <CartDrawer />
        <SearchOverlay />
        <QuickViewModal />
        <ProductDetailModal />
        <AuthModal />
        <CookieConsentBanner />
        <AddedToBagPopup />
      </Suspense>
    </div>
  );
}

export function AppContent() {
  React.useEffect(() => {
    // Explicitly override browser scroll restoration to prevent restoring scroll position on refresh
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // Global listener: Prevents background scrolling whenever SweetAlert2 or any modal is active
    const handleWheelOrTouch = (e) => {
      const isSwalShown = document.body.classList.contains('swal2-shown') || document.documentElement.classList.contains('swal2-shown');
      const isModalOpen = document.body.getAttribute('data-modal-open') === 'true';

      if (!isSwalShown && !isModalOpen) return;

      if (isSwalShown) {
        const swalContainer = document.querySelector('.swal2-container');
        if (swalContainer) {
          const popup = swalContainer.querySelector('.swal2-popup');
          // If event is on backdrop or popup doesn't have scrollable height, stop background scroll
          if (!popup || !popup.contains(e.target) || popup.scrollHeight <= popup.clientHeight) {
            e.preventDefault();
            return;
          }
          // If target is inside popup, prevent scroll bleed at top or bottom boundary
          if (e.deltaY) {
            const isScrollingDown = e.deltaY > 0;
            const isScrollingUp = e.deltaY < 0;
            const atTop = popup.scrollTop <= 0;
            const atBottom = Math.ceil(popup.scrollTop + popup.clientHeight) >= popup.scrollHeight;
            if ((isScrollingDown && atBottom) || (isScrollingUp && atTop)) {
              e.preventDefault();
            }
          }
        }
      }
    };

    window.addEventListener('wheel', handleWheelOrTouch, { passive: false });
    window.addEventListener('touchmove', handleWheelOrTouch, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleWheelOrTouch);
      window.removeEventListener('touchmove', handleWheelOrTouch);
    };
  }, []);

  return (
    <Suspense fallback={<div className="w-full min-h-screen bg-white" />}>
    <Routes>
      {/* Admin Portal Authentication Route */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin Portal Guarded Layout & Routes */}
      <Route
        path="/admin"
        element={
          <AdminRouteGuard>
            <AdminLayout />
          </AdminRouteGuard>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="products" element={<PermissionGuard moduleKey="products"><AdminProducts /></PermissionGuard>} />
        <Route path="products/new" element={<PermissionGuard moduleKey="products"><AdminProducts /></PermissionGuard>} />
        <Route path="products/:id/edit" element={<PermissionGuard moduleKey="products"><AdminProducts /></PermissionGuard>} />

        <Route path="categories" element={<PermissionGuard moduleKey="categories"><AdminCategories /></PermissionGuard>} />
        <Route path="orders" element={<PermissionGuard moduleKey="orders"><AdminOrders /></PermissionGuard>} />
        <Route path="cancellation-flow" element={<PermissionGuard moduleKey="orders"><AdminCancellationFlowDemo /></PermissionGuard>} />
        {/* <Route path="coupons" element={<PermissionGuard moduleKey="coupons"><AdminCoupons /></PermissionGuard>} /> */}
        <Route path="customers" element={<PermissionGuard moduleKey="customers"><AdminCustomers /></PermissionGuard>} />
        <Route path="leads" element={<PermissionGuard moduleKey="leads"><AdminLeads /></PermissionGuard>} />
        <Route path="refunds" element={<PermissionGuard moduleKey="refunds"><AdminRefundDesk /></PermissionGuard>} />
        <Route path="refund-desk" element={<PermissionGuard moduleKey="refunds"><AdminRefundDesk /></PermissionGuard>} />
        <Route path="email-notifications" element={<PermissionGuard moduleKey="email-notifications"><AdminEmailNotifications /></PermissionGuard>} />
        <Route path="stock-notifications" element={<PermissionGuard moduleKey="stock-notifications"><AdminStockNotifications /></PermissionGuard>} />
        <Route path="reviews" element={<PermissionGuard moduleKey="reviews"><AdminReviews /></PermissionGuard>} />
        <Route path="faqs" element={<PermissionGuard moduleKey="faqs"><AdminFaqs /></PermissionGuard>} />
        <Route path="error-monitoring" element={<PermissionGuard moduleKey="error-monitoring"><AdminErrorMonitoring /></PermissionGuard>} />
        <Route path="analytics" element={<PermissionGuard moduleKey="analytics"><AdminAnalytics /></PermissionGuard>} />
        <Route path="settings" element={<PermissionGuard moduleKey="settings"><AdminSettings /></PermissionGuard>} />
        <Route path="subadmins" element={<PermissionGuard moduleKey="subadmins"><AdminSubAdmins /></PermissionGuard>} />

        {/* Edit Home page Admin Routes */}
        <Route path="modify-ui" element={<PermissionGuard moduleKey="modify-ui"><AdminHeroSection /></PermissionGuard>} />
        <Route path="modify-ui/hero" element={<PermissionGuard moduleKey="modify-ui"><AdminHeroSection /></PermissionGuard>} />
        <Route path="modify-ui/dual-campaign" element={<PermissionGuard moduleKey="modify-ui"><AdminDualCampaign /></PermissionGuard>} />
        <Route path="modify-ui/trending-gram" element={<PermissionGuard moduleKey="modify-ui"><AdminTrendingGram /></PermissionGuard>} />
        <Route path="modify-ui/fabric-video" element={<PermissionGuard moduleKey="modify-ui"><AdminFabricVideo /></PermissionGuard>} />
        <Route path="modify-ui/boutiques-concierge" element={<PermissionGuard moduleKey="modify-ui"><AdminBoutiquesConcierge /></PermissionGuard>} />

        <Route path="*" element={<AdminDashboard />} />

      </Route>

      {/* Customer Storefront Routes */}
      <Route path="/*" element={<StorefrontLayout />} />
    </Routes>
    </Suspense>
  );
}

export function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}

export default App;
