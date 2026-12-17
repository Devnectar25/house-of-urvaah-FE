import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Search,
  HelpCircle,
  X,
  Loader2
} from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { apiClient } from '../lib/apiClient';

// Initial baseline FAQs for instantaneous zero-wait rendering
const INITIAL_FAQS = [
  {
    id: 8,
    question: "What materials and craftsmanship techniques are used in your collections?",
    answer: "Our pieces are handcrafted using premium mulberry silks, French laces, fine satins, and artisanal hand-embroidery created in collaboration with master Indian artisans.",
    category: "Design & Craftsmanship",
    display_order: 1
  },
  {
    id: 9,
    question: "How should I care for my House of Urvaah luxury garments?",
    answer: "Given the delicate fabrics and intricate handwork, we strongly advise professional dry cleaning only. Store corsets and evening wear in our breathable cotton garment bags away from direct sunlight.",
    category: "Design & Craftsmanship",
    display_order: 2
  },
  {
    id: 1,
    question: "How long will it take to receive my House of Urvaah order?",
    answer: "Standard domestic delivery arrives within 3–5 business days. Express boutique shipping takes 1–2 business days. For bespoke or made-to-measure couture pieces, craftsmanship requires 7–14 business days before dispatch.",
    category: "Orders & Shipping",
    display_order: 1
  },
  {
    id: 2,
    question: "How can I track my shipment?",
    answer: "Once your order leaves our store, you will receive an SMS and email notification with an exclusive courier tracking link. You can also view live tracking updates via your Account page or by querying Urvaah Bot.",
    category: "Orders & Shipping",
    display_order: 2
  },
  {
    id: 3,
    question: "Do you offer international worldwide shipping?",
    answer: "Yes, House of Urvaah ships internationally via DHL Express. Delivery typically takes 5–8 business days depending on destination customs clearance.",
    category: "Orders & Shipping",
    display_order: 3
  },
  {
    id: 10,
    question: "Which payment methods are accepted?",
    answer: "We accept all major Credit/Debit Cards (Visa, MasterCard, Amex), UPI (Google Pay, PhonePe, Paytm), Net Banking, and Cash on Delivery (COD) for eligible domestic pin codes.",
    category: "Payments & Security",
    display_order: 1
  },
  {
    id: 11,
    question: "Is my online payment transaction secure?",
    answer: "All transactions are encrypted with 256-bit SSL protocols and processed through RBI-approved, PCI-DSS Level 1 compliant payment gateways. We never store your sensitive card or banking credentials.",
    category: "Payments & Security",
    display_order: 2
  },
  {
    id: 7,
    question: "How do I initiate a return or exchange?",
    answer: "You can initiate an exchange or return directly through your Account under \"My Orders\", or contact our Customer Care team. Our courier partner will arrange a doorstep inspection and reverse pickup.",
    category: "Returns & Exchanges",
    display_order: 2
  }
];

const INITIAL_CATEGORIES = [
  'All',
  'Design & Craftsmanship',
  'Orders & Shipping',
  'Payments & Security',
  'Returns & Exchanges'
];

// Module-level in-memory cache to persist across client-side router navigations
let cachedFaqsList = null;
let cachedCategoriesList = null;

export const Faqs = () => {
  const [faqs, setFaqs] = useState(() => cachedFaqsList || INITIAL_FAQS);
  const [categories, setCategories] = useState(() => cachedCategoriesList || INITIAL_CATEGORIES);
  const [activeCategory, setActiveCategory] = useState('All');
  const [faqSearch, setFaqSearch] = useState('');
  const [expandedId, setExpandedId] = useState(() => (cachedFaqsList?.[0]?.id || 8));
  const [isLoadingFaqs, setIsLoadingFaqs] = useState(false);
  const [faqError, setFaqError] = useState(null);

  const fetchFAQs = async () => {
    try {
      const res = await apiClient('/api/faqs');
      if (res?.success) {
        const list = Array.isArray(res.all) ? res.all : (Array.isArray(res.data) ? res.data : []);
        if (list.length > 0) {
          cachedFaqsList = list;
          setFaqs(list);

          const rawCats = Array.isArray(res.categories) && res.categories.length > 0
            ? res.categories
            : Array.from(new Set(list.map((item) => item.category).filter(Boolean)));

          const derived = ['All', ...rawCats];
          cachedCategoriesList = derived;
          setCategories(derived);

          setExpandedId((prev) => (prev === null ? list[0].id : prev));
        }
      }
    } catch (err) {
      console.warn('Background sync of FAQs notice:', err.message);
      if (!cachedFaqsList && faqs.length === 0) {
        setFaqError(err.message || 'Unable to load FAQs');
        setIsLoadingFaqs(false);
      }
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    fetchFAQs();
  }, []);

  const toggleAccordion = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === 'All' || faq.category === activeCategory;

    const matchesSearch =
      !faqSearch.trim() ||
      faq.question?.toLowerCase().includes(faqSearch.toLowerCase()) ||
      faq.answer?.toLowerCase().includes(faqSearch.toLowerCase()) ||
      faq.category?.toLowerCase().includes(faqSearch.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full max-w-full min-h-screen bg-white text-brand-dark font-serif pt-24 pb-12 md:pt-32 md:pb-16 overflow-x-hidden select-none">
      <SEOHead
        title="FAQs | House of Urvaah — Frequently Asked Questions"
        description="Browse frequently asked questions regarding House of Urvaah collections, sizing, deliveries, payments, and returns."
        keywords="House of Urvaah FAQs, frequently asked questions, sizing, shipping, returns, customer care"
      />

      <section id="faqs" className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center flex flex-col items-center mb-8 sm:mb-10"
        >
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-serif font-normal tracking-wider uppercase text-brand-dark">
            FREQUENTLY ASKED QUESTIONS
          </h1>
        </motion.div>

        {/* Search & Category Filter Header */}
        <div className="max-w-4xl mx-auto mb-10 space-y-6">
          <div className="relative max-w-xl mx-auto">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              placeholder="Search frequently asked questions..."
              className="w-full pl-11 pr-10 py-3 bg-brand-powder-blue-soft border border-neutral-300 rounded-full text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-ui-focus transition-colors"
            />
            {faqSearch && (
              <button
                onClick={() => setFaqSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black p-1"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {categories.length > 1 && (
            <div className="flex items-center justify-center gap-2 flex-wrap text-xs">
              {categories.map((cat) => {
                const isSelected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full font-serif uppercase tracking-wider text-[11px] transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-ui-selected-bg text-black border-ui-selected font-semibold shadow-xs'
                        : 'bg-brand-powder-blue-soft text-neutral-700 border-neutral-200/90 hover:bg-ui-selected-bg hover:border-ui-selected hover:text-black'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* FAQ Accordion Body */}
        <div className="max-w-4xl mx-auto">
          {isLoadingFaqs ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-neutral-400">
              <Loader2 className="w-7 h-7 animate-spin text-neutral-800" />
              <p className="text-xs uppercase tracking-widest font-serif">Retrieving FAQs...</p>
            </div>
          ) : faqError ? (
            <div className="py-12 px-6 text-center bg-brand-powder-blue-soft border border-neutral-200 rounded-lg">
              <p className="text-xs text-neutral-700 mb-3">{faqError}</p>
              <button
                onClick={fetchFAQs}
                className="px-4 py-2 bg-ui-cta text-ui-cta-text text-xs font-serif uppercase tracking-wider rounded-none hover:bg-ui-cta-hover"
              >
                Retry
              </button>
            </div>
          ) : filteredFaqs.length === 0 ? (
            <div className="py-16 text-center bg-brand-powder-blue-soft border border-neutral-200 rounded-lg p-8">
              <HelpCircle className="w-8 h-8 text-neutral-400 mx-auto mb-3" />
              <h3 className="text-sm font-serif uppercase tracking-wider text-neutral-900 font-semibold mb-1">
                No matching questions found
              </h3>
              <p className="text-xs text-neutral-600 mb-4 max-w-sm mx-auto">
                {faqSearch
                  ? `No FAQs matched "${faqSearch}". Try searching for another keyword or view all categories.`
                  : 'There are currently no published questions in this category.'}
              </p>
              {faqSearch && (
                <button
                  onClick={() => setFaqSearch('')}
                  className="px-4 py-2 bg-ui-cta text-ui-cta-text text-xs uppercase tracking-wider hover:bg-ui-cta-hover"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {filteredFaqs.map((faq, index) => {
                const isOpen = expandedId === faq.id;
                return (
                  <motion.div
                    key={faq.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.03 }}
                    className="group"
                  >
                    <button
                      onClick={() => toggleAccordion(faq.id)}
                      className="w-full py-5 sm:py-6 flex items-start justify-between gap-4 text-left cursor-pointer transition-colors hover:text-black focus:outline-none"
                      aria-expanded={isOpen}
                    >
                      <div className="space-y-1.5 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-serif uppercase tracking-widest text-neutral-500 font-semibold">
                            {faq.category || 'General'}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-serif font-medium text-neutral-950 tracking-wide leading-snug no-underline group-hover:text-neutral-800 transition-colors">
                          {faq.question}
                        </h3>
                      </div>
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all duration-300 mt-1 ${
                          isOpen
                            ? 'bg-ui-selected-bg border-ui-selected text-ui-selected-control rotate-180'
                            : 'bg-neutral-50 border-neutral-200 text-neutral-600 group-hover:border-ui-selected'
                        }`}
                      >
                        <ChevronDown className="w-3.5 h-3.5 stroke-[2]" />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-6 pt-1 text-xs sm:text-sm font-serif font-light text-neutral-700 leading-relaxed pr-6 sm:pr-12">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Faqs;
