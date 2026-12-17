import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Search, Sparkles } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { useCart } from '../context/CartContext';

const POPULAR_CATEGORIES = [
  { label: 'Co-Ord Sets', to: '/co-ord-sets' },
  { label: 'Corset Tops', to: '/corset-tops' },
  { label: 'Kurtis & Dresses', to: '/kurtis-and-dresses' },
  { label: 'Festive Wear', to: '/festive-wear' },
  { label: 'New Arrivals', to: '/new-arrivals' },
  { label: 'All Collections', to: '/collections' },
];

export const NotFound = ({
  title = '404 — Page Not Found | House of Urvaah',
  heading = 'Oops! Page Not Found',
  message = "The page you're looking for may have been moved, renamed, or is no longer available.",
}) => {
  const navigate = useNavigate();
  const { setIsSearchOpen } = useCart();

  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate('/');
  };

  return (
    <main className="w-full min-h-[75vh] bg-white flex items-center justify-center px-4 sm:px-6 pt-28 sm:pt-32 pb-16 sm:pb-20 font-serif text-brand-dark">
      <SEOHead
        title={title}
        description="The requested page could not be found on House of Urvaah."
        noindex={true}
        omitCanonical={true}
        schema={null}
      />

      <section
        aria-labelledby="not-found-heading"
        className="w-full max-w-2xl bg-white border border-ui-card-border rounded-xl shadow-editorial overflow-hidden text-center"
      >
        {/* Top Powder-Blue Header Band */}
        <div className="bg-brand-powder-blue-tint border-b border-ui-inner-border px-6 sm:px-10 py-8 sm:py-10">
          <span className="inline-block text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.25em] uppercase text-ui-nav-active mb-2">
            House of Urvaah
          </span>
          <div className="text-6xl sm:text-7xl md:text-8xl font-bold tracking-[0.12em] text-brand-dark leading-none">
            404
          </div>
        </div>

        {/* Main Content */}
        <div className="px-6 sm:px-10 py-8 sm:py-10 space-y-6">
          <div className="space-y-2.5 max-w-lg mx-auto">
            <h1
              id="not-found-heading"
              className="text-xl sm:text-2xl font-semibold tracking-[0.12em] uppercase text-brand-dark"
            >
              {heading}
            </h1>
            <p className="text-xs sm:text-sm font-sans text-neutral-600 leading-relaxed">
              {message}
            </p>
          </div>

          {/* Primary & Secondary Navigation Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-ui-cta hover:bg-ui-cta-hover text-ui-cta-text text-xs font-sans font-semibold tracking-[0.18em] uppercase px-6 py-3 transition-colors"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Back to Home</span>
            </Link>

            <button
              type="button"
              onClick={handleGoBack}
              className="no-global-hover inline-flex items-center justify-center gap-2 rounded-lg bg-white hover:bg-brand-powder-blue-soft text-brand-dark border border-ui-inner-border hover:border-ui-accent-border text-xs font-sans font-semibold tracking-[0.16em] uppercase px-5 py-3 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Go Back</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="no-global-hover inline-flex items-center justify-center gap-2 rounded-lg bg-white hover:bg-brand-powder-blue-soft text-brand-dark border border-ui-inner-border hover:border-ui-accent-border text-xs font-sans font-semibold tracking-[0.16em] uppercase px-5 py-3 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span>Search Catalog</span>
            </button>
          </div>

          {/* Crawlable Category Navigation */}
          <div className="bg-brand-powder-blue-soft/60 border border-ui-inner-border rounded-lg p-4 sm:p-5 text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.2em] uppercase text-ui-nav-active">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Explore Our Collections</span>
            </div>
            <nav aria-label="Popular collections" className="flex flex-wrap items-center justify-center gap-2">
              {POPULAR_CATEGORIES.map((cat) => (
                <Link
                  key={cat.to}
                  to={cat.to}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-ui-inner-border hover:border-ui-accent-border hover:bg-brand-powder-blue-soft text-[11px] sm:text-xs font-sans font-medium text-neutral-800 hover:text-ui-nav-active transition-colors"
                >
                  {cat.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </section>
    </main>
  );
};

export default NotFound;
