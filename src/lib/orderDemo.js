/**
 * TEMPORARY CLIENT-DEMO OVERLAY: order lifecycle scenarios (local only, sample data).
 *
 * Active only when ALL of these hold:
 *   - the Vite dev server is running (import.meta.env.DEV), never a production build;
 *   - VITE_ORDER_DEMO_MODE=true;
 *   - the page is served from localhost;
 *   - a customer (not admin) session belongs to DEMO_EMAIL: checked against the stored session
 *     and confirmed once per sign-in with GET /api/users/profile.
 *
 * While active, for that account only:
 *   - real orders are still read from the API (GET only); up to nine of them are shown as sample
 *     lifecycle stages in lifecycle sequence, oldest order first (see SCENARIOS); the demo list is shown in
 *     that sequence. IDs, items, images, quantities, prices, dates and payment methods are kept;
 *   - order actions on those orders (cancel, return, exchange, address, refund bank details) and cart
 *     writes (reorder) are answered here and never sent;
 *   - every other write request is refused, so nothing reaches the database, Razorpay, Shiprocket
 *     or notification services;
 *   - shipment tracking for the sample orders is generated here (marked DEMO TRACKING).
 *
 * Switch off: remove VITE_ORDER_DEMO_MODE (or set it to false). Nothing is stored on the server.
 * Reset the sample actions: run houOrderDemo.reset() in the browser console.
 */

const DEMO_EMAIL = 'mr.aniketmali21@gmail.com';
const STORE_KEY = 'urvaah_order_demo_v4';
const OLD_STORE_KEYS = ['urvaah_order_demo_v1', 'urvaah_order_demo_v2', 'urvaah_order_demo_v3'];
const VERIFIED_KEY = 'urvaah_order_demo_verified';

// Lifecycle sequence, shown top to bottom; assigned oldest order first
const SCENARIOS = [
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancel_requested',
  'cancelled_refunded',
  'return_requested',
  'returned_refunded',
];

const SCENARIO_LABELS = {
  confirmed: 'Order Confirmed',
  processing: 'Processing / Preparing for Dispatch',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancel_requested: 'Cancellation Requested',
  cancelled_refunded: 'Cancelled & Refunded',
  return_requested: 'Return Requested',
  returned_refunded: 'Returned & Refunded',
};

const PRE_DISPATCH = ['confirmed', 'processing', 'cancel_requested', 'shipped', 'out_for_delivery'];

// Status-related fields cleared before a scenario is applied, so real values never mix with sample ones
const RESET_FIELDS = {
  original_status: null, originalStatus: null,
  cancel_reason: null, cancelReason: null,
  rejection_reason: null, rejectionReason: null,
  return_reason: null, returnReason: null,
  return_type: null, returnType: null,
  return_request_at: null,
  return_rejection_reason: null,
  return_qc_status: null,
  replacement_size: null, replacementSize: null,
  replacement_order_number: null, replacementOrderNumber: null,
  replacement_order_id: null, replacementOrderId: null,
  refund_status: null, refundStatus: null,
  refund_txn_id: null, refundTxnId: null,
  refunded_at: null,
  delivered_at: null, deliveredAt: null,
  shipped_at: null,
  is_product_received: false, isProductReceived: false,
  logistics_status: null, logisticsStatus: null,
  shipment_status: null, shipmentStatus: null,
  tracking_number: null, trackingNumber: null,
  courier_name: null,
};

const HOUR = 3600 * 1000;
const lastSeen = new Map(); // order key -> last overlaid order

const readJSON = (storage, key) => {
  try {
    return JSON.parse(storage.getItem(key) || 'null');
  } catch (e) {
    return null;
  }
};

const loadStore = () => {
  try {
    OLD_STORE_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch (e) {}
  const s = readJSON(localStorage, STORE_KEY) || {};
  return {
    anchor: s.anchor || Date.now(),
    assignments: s.assignments || {},
    patches: s.patches || {},
    keys: s.keys || {},
    // Product details (name, image, price) seen on this account's own orders, used for sample line items
    itemPool: Array.isArray(s.itemPool) ? s.itemPool : [],
  };
};

const saveStore = (st) => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(st));
  } catch (e) {}
};

const keyOf = (o) => String(o?.order_number || o?.orderNumber || o?.id || '');
const tokenTag = (t) => `${t.length}:${t.slice(-16)}`;
const isCod = (o) => /cod|cash/i.test(String(o?.payment_method || o?.paymentMethod || o?.payment_type || o?.paymentType || ''));

const decodeJwt = (token) => {
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4)));
  } catch (e) {
    return null;
  }
};

// ---------------------------------------------------------------------------
// Activation
// ---------------------------------------------------------------------------

const localEligible = (endpoint = '') => {
  if (!import.meta.env.DEV || import.meta.env.PROD || import.meta.env.VITE_ORDER_DEMO_MODE !== 'true') return null;
  if (typeof window === 'undefined') return null;
  if (!['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) return null;
  if (window.location.pathname.startsWith('/admin') || String(endpoint).includes('/admin')) return null;
  const token = localStorage.getItem('urvaah_token');
  if (!token || token === 'null' || token === 'undefined') return null;
  const user = readJSON(localStorage, 'urvaah_user');
  if (String(user?.email || '').trim().toLowerCase() !== DEMO_EMAIL) return null;
  const jwt = decodeJwt(token);
  const jwtEmail = String(jwt?.email || jwt?.emailid || '').trim().toLowerCase();
  if (jwtEmail && jwtEmail !== DEMO_EMAIL) return null;
  return token;
};

const isVerifiedSync = () => {
  const token = localEligible();
  return Boolean(token) && sessionStorage.getItem(VERIFIED_KEY) === tokenTag(token);
};

let pendingVerify = null;
const verifyAccount = async (request) => {
  const token = localEligible();
  if (!token) return false;
  if (sessionStorage.getItem(VERIFIED_KEY) === tokenTag(token)) return true;
  if (!pendingVerify) {
    pendingVerify = request('/api/users/profile')
      .then((res) => String(res?.user?.email || res?.data?.email || res?.email || '').trim().toLowerCase() === DEMO_EMAIL)
      .catch(() => false)
      .finally(() => {
        pendingVerify = null;
      });
  }
  const ok = await pendingVerify;
  if (ok) {
    sessionStorage.setItem(VERIFIED_KEY, tokenTag(token));
    console.info('[orderDemo] Demo mode active for the verified demo account. Orders show SAMPLE data; writes stay local.');
  }
  return ok;
};

const showBadge = (on) => {
  if (typeof document === 'undefined') return;
  let el = document.getElementById('hou-order-demo-badge');
  if (!on) {
    el?.remove();
    return;
  }
  if (el) return;
  el = document.createElement('div');
  el.id = 'hou-order-demo-badge';
  el.setAttribute('role', 'status');
  el.className = 'fixed bottom-3 left-3 z-[70] px-3 py-1.5 rounded-full border bg-amber-50 text-amber-900 border-amber-300 shadow-sm text-[10px] font-sans font-bold tracking-[0.14em] uppercase pointer-events-none';
  el.textContent = 'Order demo · sample data · local only';
  document.body.appendChild(el);
};

const isActive = async (endpoint, request) => {
  const ok = Boolean(localEligible(endpoint)) && (await verifyAccount(request));
  showBadge(ok);
  return ok;
};

// ---------------------------------------------------------------------------
// Scenario assignment and overlay
// ---------------------------------------------------------------------------

const ensureAssignments = (orders) => {
  const st = loadStore();
  if (Object.keys(st.assignments).length === 0 && orders.length > 0) {
    // The nine most recent orders, arranged oldest → newest
    const sorted = [...orders]
      .sort((a, b) => new Date(b.created_at || b.createddate || 0) - new Date(a.created_at || a.createddate || 0))
      .slice(0, SCENARIOS.length)
      .reverse();
    sorted.forEach((o, i) => {
      st.assignments[keyOf(o)] = SCENARIOS[i];
    });
    // A refund after cancelling needs a prepaid order: swap with a prepaid pre-dispatch order if needed
    const byKey = Object.fromEntries(sorted.map((o) => [keyOf(o), o]));
    const cancelledKey = Object.keys(st.assignments).find((k) => st.assignments[k] === 'cancelled_refunded');
    if (cancelledKey && isCod(byKey[cancelledKey])) {
      const swapKey = sorted.map(keyOf).find((k) => PRE_DISPATCH.includes(st.assignments[k]) && !isCod(byKey[k]));
      if (swapKey) {
        [st.assignments[cancelledKey], st.assignments[swapKey]] = [st.assignments[swapKey], st.assignments[cancelledKey]];
      }
    }
    // The Out for Delivery sample includes a cancelled & refunded piece, which needs a prepaid order:
    // swap with a prepaid forward-journey order if needed (display order is unchanged)
    const ofdKey = Object.keys(st.assignments).find((k) => st.assignments[k] === 'out_for_delivery');
    if (ofdKey && isCod(byKey[ofdKey])) {
      const prepaidKey = sorted.map(keyOf).find((k) => ['confirmed', 'processing', 'shipped', 'delivered'].includes(st.assignments[k]) && !isCod(byKey[k]));
      if (prepaidKey) {
        [st.assignments[ofdKey], st.assignments[prepaidKey]] = [st.assignments[prepaidKey], st.assignments[ofdKey]];
      }
    }
    st.anchor = Date.now();
    console.info('[orderDemo] Sample scenarios assigned:');
    console.table(sorted.map((o) => ({ order: keyOf(o), scenario: SCENARIO_LABELS[st.assignments[keyOf(o)]] })));
  }
  // Remember the products on this account's orders (details only) for the multi-item samples
  const seen = new Set(st.itemPool.map(productKey));
  orders.forEach((o) => {
    (Array.isArray(o.items) ? o.items : []).forEach((it) => {
      const pk = productKey(it);
      if (!pk || seen.has(pk) || st.itemPool.length >= 12) return;
      seen.add(pk);
      st.itemPool.push(productDetails(it));
    });
  });
  orders.forEach((o) => {
    const k = keyOf(o);
    if (!st.assignments[k]) return;
    st.keys[k] = k;
    if (o.id) st.keys[String(o.id)] = k;
  });
  saveStore(st);
};

const resolveKey = (ref) => {
  if (!ref) return null;
  const st = loadStore();
  const r = String(ref);
  return st.keys[r] || (st.assignments[r] ? r : null);
};

const sampleAwb = (k) => `SAMPLE-AWB-${(String(k).replace(/\D/g, '') || '0').slice(-8).padStart(8, '0')}`;

const buildScenario = (sc, o, anchor) => {
  const created = new Date(o.created_at || o.createddate || anchor - 7 * 24 * HOUR).getTime();
  const span = Math.max(anchor - created, 2 * HOUR);
  const at = (frac) => new Date(created + span * frac).toISOString();
  const recent = (hoursAgo) => new Date(Math.max(created + HOUR, anchor - hoursAgo * HOUR)).toISOString();
  const total = Number(o.total || o.total_amount || o.grandTotal || 0);
  const paid = isCod(o) ? 'Pending' : 'Paid';
  const shipping = { tracking_number: sampleAwb(keyOf(o)), courier_name: 'Sample Courier (demo)' };
  const refund = {
    refund_status: 'Completed',
    refund_txn_id: `SAMPLE-RFND-${(keyOf(o).replace(/\D/g, '') || '0').slice(-6)}`,
    refund_eligible_amount: total,
    // The order views show the refund through refund_status; the payment itself stays "Paid"
    payment_status: 'Paid',
    paymentStatus: 'Paid',
  };
  const forward = (status, extra = {}) => ({
    order: { status, payment_status: paid, paymentStatus: paid, ...extra },
    item: () => ({ status }),
  });

  switch (sc) {
    case 'confirmed':
      return forward('Confirmed');
    case 'processing':
      return forward('Processing');
    case 'shipped':
      // Two products, both shipped together (item shipment_status is the same, so no item badges)
      return {
        ...forward('Shipped', { ...shipping, shipped_at: at(0.5), logistics_status: 'In Transit', shipment_status: 'In Transit' }),
        itemCount: 2,
        item: () => ({ status: 'Shipped', shipment_status: 'Shipped' }),
      };
    case 'out_for_delivery':
      // Three products: 1 out for delivery, 2 shipped, 3 cancelled before dispatch and refunded
      return {
        ...forward('Out for Delivery', { ...shipping, shipped_at: at(0.4), logistics_status: 'Out for Delivery', shipment_status: 'Out for Delivery' }),
        itemCount: 3,
        item: (it, i, all) => {
          if (i === all.length - 1) {
            const amount = Number(it.price || 0) * (Number(it.quantity) || 1);
            return {
              status: 'Cancelled',
              shipment_status: null,
              cancel_reason: 'No longer needed (sample)',
              ...(isCod(o) ? {} : { refund_status: 'Completed', refund_amount: amount, refunded_at: at(0.35) }),
            };
          }
          return i === 1 ? { status: 'Shipped', shipment_status: 'Shipped' } : { status: 'Out for Delivery', shipment_status: 'Out for Delivery' };
        },
      };
    case 'delivered': {
      const deliveredAt = recent(48);
      return {
        order: {
          status: 'Delivered', original_status: 'Delivered', ...shipping,
          shipped_at: at(0.3), delivered_at: deliveredAt, deliveredAt, is_product_received: true, isProductReceived: true,
          logistics_status: 'Delivered', shipment_status: 'Delivered', payment_status: 'Paid', paymentStatus: 'Paid',
        },
        item: () => ({ status: 'Delivered' }),
      };
    }
    case 'cancel_requested':
      return {
        order: { status: 'Cancellation Requested', cancel_reason: 'Ordered the wrong size (sample)', payment_status: paid, paymentStatus: paid },
        item: () => ({ status: 'Cancellation Requested' }),
      };
    case 'cancelled_refunded':
      return {
        order: { status: 'Cancelled', cancel_reason: 'Changed my mind (sample)', refunded_at: at(0.6), ...refund },
        item: () => ({ status: 'Cancelled' }),
      };
    case 'return_requested': {
      const deliveredAt = recent(72);
      return {
        order: {
          status: 'Return Requested', original_status: 'Delivered', ...shipping,
          shipped_at: at(0.3), delivered_at: deliveredAt, deliveredAt, is_product_received: true, isProductReceived: true,
          return_type: 'Return', returnType: 'Return', return_request_at: recent(20),
          return_reason: 'The fit was not right (sample)', returnReason: 'The fit was not right (sample)',
          refund_eligible_amount: total, payment_status: 'Paid', paymentStatus: 'Paid',
        },
        item: () => ({ status: 'Return Requested', return_action: 'return' }),
      };
    }
    case 'returned_refunded': {
      const deliveredAt = at(0.45);
      return {
        order: {
          status: 'Returned', original_status: 'Delivered', ...shipping,
          shipped_at: at(0.3), delivered_at: deliveredAt, deliveredAt, is_product_received: true, isProductReceived: true,
          return_type: 'Return', returnType: 'Return', return_request_at: at(0.6),
          return_reason: 'Colour differed from the photos (sample)', returnReason: 'Colour differed from the photos (sample)',
          logistics_status: 'Received at House of Urvaah', refunded_at: at(0.9), ...refund,
        },
        item: () => ({ status: 'Refunded', return_action: 'return' }),
      };
    }
    default:
      return { order: {}, item: () => ({}) };
  }
};

// ---------------------------------------------------------------------------
// Multi-item samples: pad an order with products from this account's own orders
// ---------------------------------------------------------------------------

const productKey = (it) => String(it?.product_id || it?.productId || (it?.product && (it.product.id || it.product.product_id)) || it?.name || '');

const productDetails = (it) => ({
  product_id: it.product_id || it.productId || (it.product && (it.product.id || it.product.product_id)) || null,
  name: it.name || it.product_name || it.title || null,
  price: Number(it.price || it.unit_price || 0),
  image: it.image || it.image_url || (it.product && it.product.image) || null,
  image_url: it.image_url || it.image || null,
  size: it.size || it.selectedSize || null,
  ...(it.product ? { product: it.product } : {}),
});

const itemSum = (items) => items.reduce((s, it) => s + Number(it.price || it.unit_price || 0) * (Number(it.quantity) || 1), 0);

/** The order's items, padded to `count` with sample products, and totals that match them. */
const sampleItems = (o, count, pool, k) => {
  const own = Array.isArray(o.items) ? o.items : [];
  if (!count || own.length >= count) return { items: own, totals: {} };
  const used = new Set(own.map(productKey));
  const candidates = pool.filter((p) => !used.has(productKey(p)));
  const fallback = own.length ? own.map(productDetails) : pool;
  const extra = [];
  for (let i = 0; own.length + extra.length < count && (candidates.length || fallback.length); i++) {
    const src = candidates[i] || fallback[i % fallback.length];
    if (!src) break;
    extra.push({ ...productDetails(src), id: `sample-${k}-${own.length + extra.length + 1}`, quantity: 1, is_demo_sample_item: true });
  }
  const items = [...own, ...extra];
  // Keep any shipping / tax / discount difference of the real order, recompute the item amounts
  const ownSum = itemSum(own);
  const ownTotal = Number(o.total || o.total_amount || o.grandTotal || 0);
  const charges = ownTotal > 0 && ownSum > 0 ? ownTotal - ownSum : 0;
  const subtotal = itemSum(items);
  const total = Math.max(0, subtotal + charges);
  return {
    items,
    totals: {
      subtotal,
      total,
      total_amount: total,
      ...(o.grandTotal !== undefined ? { grandTotal: total } : {}),
      ...(o.original_total !== undefined && o.original_total !== null ? { original_total: total } : {}),
    },
  };
};

const itemMatches = (it, ids) => {
  if (!ids || ids.length === 0) return true;
  return [it.id, it._id, it.product_id, it.productId, it.order_item_id].filter(Boolean).map(String).some((v) => ids.includes(v));
};

const overlayOrder = (o) => {
  if (!o || typeof o !== 'object') return o;
  const st = loadStore();
  const k = keyOf(o);
  const sc = st.assignments[k];
  if (!sc) return o;
  const { order, item, itemCount } = buildScenario(sc, o, st.anchor);
  const { itemStatus, itemReturnAction, itemIds, itemActions, ...orderPatch } = st.patches[k] || {};
  const { items: baseItems, totals } = sampleItems(o, itemCount, st.itemPool, k);
  const items = Array.isArray(baseItems)
    ? baseItems.map((it, i, all) => {
        let next = { ...it, return_action: null, cancel_reason: null, return_reason: null, ...item(it, i, all) };
        const id = String(it.id || it.product_id || '');
        if (itemActions && itemActions[id]) {
          next = { ...next, ...itemActions[id] };
        } else if (itemStatus && itemMatches(it, itemIds)) {
          next = { ...next, status: itemStatus, ...(itemReturnAction ? { return_action: itemReturnAction } : {}) };
        }
        return next;
      })
    : o.items;
  const out = { ...o, ...totals, ...RESET_FIELDS, ...order, ...orderPatch, items, is_demo_sample: true, demo_scenario: SCENARIO_LABELS[sc] };
  lastSeen.set(k, out);
  // Tracking lookups may use the sample AWB or the order view's TRK- fallback
  const digits = k.replace(/\D/g, '').slice(-6);
  st.keys[sampleAwb(k)] = k;
  if (digits) st.keys[`TRK-${digits}`] = k;
  saveStore(st);
  return out;
};

// ---------------------------------------------------------------------------
// Simulated order actions
// ---------------------------------------------------------------------------

const parseBody = (body) => {
  if (!body || typeof body !== 'string') return {};
  try {
    return JSON.parse(body) || {};
  } catch (e) {
    return {};
  }
};

const simulateAction = (k, action, body) => {
  const st = loadStore();
  const p = { ...(st.patches[k] || {}) };
  const now = new Date().toISOString();
  const bank = body.bankDetails || body;
  const bankFields = bank && (bank.accountNumber || bank.refund_bank_account)
    ? {
        refund_bank_account: bank.accountNumber || bank.refund_bank_account,
        refund_ifsc_code: bank.ifscCode || bank.refund_ifsc_code || null,
        refund_holder_name: bank.holderName || bank.refund_holder_name || null,
      }
    : {};

  if (action === 'cancel') {
    const target = body.status || 'Cancellation Requested';
    const isReturn = /return/i.test(target) || body.type === 'Return';
    Object.assign(p, bankFields, {
      status: target,
      cancel_reason: isReturn ? null : body.cancelReason || 'Cancellation requested (sample)',
      ...(isReturn ? { return_type: 'Return', return_reason: body.cancelReason || 'Return requested (sample)', return_request_at: now } : {}),
      itemStatus: target,
      itemReturnAction: isReturn ? 'return' : null,
      itemIds: Array.isArray(body.itemIds) && body.itemIds.length ? body.itemIds.map(String) : null,
    });
  } else if (action === 'return' || action === 'replace') {
    const isReplace = action === 'replace';
    const status = isReplace ? 'Replacement Request Processing' : 'Return Requested';
    Object.assign(p, bankFields, {
      status,
      return_type: isReplace ? 'Replacement' : 'Return',
      return_reason: body.cancelReason || body.reason || (isReplace ? 'Exchange requested (sample)' : 'Return requested (sample)'),
      return_request_at: now,
      ...(isReplace ? { replacement_size: body.replacementSize || body.size || null } : {}),
      itemStatus: status,
      itemReturnAction: isReplace ? 'replace' : 'return',
      itemIds: null,
    });
  } else if (action === 'return-request') {
    const items = Array.isArray(body.items) ? body.items : [];
    const kind = (a) => (/replac|exchang/i.test(a || '') ? 'replace' : /return/i.test(a || '') ? 'return' : null);
    const hasReturn = items.some((i) => kind(i.action) === 'return') || /^return$/i.test(body.type || '');
    const hasReplace = items.some((i) => kind(i.action) === 'replace') || /replac|exchang/i.test(body.type || '');
    const status = hasReturn && hasReplace ? 'Return & Replacement Processing' : hasReplace ? 'Replacement Request Processing' : 'Return Requested';
    const itemActions = {};
    items.forEach((i) => {
      const kd = kind(i.action);
      if (!kd) return;
      itemActions[String(i.id || i.product_id)] = {
        status: kd === 'replace' ? 'Replacement Request Processing' : 'Return Requested',
        return_action: kd,
      };
    });
    Object.assign(p, bankFields, {
      status,
      return_type: hasReturn && hasReplace ? 'Return & Replacement' : hasReplace ? 'Replacement' : 'Return',
      return_reason: body.reason || 'Return requested (sample)',
      return_request_at: now,
      itemActions: Object.keys(itemActions).length ? itemActions : null,
      itemStatus: Object.keys(itemActions).length ? null : status,
      itemReturnAction: hasReplace && !hasReturn ? 'replace' : 'return',
      itemIds: null,
    });
  } else if (action === 'address') {
    const address = { name: body.name, phone: body.phone, street: body.street, city: body.city, state: body.state, pincode: body.pincode, country: 'INDIA' };
    Object.assign(p, { shipping_address: address, shippingAddress: address });
  } else if (action === 'bank-details') {
    Object.assign(p, bankFields);
  }

  st.patches[k] = p;
  saveStore(st);
  const base = lastSeen.get(k);
  const data = base ? overlayOrder(base) : { order_number: k, ...p };
  return { success: true, demo: true, message: 'Sample request recorded locally (order demo mode: nothing was sent).', data, order: data };
};

// ---------------------------------------------------------------------------
// Entry points
// ---------------------------------------------------------------------------

/** Called by apiClient for every customer request while the demo flag is on. */
export const handleOrderDemoRequest = async (endpoint, options, request) => {
  if (!(await isActive(endpoint, request))) return request(endpoint, options);

  const method = String(options?.method || 'GET').toUpperCase();
  const path = String(endpoint).split('?')[0];

  if (method === 'GET') {
    if (path === '/api/orders/my-orders') {
      const res = await request(endpoint, options);
      if (res && res.success && Array.isArray(res.data)) {
        ensureAssignments(res.data);
        // Demo orders in lifecycle sequence (top to bottom), any other orders after them in their usual order
        const st = loadStore();
        const rank = (o) => {
          const i = SCENARIOS.indexOf(st.assignments[keyOf(o)]);
          return i === -1 ? SCENARIOS.length : i;
        };
        const data = res.data
          .map((o, i) => ({ o: overlayOrder(o), r: rank(o), i }))
          .sort((a, b) => a.r - b.r || a.i - b.i)
          .map(({ o }) => o);
        return { ...res, data };
      }
      return res;
    }
    if (/^\/api\/orders\/[^/]+$/.test(path)) {
      // Opened straight from a link: assign the scenarios from the order list first (read-only GET)
      if (Object.keys(loadStore().assignments).length === 0) {
        try {
          const list = await request('/api/orders/my-orders', { method: 'GET' });
          if (list && list.success && Array.isArray(list.data)) ensureAssignments(list.data);
        } catch (e) {}
      }
      const res = await request(endpoint, options);
      if (res && (res.data || res.order)) {
        return { ...res, ...(res.data ? { data: overlayOrder(res.data) } : {}), ...(res.order ? { order: overlayOrder(res.order) } : {}) };
      }
      return res;
    }
    return request(endpoint, options);
  }

  // Signing in or out keeps working
  if (/^\/api\/auth\//.test(path) || /logout/i.test(path)) return request(endpoint, options);

  const action = path.match(/^\/api\/orders\/([^/]+)\/(cancel|return|replace|return-request|address|bank-details)$/);
  if (action) {
    const k = resolveKey(decodeURIComponent(action[1]));
    if (k) return simulateAction(k, action[2], parseBody(options?.body));
  }

  // Bag writes (reorder, quantity changes) stay in this browser
  if (/^\/api\/cart(\/|$)/.test(path)) {
    return { success: true, demo: true, data: [], message: 'Bag updated locally (order demo mode).' };
  }

  const err = new Error('This action is turned off in order demo mode (sample data, nothing is saved).');
  err.status = 403;
  err.demo = true;
  throw err;
};

/** Sample tracking for a demo order, or null when the lookup is not a demo order. */
export const demoTrackingFor = (lookup, isReturn = false) => {
  if (!isVerifiedSync()) return null;
  const k = resolveKey(lookup);
  if (!k) return null;
  const o = lastSeen.get(k) || { order_number: k };
  const status = String(o.status || '').toLowerCase();
  const addr = o.shipping_address || o.shippingAddress || {};
  const destination = [addr.city, addr.state].filter(Boolean).join(', ') || 'Customer address';
  const origin = 'Mumbai, Maharashtra (sample)';
  const fmt = (iso) => new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const shippedAt = o.shipped_at ? new Date(o.shipped_at).getTime() : Date.now() - 24 * HOUR;
  const scans = [];
  let current = 'AWAITING DISPATCH';

  const isForwardShipped = ['shipped', 'out for delivery', 'delivered', 'return requested', 'returned'].includes(status) ||
    status.includes('return') || status.includes('replace') || Boolean(o.delivered_at);
  if (/cancel/.test(status)) {
    current = 'CANCELLED BEFORE DISPATCH';
    scans.push({ activity: 'Order cancelled before dispatch (sample)', location: origin, date: fmt(o.created_at || Date.now()) });
  } else if (!isForwardShipped) {
    scans.push({ activity: 'Order received, preparing for dispatch (sample)', location: origin, date: fmt(o.created_at || Date.now()) });
  } else {
    scans.push({ activity: 'Shipment manifested (sample)', location: origin, date: fmt(shippedAt - 6 * HOUR) });
    scans.push({ activity: 'Picked up by courier (sample)', location: origin, date: fmt(shippedAt) });
    scans.push({ activity: 'In transit to destination hub (sample)', location: 'Pune Hub (sample)', date: fmt(shippedAt + 10 * HOUR) });
    current = 'IN TRANSIT';
    if (status === 'out for delivery' || o.delivered_at) {
      scans.push({ activity: 'Out for delivery (sample)', location: destination, date: fmt(o.delivered_at ? new Date(o.delivered_at).getTime() - 5 * HOUR : Date.now() - 2 * HOUR) });
      current = 'OUT FOR DELIVERY';
    }
    if (o.delivered_at) {
      scans.push({ activity: 'Delivered to customer (sample)', location: destination, date: fmt(o.delivered_at) });
      current = 'DELIVERED';
    }
  }

  const tracking_data = {
    awb_code: o.tracking_number || sampleAwb(k),
    courier_name: 'Sample Courier (demo)',
    current_status: current,
    origin,
    destination,
    scans: scans.reverse(),
    is_demo: true,
    is_return: Boolean(isReturn),
  };
  return { success: true, is_demo: true, mode: 'demo', tracking_data };
};

/** Local pincode check while the demo is active, so viewing sample orders never queries the courier. */
export const demoServiceability = () => {
  if (!isVerifiedSync()) return null;
  return { success: true, available: true, minDays: 2, maxDays: 4, zone: 'DOMESTIC', data: { available_courier_companies: [] }, is_demo: true };
};

/** Realtime database events for demo orders are ignored so they do not replace the sample state. */
export const isDemoOrderRow = (row) => {
  if (!row || !isVerifiedSync()) return false;
  return Boolean(resolveKey(row.order_number || row.orderNumber) || resolveKey(row.id));
};

if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.houOrderDemo = {
    reset() {
      localStorage.removeItem(STORE_KEY);
      window.location.reload();
    },
    assignments() {
      const st = loadStore();
      return Object.fromEntries(Object.entries(st.assignments).map(([k, v]) => [k, SCENARIO_LABELS[v]]));
    },
  };
}
