/**
 * Technical SEO Product URL & Canonical Architecture
 * Provides deterministic mapping and dynamic resolution for SEO-friendly product URLs,
 * meta titles, meta descriptions, and descriptive image alt text.
 */

export const SEO_PRODUCT_MAPPINGS = {
  'bs-101': {
    id: 'bs-101',
    slug: 'mocha-brown-embroidered-co-ord-set',
    url: '/product/bs-101/mocha-brown-embroidered-co-ord-set',
    canonicalUrl: 'https://houseofurvaah.com/product/bs-101/mocha-brown-embroidered-co-ord-set',
    title: 'Mocha Brown Embroidered Co-Ord Set | House of Urvaah',
    description: 'Shop the Mocha Brown Embroidered Co-Ord Set at House of Urvaah. Handcrafted with intricate floral sequin embroidery, low tie-back silhouette, and potli trim.',
    imageAlt: 'Mocha brown floral embroidered crop top and mini skirt co-ord set with potli trim',
    keywords: 'mocha brown embroidered co-ord set, luxury co-ord sets, designer matching sets, house of urvaah, party wear'
  },
  'bs-102': {
    id: 'bs-102',
    slug: 'teal-embroidered-floral-co-ord-set',
    url: '/product/bs-102/teal-embroidered-floral-co-ord-set',
    canonicalUrl: 'https://houseofurvaah.com/product/bs-102/teal-embroidered-floral-co-ord-set',
    title: 'Teal Embroidered Floral Co-Ord Set | House of Urvaah',
    description: 'Discover the Teal Embroidered Floral Co-Ord Set by House of Urvaah. Halter-neck sequin top paired with potli-trimmed skirt in a fluid silk blend.',
    imageAlt: 'Teal floral embroidered halter-neck top and mini skirt co-ord set with sequin detailing',
    keywords: 'teal embroidered floral co-ord set, resort wear, beach vacation set, halter neck sequin set, house of urvaah'
  },
  'bs-104': {
    id: 'bs-104',
    slug: 'blush-pink-embroidered-floral-co-ord-set',
    url: '/product/bs-104/blush-pink-embroidered-floral-co-ord-set',
    canonicalUrl: 'https://houseofurvaah.com/product/bs-104/blush-pink-embroidered-floral-co-ord-set',
    title: 'Blush Pink Embroidered Floral Co-Ord Set | House of Urvaah',
    description: 'Explore the Blush Pink Embroidered Floral Co-Ord Set at House of Urvaah. Delicate sequin embroidery, flattering corset lace-up back, and signature potli finish.',
    imageAlt: 'Blush pink floral embroidered cap-sleeve top and mini skirt co-ord set',
    keywords: 'blush pink embroidered floral co-ord set, pastel co ord, corset lace up set, designer evening wear, house of urvaah'
  },
  'bs-103': {
    id: 'bs-103',
    slug: 'sage-bloom-embroidered-corset',
    url: '/product/bs-103/sage-bloom-embroidered-corset',
    canonicalUrl: 'https://houseofurvaah.com/product/bs-103/sage-bloom-embroidered-corset',
    title: 'Sage Bloom Embroidered Corset | House of Urvaah',
    description: 'Shop the Sage Bloom Embroidered Corset in raw tissue silk with antique golden zari and sequin work. Multi-way styling with padded boned structure.',
    imageAlt: 'Sage green raw tissue silk corset top with gold zari floral hand embroidery',
    keywords: 'sage bloom embroidered corset, raw tissue silk corset, zari work top, wear it two ways, luxury corset, house of urvaah'
  },
  '109': {
    id: '109',
    slug: 'ivory-heart-corset-kurti',
    url: '/product/109/ivory-heart-corset-kurti',
    canonicalUrl: 'https://houseofurvaah.com/product/109/ivory-heart-corset-kurti',
    title: 'Ivory Heart Corset Kurti | House of Urvaah',
    description: 'Shop the Ivory Heart Corset Kurti / Dress at House of Urvaah. Breathable cora cotton with heart butti embroidery, square lace neck, and wear-it-two-ways versatility.',
    imageAlt: 'Ivory cora cotton heart butti embroidered corset kurti dress with square lace neckline',
    keywords: 'ivory heart corset kurti, cora cotton kurti dress, wear it two ways, corset back kurti, designer cotton dress, house of urvaah'
  },
  '81': {
    id: '81',
    slug: 'firoza-aqua-gold-embroidered-crop-top-sharara-set',
    url: '/product/81/firoza-aqua-gold-embroidered-crop-top-sharara-set',
    canonicalUrl: 'https://houseofurvaah.com/product/81/firoza-aqua-gold-embroidered-crop-top-sharara-set',
    title: 'Firoza Aqua Gold Embroidered Crop Top Sharara Set | House of Urvaah',
    description: 'Shop the Firoza hand-embroidered crop top sharara set with a bead-tassel dupatta. Lined, padded, with pockets. Sizes S to L or customised.',
    imageAlt: 'Aqua blue gold embroidered crop top sharara set with dupatta',
    keywords: 'firoza aqua gold embroidered crop top sharara set, hand embroidered gharara set, sharara set with bead tassel dupatta, festive ethnic wear, house of urvaah'
  },
  '96': {
    id: '96',
    slug: 'sona-co-ord-set',
    url: '/product/96/sona-co-ord-set',
    canonicalUrl: 'https://houseofurvaah.com/product/96/sona-co-ord-set',
    title: 'Sona Ivory Tissue Gold Embroidered Co-Ord Set | House of Urvaah',
    description: 'Shop the Sona Co-Ord Set in ivory tissue with golden butti embroidery, beaded fringe halter corset top and matching mini skirt. Sizes XS to M.',
    imageAlt: 'Ivory tissue halter corset top and mini skirt co-ord set with golden beaded fringe',
    keywords: 'sona co-ord set, ivory tissue corset top mini skirt, gold embroidered co-ord set, party wear co-ord set, house of urvaah'
  }
};

/**
 * Generate a clean, SEO-friendly URL slug from string
 */
export const slugify = (text) => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\//g, '-') // Replace / with - (e.g. Kurti/Dress -> Kurti-Dress)
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with -
    .replace(/^-+|-+$/g, ''); // Trim hyphens
};

/**
 * Normalize an admin-entered URL slug (strips leading '/', '/product/:id/', spaces, special chars)
 */
export const normalizeUrlSlug = (slugInput) => {
  if (!slugInput) return '';
  const raw = String(slugInput).trim().replace(/^\/+|\/+$/g, '');
  if (!raw) return '';
  const parts = raw.split('/').filter(Boolean);
  const tail = parts[0] === 'product' && parts.length >= 2 ? parts[parts.length - 1] : parts[parts.length - 1];
  return slugify(tail);
};

const stripHtml = (html) => {
  if (!html) return '';
  return String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
};

const applyAdminSeoOverrides = (baseMapping, prodObj) => {
  if (!prodObj || typeof prodObj !== 'object') return baseMapping;

  const customSlug = normalizeUrlSlug(prodObj.urlSlug || prodObj.url_slug);
  const slug = customSlug || baseMapping.slug;
  const id = baseMapping.id;
  const url = slug ? `/product/${id}/${slug}` : `/product/${id}`;

  const customTitle = (prodObj.metaTitle || prodObj.meta_title || '').trim();
  const customDesc = (prodObj.metaDescription || prodObj.meta_description || '').trim();
  const customAlt = (prodObj.imageAlt || prodObj.image_alt || '').trim();

  return {
    ...baseMapping,
    slug,
    url,
    canonicalUrl: `https://houseofurvaah.com${url}`,
    title: customTitle || baseMapping.title,
    description: customDesc || baseMapping.description,
    imageAlt: customAlt || baseMapping.imageAlt
  };
};

/**
 * Resolve canonical product metadata from product object, id, slug, or old URL path
 */
export const resolveProductCanonical = (productOrId) => {
  if (!productOrId) return null;

  // Extract raw string representation
  let rawStr = '';
  let prodName = '';
  let prodObj = null;

  if (typeof productOrId === 'object') {
    prodObj = productOrId;
    rawStr = String(productOrId.id || productOrId.product_id || productOrId._id || '');
    prodName = String(productOrId.name || productOrId.title || '');
  } else {
    rawStr = String(productOrId).trim();
  }

  // Handle case where a full path like '/product/bs-101' was passed
  if (rawStr.startsWith('/product/')) {
    const parts = rawStr.replace('/product/', '').split('/').filter(Boolean);
    if (parts.length > 0) {
      rawStr = parts[0];
    }
  }

  const cleanId = rawStr.toLowerCase().replace(/^\/+|\/+$/g, '').trim();
  const upperName = prodName.toUpperCase();
  const customSlug = prodObj ? normalizeUrlSlug(prodObj.urlSlug || prodObj.url_slug) : '';

  // 1. Match Mocha Brown (bs-101)
  if (
    cleanId === 'bs-101' || cleanId === '101' || cleanId === '105' || cleanId === 'prod-101' || cleanId === 'prod-105' ||
    cleanId === 'mocha-brown-embroidered-co-ord-set' ||
    upperName.includes('MOCHA BROWN') || upperName.includes('CHESTNUT BLOOM')
  ) {
    return applyAdminSeoOverrides(SEO_PRODUCT_MAPPINGS['bs-101'], prodObj);
  }

  // 2. Match Teal Embroidered (bs-102)
  if (
    cleanId === 'bs-102' || cleanId === '102' ||
    cleanId === 'teal-embroidered-floral-co-ord-set' ||
    upperName.includes('TEAL EMBROIDERED') || upperName.includes('OCEAN BLOOM')
  ) {
    return applyAdminSeoOverrides(SEO_PRODUCT_MAPPINGS['bs-102'], prodObj);
  }

  // 3. Match Blush Pink (bs-104)
  if (
    cleanId === 'bs-104' || cleanId === '104' ||
    cleanId === 'blush-pink-embroidered-floral-co-ord-set' ||
    upperName.includes('BLUSH PINK') || upperName.includes('ROSEWOOD BLOOM')
  ) {
    return applyAdminSeoOverrides(SEO_PRODUCT_MAPPINGS['bs-104'], prodObj);
  }

  // 4. Match Sage Bloom Corset (bs-103)
  if (
    cleanId === 'bs-103' || cleanId === '103' || cleanId === '106' || cleanId === 'prod-102' || cleanId === 'bs-106' ||
    cleanId === 'sage-bloom-embroidered-corset' ||
    upperName.includes('SAGE BLOOM') || upperName.includes('GILDED MIST') || upperName.includes('PEACH BLOOM CORSET')
  ) {
    return applyAdminSeoOverrides(SEO_PRODUCT_MAPPINGS['bs-103'], prodObj);
  }

  // 5. Match Ivory Heart Corset Kurti (109)
  if (
    cleanId === '109' || cleanId === 'bs-105' || cleanId === 'prod-109' || cleanId === 'bs-109' ||
    cleanId === 'ivory-heart-corset-kurti' ||
    upperName.includes('IVORY HEART') || upperName.includes('CORA COTTON')
  ) {
    return applyAdminSeoOverrides(SEO_PRODUCT_MAPPINGS['109'], prodObj);
  }

  // 6. Match Firoza Aqua Gold Hand-Embroidered Gharara / Crop Top Sharara Set (81)
  if (
    cleanId === '81' ||
    cleanId === 'firoza-aqua-gold-embroidered-crop-top-sharara-set' ||
    cleanId === 'firoza-aqua-gold-hand-embroidered-gharara-set' ||
    upperName.includes('FIROZA')
  ) {
    return applyAdminSeoOverrides(SEO_PRODUCT_MAPPINGS['81'], prodObj);
  }

  // 7. Match Sona Co-Ord Set (96)
  if (
    cleanId === '96' ||
    cleanId === 'sona-co-ord-set' ||
    upperName.includes('SONA CO-ORD') ||
    upperName === 'SONA'
  ) {
    return applyAdminSeoOverrides(SEO_PRODUCT_MAPPINGS['96'], prodObj);
  }

  // Dynamic fallback for any other catalog product (supports admin SEO fields)
  const canonicalId = cleanId || 'garment';
  const slug = customSlug || slugify(prodName || 'luxury-atelier-piece');
  const path = slug ? `/product/${canonicalId}/${slug}` : `/product/${canonicalId}`;

  const adminMetaTitle = prodObj ? (prodObj.metaTitle || prodObj.meta_title || '').trim() : '';
  const adminMetaDesc = prodObj ? (prodObj.metaDescription || prodObj.meta_description || '').trim() : '';
  const adminImageAlt = prodObj ? (prodObj.imageAlt || prodObj.image_alt || '').trim() : '';
  const plainDesc = prodObj ? (prodObj.shortDescription || stripHtml(prodObj.description)).slice(0, 160) : '';

  return {
    id: canonicalId,
    slug: slug,
    url: path,
    canonicalUrl: `https://houseofurvaah.com${path}`,
    title: adminMetaTitle || (prodName ? `${prodName} | House of Urvaah` : 'House of Urvaah | Official Online Store'),
    description: adminMetaDesc || plainDesc || 'Shop luxury architectural tailoring and couture silhouettes at House of Urvaah.',
    imageAlt: adminImageAlt || prodName || 'House of Urvaah luxury garment',
    keywords: prodName ? `${prodName}, luxury fashion, House of Urvaah` : 'luxury fashion, House of Urvaah'
  };
};

/**
 * Returns the SEO image alt text for a product, falling back cleanly to canonical mapping or product name.
 */
export const getProductImageAlt = (productOrId, fallbackLabel = 'House of Urvaah luxury garment') => {
  if (!productOrId) return fallbackLabel;
  if (typeof productOrId === 'object') {
    const explicitAlt = (productOrId.imageAlt || productOrId.image_alt || '').trim();
    if (explicitAlt) return explicitAlt;
  }
  const canonical = resolveProductCanonical(productOrId);
  if (canonical?.imageAlt) return canonical.imageAlt;
  if (typeof productOrId === 'object') {
    return (productOrId.name || productOrId.title || fallbackLabel).trim();
  }
  return fallbackLabel;
};

/**
 * Returns the SEO-friendly URL for a product, optionally appending search params / hash
 */
export const getProductUrl = (productOrId, extraQueryOrHash = '') => {
  const canonical = resolveProductCanonical(productOrId);
  const base = canonical ? canonical.url : '/';

  if (!extraQueryOrHash) return base;

  const prefix = extraQueryOrHash.startsWith('?') || extraQueryOrHash.startsWith('#') ? '' : '?';
  return `${base}${prefix}${extraQueryOrHash}`;
};
