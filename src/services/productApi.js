import { apiFetch } from './api';

/**
 * Product & Category API Service for House of Urvaah
 * Unpacks backend `{ success: true, data: [...] }` envelopes for seamless frontend consumption.
 */
export const productApi = {
  /**
   * Fetch all products (optional filters: category, search, page, limit)
   */
  async getProducts(params = {}) {
    const query = new URLSearchParams();
    if (params.category) query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    if (params.active !== undefined) query.append('active', params.active);
    if (params.occasion) query.append('occasion', params.occasion);
    if (params.tag) query.append('tag', params.tag);
    if (params.fabric) query.append('fabric', params.fabric);
    if (params.fabric_slug) query.append('fabric_slug', params.fabric_slug);
    if (params.fabricSlug) query.append('fabric_slug', params.fabricSlug);

    const queryString = query.toString();
    const endpoint = `/api/products${queryString ? `?${queryString}` : ''}`;
    const res = await apiFetch(endpoint);
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.data?.data)) return res.data.data;
    if (Array.isArray(res)) return res;
    return res?.data || res || [];
  },

  /**
   * Fetch featured / best seller products
   */
  async getFeaturedProducts(params = {}) {
    const query = new URLSearchParams();
    if (params.recentlyViewed) query.append('recentlyViewed', Array.isArray(params.recentlyViewed) ? params.recentlyViewed.join(',') : params.recentlyViewed);
    if (params.cart) query.append('cart', Array.isArray(params.cart) ? params.cart.join(',') : params.cart);
    if (params.wishlist) query.append('wishlist', Array.isArray(params.wishlist) ? params.wishlist.join(',') : params.wishlist);
    if (params.userId) query.append('userId', params.userId);
    const qs = query.toString();
    const res = await apiFetch(`/api/products/featured${qs ? `?${qs}` : ''}`);
    return res?.data || res || [];
  },

  /**
   * Fetch recommendations (7-tier pipeline: wishlist, admin-recommended, recently viewed, cart, best sellers, etc.)
   */
  async getRecommendations(params = {}) {
    const query = new URLSearchParams();
    if (params.recentlyViewed) query.append('recentlyViewed', Array.isArray(params.recentlyViewed) ? params.recentlyViewed.join(',') : params.recentlyViewed);
    if (params.cart) query.append('cart', Array.isArray(params.cart) ? params.cart.join(',') : params.cart);
    if (params.userId) query.append('userId', params.userId);
    if (params.limit) query.append('limit', params.limit);

    const queryString = query.toString();
    const endpoint = `/api/products/recommendations${queryString ? `?${queryString}` : ''}`;
    const res = await apiFetch(endpoint);
    return res?.data || res || [];
  },

  /**
   * Fetch single product by ID or style code
   */
  async getProductById(id) {
    const res = await apiFetch(`/api/products/${id}`);
    return res?.data || res || null;
  },

  /**
   * Fetch product categories
   */
  async getCategories() {
    const res = await apiFetch('/api/categories');
    return res?.data || res || [];
  },

  /**
   * Fetch related products
   */
  async getRelatedProducts(id, category = '', limit = 16) {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (limit) params.append('limit', String(limit));
    const endpoint = `/api/products/${id}/related${params.toString() ? `?${params.toString()}` : ''}`;
    const res = await apiFetch(endpoint);
    return res?.data || res || [];
  }
};

export default productApi;
