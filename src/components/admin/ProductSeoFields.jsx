import React from 'react';
import { Globe, Sparkles, Tag } from 'lucide-react';
import { normalizeUrlSlug, slugify } from '../../utils/productUrl';

/**
 * Reusable SEO metadata fieldset for Admin Product & Category modals.
 * Covers Meta Title (~60 chars), Meta Description (~150 chars),
 * Image Alt Text, URL Slug, and Description keyword guidance.
 */
export const ProductSeoFields = ({
  formData,
  setFormData,
  itemId = '',
  mode = 'product'
}) => {
  const isCategory = mode === 'category';
  const metaTitle = formData.metaTitle || '';
  const metaDescription = formData.metaDescription || '';
  const imageAlt = formData.imageAlt || '';
  const rawSlug = isCategory ? (formData.slug || '') : (formData.urlSlug || '');
  const cleanSlug = normalizeUrlSlug(rawSlug) || slugify(formData.name || '');

  const canonicalPreview = isCategory
    ? `https://houseofurvaah.com/category/${cleanSlug || 'collection-slug'}`
    : `https://houseofurvaah.com/product/${itemId || 'id'}/${cleanSlug || 'product-slug'}`;

  const titleLen = metaTitle.trim().length;
  const descLen = metaDescription.trim().length;

  const titleBadgeClass =
    titleLen === 0
      ? 'text-neutral-400 bg-neutral-100'
      : titleLen >= 40 && titleLen <= 65
        ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
        : 'text-amber-700 bg-amber-50 border border-amber-200';

  const descBadgeClass =
    descLen === 0
      ? 'text-neutral-400 bg-neutral-100'
      : descLen >= 110 && descLen <= 165
        ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
        : 'text-amber-700 bg-amber-50 border border-amber-200';

  const handleSlugAutoGenerate = () => {
    const generated = slugify(formData.name || '');
    if (!generated) return;
    setFormData((prev) => ({
      ...prev,
      ...(isCategory ? { slug: generated } : { urlSlug: generated })
    }));
  };

  return (
    <div className="space-y-4 p-4 rounded-xl border border-neutral-200/90 bg-neutral-50/70">
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-neutral-200/70 pb-2.5">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-neutral-700" />
          <h3 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
            SEO & Search Engine Metadata
          </h3>
        </div>
        <span className="text-[10px] font-semibold px-2 py-0.5 bg-neutral-900 text-white rounded">
          Google & Social Snippets
        </span>
      </div>

      {/* 1. Meta Title (~60 chars) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
            Meta Title <span className="text-[10px] text-neutral-400 font-normal normal-case">(~60 characters)</span>
          </label>
          <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${titleBadgeClass}`}>
            {titleLen} / 60 chars
          </span>
        </div>
        <input
          type="text"
          value={metaTitle}
          onChange={(e) => setFormData((prev) => ({ ...prev, metaTitle: e.target.value }))}
          placeholder={
            isCategory
              ? 'e.g. Festive Wear Collection | House of Urvaah'
              : 'e.g. Firoza Aqua Gold Embroidered Crop Top Sharara Set | House of Urvaah'
          }
          className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs font-sans text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-dark transition-all"
        />
      </div>

      {/* 2. Meta Description (~150 chars) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
            Meta Description <span className="text-[10px] text-neutral-400 font-normal normal-case">(~150 characters)</span>
          </label>
          <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${descBadgeClass}`}>
            {descLen} / 150 chars
          </span>
        </div>
        <textarea
          rows={2}
          value={metaDescription}
          onChange={(e) => setFormData((prev) => ({ ...prev, metaDescription: e.target.value }))}
          placeholder={
            isCategory
              ? 'e.g. Shop handcrafted festive wear, sharara sets, and embroidered silhouettes at House of Urvaah.'
              : 'e.g. Shop the Firoza hand-embroidered crop top sharara set with a bead-tassel dupatta. Lined, padded, with pockets. Sizes S to L or customised.'
          }
          className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs font-sans text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-dark transition-all resize-none"
        />
      </div>

      {/* 3. Image Alt Text */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
          Image Alt Text
        </label>
        <input
          type="text"
          value={imageAlt}
          onChange={(e) => setFormData((prev) => ({ ...prev, imageAlt: e.target.value }))}
          placeholder={
            isCategory
              ? 'e.g. Festive ethnic wear embroidered sharara and co-ord sets'
              : 'e.g. Aqua blue gold embroidered crop top sharara set with dupatta'
          }
          className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs font-sans text-brand-dark focus:outline-none focus:ring-1 focus:ring-brand-dark transition-all"
        />
        <p className="text-[11px] text-neutral-500">
          Used for product gallery images, cards, Open Graph social previews, and Google Image search.
        </p>
      </div>

      {/* 4. URL Slug */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider">
            URL Slug
          </label>
          <button
            type="button"
            onClick={handleSlugAutoGenerate}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-700 hover:text-black bg-white border border-neutral-200 hover:border-neutral-400 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>Auto-generate from name</span>
          </button>
        </div>
        <div className="flex items-center bg-white border border-neutral-200 rounded-xl overflow-hidden focus-within:ring-1 focus-within:ring-brand-dark">
          <span className="px-3 py-2.5 bg-neutral-100 text-neutral-500 text-xs font-mono border-r border-neutral-200 select-none">
            /
          </span>
          <input
            type="text"
            value={rawSlug}
            onChange={(e) => {
              const val = e.target.value;
              setFormData((prev) => ({
                ...prev,
                ...(isCategory ? { slug: val } : { urlSlug: val })
              }));
            }}
            onBlur={() => {
              const normalized = normalizeUrlSlug(rawSlug);
              if (rawSlug && normalized !== rawSlug) {
                setFormData((prev) => ({
                  ...prev,
                  ...(isCategory ? { slug: normalized } : { urlSlug: normalized })
                }));
              }
            }}
            placeholder={
              isCategory
                ? 'festive-wear'
                : 'firoza-aqua-gold-embroidered-crop-top-sharara-set'
            }
            className="flex-1 px-3 py-2.5 bg-white text-xs font-mono text-brand-dark focus:outline-none"
          />
        </div>
        <p className="text-[11px] text-neutral-500 font-mono truncate" title={canonicalPreview}>
          Canonical URL: <span className="text-neutral-800">{canonicalPreview}</span>
        </p>
      </div>

      {/* 5. Description SEO Best-Practice Reminder */}
      <div className="flex items-start gap-2 p-2.5 rounded-lg bg-white border border-neutral-200/80 text-[11px] text-neutral-600">
        <Tag className="w-3.5 h-3.5 text-neutral-500 shrink-0 mt-0.5" />
        <span>
          <strong className="text-neutral-800">Description SEO Tip:</strong> Use the primary keyword once in the first sentence and secondary keywords naturally further down. Avoid repeating the same phrase.
        </span>
      </div>
    </div>
  );
};

export default ProductSeoFields;
