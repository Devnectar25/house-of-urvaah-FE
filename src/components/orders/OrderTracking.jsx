import React from 'react';
import { Check, Package, Truck, PackageCheck, ShoppingBag, Clock, X, RotateCcw, IndianRupee } from 'lucide-react';

// Shared order tracking visuals for Account → Order History and the Order Details page.
// Presentation only: callers decide the stage from the order's real status.

const fmtShort = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const FORWARD_STEPS = [
  { key: 'placed', label: 'Confirmed', Icon: ShoppingBag },
  { key: 'shipped', label: 'Shipped', Icon: Package },
  { key: 'out', label: 'Out for delivery', Icon: Truck },
  { key: 'delivered', label: 'Delivered', Icon: PackageCheck },
];

/**
 * One rail of evenly spaced stages. Each cell draws the half-lines either side of its circle,
 * so the line always passes through the centre of every circle.
 * steps: [{ key, label, Icon, node, lineIn, caption, date, current }]
 *   node: done | current | upcoming | pending | danger | neutral (circle style)
 *   active: the stage in progress gets a soft pulse ring (never completed or upcoming stages)
 *   milestone: an intermediate delivery stage (not Delivered); themes may colour it apart from delivery / refund success
 *   lineIn: done | pending | danger | neutral | upcoming (line arriving at this stage)
 */
// The first and last circles sit a fixed distance (--hou-track-edge, wider in wide panels) from the edges, with the
// stages spread evenly between them: negative margins widen the list so each equal column still
// centres its circle, label and date.
const StageRail = ({ steps, className = '', label }) => (
  <div className={`hou-track-rail ${className}`}>
  <ol
    className="hou-track-list grid"
    style={{
      gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
      gridTemplateRows: 'repeat(3, auto)',
      marginInline: steps.length > 1 ? `calc(var(--hou-track-edge) - (100% - 2 * var(--hou-track-edge)) / ${2 * (steps.length - 1)})` : undefined,
    }}
    aria-label={label}
  >
    {steps.map((s, i) => {
      const next = steps[i + 1];
      const Icon = s.Icon;
      // End stages only get as much width as the space beside their circle, so long labels wrap there.
      const edgeCap = i === 0 || !next ? ' max-w-[calc(2*var(--hou-track-edge)+1rem)]' : '';
      return (
        // Each stage spans the rail's shared rows (circle, label, details), so every
        // row lines up across stages even when a label wraps or a stage has no date.
        <li
          key={s.key || s.label}
          className="grid justify-items-center text-center min-w-0"
          style={{ gridRow: 'span 3', gridTemplateRows: 'subgrid' }}
          aria-current={s.current ? 'step' : undefined}
        >
          <div className="row-start-1 flex items-center w-full">
            <span aria-hidden="true" className={`h-[3px] flex-1 ${i === 0 ? 'invisible' : `hou-track-line hou-track-line--${s.lineIn}${s.milestone && s.lineIn === 'done' ? ' hou-track-line--milestone' : ''}`}`} />
            <span className={`hou-track-node hou-track-node--${s.node}${s.milestone && s.node === 'done' ? ' hou-track-node--milestone' : ''}${s.active ? ' hou-track-node--pulse' : ''} w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0`}>
              <Icon className={`w-[18px] h-[18px] sm:w-5 sm:h-5 ${s.node === 'done' ? 'stroke-[2.6]' : 'stroke-[2]'}`} />
            </span>
            <span aria-hidden="true" className={`h-[3px] flex-1 ${!next ? 'invisible' : `hou-track-line hou-track-line--${next.lineIn}${next.milestone && next.lineIn === 'done' ? ' hou-track-line--milestone' : ''}`}`} />
          </div>
          <span className={`row-start-2 self-start w-full${edgeCap} hou-track-label--${s.node} mt-1.5 px-1 text-[11px] sm:text-xs font-sans font-medium leading-tight break-words`}>
            {s.label}
          </span>
          {(s.caption || s.date) && (
            <span className={`row-start-3 self-start w-full${edgeCap} mt-0.5 px-1 flex flex-col items-center gap-0.5 text-[10px] sm:text-[11px] font-sans leading-tight`}>
              {s.date && <span className="text-neutral-500 tabular-nums">{s.date}</span>}
              {s.caption && <span className="hou-track-caption font-medium">{s.caption}</span>}
            </span>
          )}
        </li>
      );
    })}
  </ol>
  </div>
);

/**
 * Forward journey: Confirmed → Shipped → Out for delivery → Delivered.
 * stage: 1–4, the furthest stage reached. complete: the order is delivered (every stage done).
 * dates: [placed, shipped, outForDelivery, delivered] raw dates, shown under reached stages when present.
 * caption: short text under the current stage (e.g. "Preparing for dispatch").
 */
export const OrderProgressTracker = ({ stage = 1, complete = false, dates = [], caption = '', placedLabel, className = '' }) => {
  const reached = complete ? FORWARD_STEPS.length : stage;
  const steps = FORWARD_STEPS.map((s, i) => {
    const n = i + 1;
    const isDone = complete || n < stage;
    const isCurrent = !complete && n === stage;
    return {
      key: s.key,
      label: i === 0 && placedLabel ? placedLabel : s.label,
      Icon: isDone ? Check : s.Icon,
      node: isDone ? 'done' : isCurrent ? 'current' : 'upcoming',
      lineIn: n <= reached ? 'done' : 'upcoming',
      current: isCurrent,
      active: isCurrent,
      // Once delivered the whole journey reads as success (green); before that, passed stages are milestones
      milestone: !complete && s.key !== 'delivered',
      caption: isCurrent ? caption : '',
      date: isDone || isCurrent ? fmtShort(dates[i]) : null,
    };
  });
  const currentLabel = complete ? 'Delivered' : steps[stage - 1]?.label;
  return <StageRail steps={steps} className={className} label={`Order progress: ${currentLabel}`} />;
};

const journeyIcon = (s) => {
  const l = String(s.label || '').toLowerCase();
  if (s.reached && s.tone === 'success') return Check;
  if (l.includes('refund')) return IndianRupee;
  if (l.includes('request')) return Clock;
  if (l.includes('cancel')) return X;
  if (/return|picked|pickup|received/.test(l)) return RotateCcw;
  return Package;
};

/**
 * Exception journey (cancellation or return) on the same rail as the delivery tracker.
 * steps: [{ label, tone: 'pending' | 'danger' | 'info' | 'neutral' | 'success' | 'transit', reached: boolean, date? }]
 */
export const OrderStatusJourney = ({ steps = [], className = '' }) => {
  const toneOf = (t) => (t === 'info' || t === 'transit' ? 'neutral' : t);
  const lastReached = steps.reduce((acc, s, i) => (s.reached ? i : acc), -1);
  const rail = steps.map((s, i) => ({
    key: s.label,
    label: s.label.charAt(0) + s.label.slice(1).toLowerCase(),
    Icon: journeyIcon(s),
    node: s.reached ? (s.tone === 'success' ? 'done' : toneOf(s.tone)) : 'upcoming',
    lineIn: s.reached ? (s.tone === 'success' ? 'done' : toneOf(s.tone)) : 'upcoming',
    current: i === lastReached,
    // A finished journey (its last stage reached) has nothing in progress, so nothing pulses
    active: i === lastReached && lastReached < steps.length - 1 && !(s.tone === 'success'),
    date: s.reached ? fmtShort(s.date) : null,
  }));
  const current = steps[lastReached];
  return <StageRail steps={rail} className={className} label={current ? `Status: ${current.label}` : 'Status'} />;
};

// ---------------------------------------------------------------------------
// Item-level status (multi-item orders). Uses only the status data stored on each item;
// an item without its own status follows the order's journey (returns null).
// ---------------------------------------------------------------------------

const low = (v) => String(v || '').trim().toLowerCase();

const isItemRefundDone = (item) =>
  low(item?.status) === 'refunded' || ['completed', 'refunded', 'success'].includes(low(item?.refund_status));

/**
 * { kind, label, tone, ... } for an item with its own status, or null when it follows the order.
 * kind: cancel | return | replace | declined | kept. tone: a hou-status--* name.
 * flaggedOrder: some pieces of this order were flagged for return / exchange.
 */
export const getItemStatusInfo = (item, { flaggedOrder = false } = {}) => {
  const st = low(item?.status);
  const act = low(item?.return_action);
  const refundDone = isItemRefundDone(item);
  if (st === 'cancellation requested' || st === 'cancel_requested') {
    return { kind: 'cancel', step: 'requested', label: 'Cancellation Requested', tone: 'pending' };
  }
  if (st === 'cancelled' || st === 'canceled' || st === 'cancel_approved') {
    return { kind: 'cancel', step: 'cancelled', label: refundDone ? 'Cancelled & Refunded' : 'Cancelled', tone: 'danger', refundDone };
  }
  if (st === 'return qc rejected') {
    return { kind: 'declined', label: 'Return Not Accepted', tone: 'danger', note: 'The returned piece did not pass inspection.' };
  }
  if (st === 'delivered' && /^request declined:/i.test(item?.cancel_reason || '')) {
    const reason = item.cancel_reason.replace(/^request declined:\s*/i, '');
    return { kind: 'declined', label: 'Request Declined', tone: 'danger', note: reason ? `Reason: ${reason}` : '' };
  }
  if (act === 'replace' || /replace|exchange/.test(st)) {
    const done = st === 'replaced';
    return { kind: 'replace', label: done ? 'Replaced' : /request/.test(st) ? 'Exchange Requested' : 'Exchange in Progress', tone: done ? 'success' : 'pending' };
  }
  if (act === 'return' || /return/.test(st) || st === 'refunded' || st.startsWith('received at') || st.startsWith('in transit to')) {
    const returned = st === 'returned' || st === 'refunded';
    const mid = st.startsWith('received at') ? 'Received by us'
      : st === 'return collected' || st.startsWith('in transit to') ? 'Picked up'
      : st === 'return approved' ? 'Pickup scheduled'
      : null;
    return {
      kind: 'return', returned, mid, refundDone: returned && refundDone,
      label: returned ? (refundDone ? 'Returned & Refunded' : 'Returned') : mid || 'Return Requested',
      tone: returned ? (refundDone ? 'success' : 'neutral') : 'pending',
    };
  }
  if (act === 'keep' || (flaggedOrder && !act)) return { kind: 'kept', label: 'Kept • Delivered', tone: 'success' };
  // Forward journey of a single piece, only when the item carries its own shipment status
  // (the order's status is used otherwise; item statuses are never guessed)
  const ship = low(item?.shipment_status);
  if (ship) {
    if (ship.includes('out for delivery')) return { kind: 'forward', stage: 3, label: 'Out for Delivery', tone: 'transit', caption: 'Arriving today' };
    if (ship.includes('delivered')) return { kind: 'forward', stage: 4, label: 'Delivered', tone: 'success' };
    if (/shipped|transit|dispatched/.test(ship)) return { kind: 'forward', stage: 2, label: 'Shipped', tone: 'transit', caption: 'In transit' };
    if (/process|pack/.test(ship)) return { kind: 'forward', stage: 1, label: 'Processing', tone: 'pending', caption: 'Preparing for dispatch' };
    if (/confirm|placed|pending/.test(ship)) return { kind: 'forward', stage: 1, label: 'Confirmed', tone: 'info', caption: '' };
  }
  return null;
};

/** Status info for every item, and whether the items' statuses differ within the order. */
export const getOrderItemStatuses = (items = []) => {
  const list = Array.isArray(items) ? items : [];
  const flaggedOrder = list.some((i) => ['return', 'replace'].includes(low(i?.return_action)));
  const infos = list.map((it) => getItemStatusInfo(it, { flaggedOrder }));
  const keys = new Set(infos.map((i) => (i ? i.label : '__order')));
  const isMixed = list.length > 1 && keys.size > 1;
  // Default selection: the first piece still on its normal journey, then any piece not cancelled
  let defaultIndex = infos.findIndex((i) => !i || i.kind === 'forward');
  if (defaultIndex === -1) defaultIndex = infos.findIndex((i) => i.kind !== 'cancel');
  if (defaultIndex === -1) defaultIndex = 0;
  return { infos, isMixed, defaultIndex };
};

/** Chips for an item's cancellation / return journey (null for other kinds). */
export const getItemJourneySteps = (info, item, { online = true } = {}) => {
  if (!info) return null;
  if (info.kind === 'cancel') {
    if (info.step === 'requested') {
      return [
        { label: 'Cancellation Requested', tone: 'pending', reached: true },
        { label: 'Cancelled', tone: 'danger', reached: false },
        ...(online ? [{ label: 'Refund Completed', tone: 'success', reached: false }] : []),
      ];
    }
    return [
      ...(item?.cancel_reason && !/rejected|declined/i.test(item.cancel_reason) ? [{ label: 'Cancellation Requested', tone: 'pending', reached: true }] : []),
      { label: 'Cancelled', tone: 'danger', reached: true },
      ...(online
        ? [info.refundDone
            ? { label: 'Refund Completed', tone: 'success', reached: true, date: item?.refunded_at }
            : { label: 'Refund Processing', tone: 'pending', reached: true }]
        : []),
    ];
  }
  if (info.kind === 'return') {
    return [
      { label: 'Return Requested', tone: 'pending', reached: true, date: item?.return_request_at },
      ...(info.mid ? [{ label: info.mid, tone: 'neutral', reached: true }] : []),
      { label: 'Returned', tone: 'neutral', reached: info.returned },
      { label: 'Refund Completed', tone: 'success', reached: Boolean(info.refundDone), date: item?.refunded_at },
    ];
  }
  return null;
};

export default OrderProgressTracker;
