# House of Urvaah — Brand & Theme Guide

## 1. Brand

| Item | Value |
|---|---|
| Brand name | **House of Urvaah** |
| Positioning | Luxury Indian womenswear: editorial and minimal; black and white with a Powder Blue accent |
| Primary logo | `public/assets/logo2.png` (rendered by `src/components/common/Logo.jsx`, alt "House of Urvaah") |
| Verified logo colours | **Black** lettering ("house of" script + "URVAAH" display serif) on **white**, with a faint soft-grey drop shadow. No other colours |
| Other logo files | `public/assets/brand-logo.png`, `public/assets/brand-logo.jpg`, `public/assets/logo.png` |

Logos are image assets. Never recolour them with CSS.

### Brand principle

> **Black and White establish the brand identity. Powder Blue provides a distinctive supporting accent. Functional colours communicate meaning.**

- Identity: Black `#000000`, White `#FFFFFF`, Charcoal `#111111` (primary text), Dark Grey `#525252` (body text, `neutral-600`), Neutral Grey `#737373` (secondary text, `neutral-500`), Light Grey `#E5E5E5` (borders and dividers, `neutral-200`).
- Accent: the Powder Blue family, used for shopping actions, selection, focus, active navigation, link hovers and a few highlighted panels.
- Meaning: Green (success), Error Red (errors), Amber (warnings), Gold (ratings), Carpet Red (promotions), Red 700 (wishlist hearts and Shopping Bag checkboxes).
- Avoid both extremes: an all black-and-white interface and an all Powder Blue one. Keep generous white space, white product cards and black headings.

## 2. Typography

| Role | Font | Where defined |
|---|---|---|
| UI, body, headings (`font-sans`, `font-serif`) | Roboto, system fallbacks | `tailwind.config.js` → `fontFamily` |
| Admin panel (`font-admin`) | Roboto | `tailwind.config.js` |
| Script accent (`.font-parfumerie`, `font-script`) | Parfumerie Script Text | `src/index.css` + `public/fonts/` |
| Display serif accent (`.font-le-jour`) | Italiana / Le Jour Serif | `src/index.css` + `public/fonts/` |

Typography is not part of the colour theme. Do not change it while changing colours.

## 3. Single source of truth for colour

> **`src/styles/brand-theme.css`** is the only file where colour values live.

- It is imported at the top of `src/index.css`.
- `tailwind.config.js` holds **no HEX values**. It maps Tailwind class names to the CSS variables (`--hou-*`) through `color-mix()`, so opacity modifiers like `bg-black/50` keep working.
- Existing class names (`bg-black`, `text-neutral-500`, `border-rose-200` and so on) are unchanged. They now resolve to the variables in `brand-theme.css`.

### How to change the theme

1. Open `src/styles/brand-theme.css`.
2. Change the HEX value of the token, for example `--hou-brand-dark: #111111;`.
3. Save and refresh. Every class and global rule that uses the token updates.

HEX changes in `brand-theme.css` hot-reload. **After editing `tailwind.config.js` (for example mapping a new token), restart the dev server (`npm run dev`).** Until you do, the new classes are not generated and those elements show no colour.

**Scope of a change**

| You edit | What changes |
|---|---|
| A palette token (layers A–C), e.g. `--hou-neutral-900` | Every element using that colour class site-wide |
| A semantic alias (layer D), e.g. `--hou-color-btn-primary-hover-bg` | Only the places that consume that alias (global CSS rules, SweetAlert dialogs, `ui-*` classes) |

To re-colour a single role (for example only primary buttons) without affecting other uses of the same palette colour, point the component at a `ui-*` class or `--hou-color-*` alias first.

## 4. Token reference

### Official brand palette

**Black `#000000` and White `#FFFFFF` are the dominant brand colours.** Logo, header, headings, main backgrounds and the footer layout stay black and white. Powder Blue and the functional colours are used selectively.

**Powder Blue accent family**

| Name | HEX | Token | Used for |
|---|---|---|---|
| Soft Powder Blue | `#F0F8FA` | `--hou-brand-powder-blue-soft` | Highlighted panels: order summary, shopping bag header, Fabric section, Overall Rating and Rating Distribution cards |
| Light Powder Blue | `#E2F2F6` | `--hou-brand-powder-blue-tint` | Selected cards, sizes, options, filter chips; admin active navigation background |
| Brand Powder Blue | `#BEE3EE` | `--hou-brand-powder-blue` | **Shopping CTAs** (black text), informational messages, text selection |
| Medium Powder Blue | `#A4D2E0` | `--hou-brand-powder-blue-hover` | CTA hover background (black text) |
| Muted Blue | `#6899AB` | `--hou-brand-powder-blue-steel` | Selected borders (decorative and interface) |
| Deep Blue | `#365D69` | `--hou-brand-powder-blue-ink` | Interactive text and icons: link hovers, focus rings and borders, radios and checkboxes, admin active-nav indicator, rating-distribution bars |

**Supporting and functional colours**

| Name | HEX | Token | Used for |
|---|---|---|---|
| Gold | `#E2C06F` | `--hou-brand-gold` → `--hou-color-rating` | **All** rating stars, premium highlights |
| Green | `#047857` | `--hou-color-success` (emerald-700) | Success, verified, savings, free delivery |
| Carpet Red | `#7A1426` | `--hou-brand-carpet-red` | "% OFF" and promo labels |
| Deep Maroon | `#600E22` | `--hou-brand-deep-maroon` | Related promotional hover states, `brand-accent` links |
| Error Red | `#DC2626` | `--hou-color-error` (red-600) | Errors and destructive actions |
| Amber | `#B45309` | `--hou-color-warning` (amber-700) | Warnings and pending states |
| Brand Ivory | `#F7ECDA` | `--hou-brand-ivory` | Optional accent: scrollbar track, legacy `brand-sand` (PDP delivery widget moved to Soft Powder Blue so it does not mix with the blue rating cards) |

### A. Core brand palette (Tailwind `brand-*`)

| Token | HEX | Class | Usage |
|---|---|---|---|
| `--hou-brand-dark` | `#111111` | `brand-dark` | Primary ink: headings, primary buttons, focus rings |
| `--hou-brand-charcoal` | `#141414` | `brand-charcoal` | Near-black panels |
| `--hou-brand-light` | `#FFFFFF` | `brand-light` | Text on dark (announcement bar) |
| `--hou-brand-ivory` | `#F7ECDA` | `brand-ivory` | Ivory (official) |
| `--hou-brand-sand` | → Ivory | `brand-sand` | Legacy alias of Ivory: sand backgrounds, scrollbar track |
| `--hou-brand-carpet-red` | `#7A1426` | `brand-carpet-red` | Carpet Red (official) |
| `--hou-brand-deep-maroon` | `#600E22` | `brand-deep-maroon` | Deep Maroon (official) |
| `--hou-brand-accent` | → Deep Maroon | `brand-accent` | Legacy alias: accent links |
| `--hou-brand-powder-blue` | `#BEE3EE` | `brand-powder-blue` | Powder Blue (official) |
| `--hou-brand-powder-blue-hover` / `-steel` / `-ink` / `-tint` / `-soft` | `#A4D2E0` / `#6899AB` / `#365D69` / `#E2F2F6` / `#F0F8FA` | `brand-powder-blue-*` | Coordinated Powder Blue shopping palette |
| `--hou-brand-gold` | `#E2C06F` | `brand-gold` | Gold (official) |
| `--hou-brand-gray` | `#767676` | `brand-gray` | Muted helper text |
| `--hou-brand-border` | `#E5E5E5` | `brand-border` | Neutral hairline |
| `--hou-brand-navy` | `#002B66` | `brand-navy` | Admin editor label |

### B1. Surfaces (Tailwind `surface-*`): section, card, modal and input backgrounds

| Class | HEX | | Class | HEX |
|---|---|---|---|---|
| `surface-snow` | `#FDFDFD` | | `surface-mist` | `#F8FAFC` |
| `surface-cream` | `#FDFAF5` | | `surface-bone` | `#F8F6F0` |
| `surface-chalk` | `#FCFBFA` | | `surface-alabaster` | `#F7F4EE` |
| `surface-shell` | `#FCFBF8` | | `surface-oat` | `#F5F4EF` |
| `surface-paper` | `#FBFBFA` | | `surface-dune` | `#F4F1EA` (admin header card) |
| `surface-linen` | `#FAF9F6` | | `surface-wheat` | `#F3ECE0` |
| `surface-cotton` | `#FAF9F5` | | `surface-almond` | `#F0E6D8` |
| `surface-pearl` | `#FAF8F5` | | `surface-blush` | `#EDE1E0` |
| **`surface-ivory`** | **`#FAF8F3`** (main cream) | | `surface-fog` | `#EBEBE6` |
| `surface-parchment` | `#FAF6EE` | | `surface-biscuit` | `#E9DFCF` |
| `surface-bisque` | `#FAF4E8` | | `surface-latte` | `#E2D4C3` |

### B2. Lines (Tailwind `line-*`): borders and dividers

`line-faint #F2EDE5` · `line-soft #EFE8DF` · `line-light #EAE3D8` · **`line #E7E2D8` (main warm border)** · `line-neutral #E5E5DE` · `line-warm #E5E0D8` · `line-strong #E5E0D5` · `line-tan #E2D5C4` · `line-taupe #DFD7CB` · `line-stone #DED6CB` · `line-silver #DCDCDC` · `line-gray #D0D0D0`

### B3. Gilt (Tailwind `gilt-*`): gold and bronze accents

`gilt-light #E6C687` · `gilt-pale #E5D3A3` · `gilt-sand #E5CFAB` · **`gilt #D4AF37` (metallic gold)** · `gilt-muted #C5A880` · `gilt-antique #B5966C` · `gilt-bronze #8C734B` · `gilt-umber #79593F`

### C. Base and UI scales (standard Tailwind names)

`white`, `black`, and full 50–950 scales for `gray`, `neutral`, `stone`, `red`, `rose`, `orange`, `amber`, `yellow`, `emerald`, `teal`, `sky`, `blue`, `indigo` and `purple`. Values equal Tailwind's defaults; edit them as `--hou-<family>-<shade>`.

| Family | Role on site |
|---|---|
| `neutral` | Dominant UI greys: body text, borders, panels, buttons |
| `white` / `black` | Page and card backgrounds, primary buttons, overlays |
| `rose` / `red` | Wishlist hearts, sale prices, errors, destructive actions |
| `emerald` / `teal` | Success, in-stock, delivered |
| `amber` / `yellow` / `orange` | Warnings, pending states, ratings |
| `sky` / `blue` | Information |
| `indigo` / `purple` / `stone` | Admin dashboard accents |
| `gray` | Tailwind base defaults (default border colour, placeholders) |

### D. Semantic aliases (`--hou-color-*`, Tailwind `ui-*`)

| Area | Tokens |
|---|---|
| Brand roles | `primary`, `secondary`, `accent`, `accent-gold` |
| Backgrounds | `page-bg`, `section-bg`, `section-bg-alt`, `section-bg-sand` |
| Header and footer | `header-bg`, `header-text`, `announcement-bg`, `announcement-text`, `footer-bg`, `footer-text`, `footer-muted` |
| Text | `heading`, `text`, `text-body`, `text-muted`, `text-subtle`, `text-inverse`, `selection-bg`, `selection-text`, `prose-*` |
| Buttons | `btn-primary-bg/-text`, `btn-primary-hover-bg/-text/-border`, `btn-secondary-hover-bg/-text`, `btn-confirm`, `btn-cancel`, `btn-danger`, `btn-danger-strong` |
| Cards and borders | `card-bg`, `card-bg-cream`, `border`, `border-warm`, `border-strong`, `divider` |
| Icons and links | `icon`, `icon-muted`, `link`, `link-accent` |
| Forms | `input-bg`, `input-bg-cream`, `input-border`, `input-focus`, `placeholder` |
| **Shopping actions** (Powder Blue) | `cta` `#BEE3EE`, `cta-text` black, `cta-hover` `#A4D2E0`, `cta-hover-text` black, `selected` `#6899AB` (borders), `selected-bg` `#E2F2F6`, `selected-control` `#365D69` (radios/checkboxes), `selected-highlight` and `shop-link` `#365D69` |
| **Interaction** (Deep Blue) | `link-hover` (text-link and text-action hovers), `focus` (focus rings and borders; `input-focus` aliases it), `nav-active` (active-nav indicator), `nav-active-bg` `#E2F2F6` |
| **Surfaces, sale and gold** | `summary-bg` / `bag-header-bg` / `fabric-section-bg` / `rating-card-bg` `#F0F8FA`, `rating-bar` `#365D69`, `delivery-bg` `#F0F8FA`, `promo` / `price-sale` (Carpet Red), `wishlist-active` (`red-700` `#B91C1C`), `rating` / `premium` (Gold) |
| Prices and badges | `price`, `price-compare`, `price-sale`, `badge-bg`, `badge-text`, `badge-gold` |
| Cart and wishlist | `cart-bg`, `cart-panel`, `wishlist-active` |
| Modals and dropdowns | `modal-bg`, `overlay`, `dropdown-bg`, `modal-scroll-*` |
| Scrollbar | `scrollbar-track`, `scrollbar-thumb`, `scrollbar-thumb-hover` |
| Status | `success(-bg)`, `error(-bg)`, `warning(-bg)`, `info(-bg)` |

Currently consumed by:

| Token class | Elements |
|---|---|
| `bg-ui-cta text-ui-cta-text hover:bg-ui-cta-hover hover:text-ui-cta-hover-text` | PDP **Add to Bag**, cart drawer **Proceed to Checkout** (`<Button variant="accent">`), Checkout **Pay / Place Order**, **Confirm & Place Order** (modal), **Apply Coupon**. No Buy Now button exists yet; use the same classes if one is added |
| `disabled:bg-brand-dark disabled:text-white` + `disabled:opacity-50` | Disabled CTAs keep their original dark, half-opacity look with white text (cart: `disabled:bg-neutral-700`) |
| `!bg-ui-selected-bg border-ui-selected ring-ui-selected/20` | Selected delivery address and payment-method cards (Checkout) |
| `bg-ui-selected-bg text-black border-ui-selected` | Selected size and selected product (piece) option on the PDP |
| `accent-ui-selected-control` | Native radios and checkboxes (Checkout, Account) |
| `fill-ui-wishlist-active text-ui-wishlist-active` | Active wishlist hearts (PDP, Quick View, Home category grid, cart drawer). The locked ProductCard's `red-700` heart is the same colour |
| `accent-ui-wishlist-active` | Shopping Bag checkboxes (each item and Select All, including its mixed state) |
| `text-ui-promo` | PDP "% OFF" label and coupon badges |
| `bg-ui-summary-bg` / `bg-ui-bag-header-bg` / `bg-ui-delivery-bg` | Checkout order summary / cart drawer header / PDP delivery widget |
| `.hou-fabric-section` in `index.css` (`--hou-color-fabric-section-bg: #F0F8FA`; Tailwind alias `bg-ui-fabric-section-bg` also available) | Homepage "Fabric, Unfiltered" section (`EditorialBanner.jsx`), soft Powder Blue |
| `fill-ui-rating text-ui-rating` | **Every** rating star: review cards, overall rating, rating distribution, Account and Checkout order reviews, admin product/review/boutique screens |
| `bg-ui-rating-card-bg border-neutral-200` / `bg-ui-rating-bar` | Overall Rating and Rating Distribution cards (and empty-reviews panel) / filled distribution bars on the neutral `bg-neutral-200` track |
| `bg-ui-selected-bg text-black border-ui-selected` | Also: active collection filter chips (`CategoryPage`), selected search tags (`SearchOverlay`), selected notify channel (`StockNotificationModal`) |
| `focus:ring-ui-focus`, `focus:border-ui-focus`, `focus-visible:*`, `focus-within:*` | All focus indicators in customer and admin components (locked Header/MegaMenu/MobileMenu/ProductCard excluded) |
| `hover:text-ui-link-hover` | Footer links, policy-page links, Contact email/phone, PDP Size Chart, Checkout Change/Edit actions, carousel "View All" |
| `bg-ui-nav-active-bg border-ui-nav-active text-ui-nav-active` | Admin sidebar active item (light blue background, Deep Blue left border and icon; text stays black) and active sub-item |
| `accent-ui-selected-control` | Also admin checkboxes and radios (destructive `accent-rose-600` kept) |
| `text-ui-success`, `bg-ui-success` | Checkout savings, free delivery, coupon applied; cart free-shipping text and progress bar |
| `bg-ui-info-bg/40 border-ui-info-bg text-ui-info` | Checkout return-request info note |

Global rules in `src/index.css` (page, text, selection, placeholder, scrollbars, button hover inversion, rich product description, modal overlay) and SweetAlert dialogs (`confirmButtonColor: 'var(--hou-color-btn-confirm)'` and similar) also consume `--hou-color-*` aliases.

**Why a token "does nothing":** a `--hou-color-*` alias only changes elements that use its `ui-*` class or `var()`. Generic classes (`bg-black`, `bg-brand-dark`, `text-neutral-900`) follow the palette tokens, not the role aliases. To give an element a role colour, switch its class to the matching `ui-*` class. Also note that the global hover rules in `index.css` force `button.bg-black` / `button.bg-brand-dark` to invert black↔white on hover, so accent buttons must use `bg-ui-cta`, not `bg-black`.

### E. Account, order status and tracking stepper

These tokens live in `brand-theme.css` and are used through plain CSS classes in `src/index.css`, not Tailwind keys, so changing them needs no dev-server restart.

| Token | Value | Class | Used for |
|---|---|---|---|
| `--hou-color-account-surface` | powder-blue-soft `#F0F8FA` | `hou-account-surface` | Account profile header, tab container, Profile/Bank/Address sections, order tracking panel, empty states, sign-out modal, refund bank panel, order-detail info panel, product thumbnail well; Shipment tracking modal header, info panel and footer |
| `--hou-color-account-active-bg` / `-active-text` | powder-blue `#BEE3EE` / brand-dark | `hou-account-active` + `text-brand-dark` | Selected account tab (View Orders / View Wishlist / Account Details) |
| (reuses `selected-bg`, `selected`, `link-hover`) | `#E2F2F6` / `#6899AB` / `#365D69` | `hou-account-action no-global-hover` | Hover on outlined (secondary) order actions: Sign Out, Edit Address, Invoice / Download Invoice, Give Feedback, Reorder, Return / Replace, View Order History. Star icons keep `ui-rating` on hover. Account "Edit" links use `hover:text-ui-link-hover` |
| `--hou-status-{info,pending,transit,success,neutral,danger}-{bg,text,border}` | see below | `hou-status--<tone>` (with `border`) | Order status badges, per-item badges, tracking summary icon, tracking-modal status badge. Dots use `bg-current` |
| `--hou-step-done` / `-done-text` | emerald-600 / emerald-700 | `hou-step--done`, `hou-step-line--done`, `hou-step-label--done` | Completed stepper nodes, progress line, labels |
| `--hou-step-current-bg` / `--hou-step-current` | powder-blue / powder-blue-ink `#365D69` | `hou-step--current`, `hou-step-label--current`, `hou-step-ping` | Current stepper node (Deep Blue icon, white gap and ring), label, pulse |
| (reuses neutrals) | white / neutral-400 / dashed neutral-300 | `hou-step--pending` | Upcoming stepper and timeline nodes |
| (reuses the status tone) | 12% of the icon's own colour | `hou-status--<tone> border hou-hero-icon` | Order-details hero status icon (soft halo) |

Order actions: each order card and the order-details view have one Powder Blue primary (`bg-ui-cta`: View Details on the Account order card, Continue Shopping on the order-details view). Every other action is a white outlined `hou-account-action` button. Cancel Order is outlined too, with a red (`red-50` / `red-300` / `red-700`) hover.

Also consumed by: the Checkout order-details view (`/checkout?orderNumber=`), which uses status cards (metric icon chips default to `hou-status--info`), item badges, the current-status pill, payment badge (Paid = success, Pending = pending), timeline nodes (`hou-step--done` / `--current` / `--pending`; cancelled and QC-rejected nodes use `hou-status--danger`), CTA action buttons and `hou-account-action` outline buttons.

Soft Powder Blue (`bg-brand-powder-blue-soft`) is also the surface for: Cart free-shipping meter, Contact enquiry form, About "Our Distinctive Standards" section, Sitemap cards, FAQ search, inactive filters and empty states, Cookie banner header/footer, Wishlist notice, Auth modal/section panels, Stock-unsubscribe card, PDP share preview and copy-link field. Selected FAQ filters, the FAQ accordion toggle, PDP colour swatches and PDP size hover use `ui-selected*`. Icon circles (About, BrandStory, order cards, cookie banner) use `bg-brand-powder-blue` with `text-brand-powder-blue-ink`.

Warm surfaces intentionally kept: printable InvoiceModal, StealDeals promo gradient, ExploreFabricsBlog editorial paper, and image placeholders (EditorialBanner `surface-fog`, CompleteTheLook, Hero).

Status tone mapping:

| Tone | Colours (bg / text / border) | Statuses |
|---|---|---|
| info | powder-blue-tint / ink / powder-blue | Placed, Confirmed (default) |
| pending | amber-50 / amber-800 / amber-200 | Processing, Pending, Cancellation/Return/Replacement requested or approved, Received at House of Urvaah, QC verified, Replacement in tailoring |
| transit | blue-50 / blue-800 / blue-200 | Shipped, Out for Delivery, in transit, reverse parcel collected |
| success | emerald-50 / emerald-800 / emerald-200 | Delivered, Replacement dispatched/delivered, Returned & Refunded, Cancelled & Refunded |
| neutral | neutral-100 / neutral-700 / neutral-200 | Returned (refund not yet completed), Cancellation rejected |
| danger | red-50 / red-700 / red-200 | Cancelled, Failed, Return/Replacement rejected, QC failed |

## 5. Intentional exceptions (keep hardcoded)

| Where | Why |
|---|---|
| `ProductDetail.jsx` share icons (`#25D366`, `#1877F2`, `#E60023`) | WhatsApp, Facebook and Pinterest brand colours |
| Footer social icons (`Footer.jsx`, `.hou-social--*` in `index.css`) | Official platform colours, kept as tokens in `brand-theme.css` section E: `--hou-social-instagram-orange/-pink/-purple` (gradient), `--hou-social-facebook`, `--hou-social-pinterest`, `--hou-social-x`, hover tint `--hou-social-hover-tint` |
| `components/common/PaymentLogos.jsx` | Third-party payment network logos |
| `Checkout.jsx` Razorpay `theme.color: '#111111'` | Razorpay requires a literal HEX; keep it in sync with `--hou-brand-dark` manually |
| Product `colors: [...]` arrays, `data/mockProducts.js`, `utils/colorValidator.js` | Real product colour swatches (data, not theme) |
| `#ffffff` in print `@media print` blocks (Invoice, Shipping Label, Pickup Manifest, `utils/printHelper.js`) | Printed paper must stay white whatever the theme |
| `rgba(...)` shadows (`shadow-[...]`, `boxShadow`, `.text-shadow-subtle`) | Elevation effects, not brand colours |

## 6. Rules for future colour work

1. **Never** write HEX, `rgb()` or arbitrary colour classes (`bg-[#...]`) in components, CSS or `tailwind.config.js`.
2. Use an existing class (`brand-*`, `surface-*`, `line-*`, `gilt-*`, the Tailwind scales or `ui-*`) or a `var(--hou-…)` in CSS and inline styles.
3. Need a new colour? Add the token to `src/styles/brand-theme.css` in the right layer with a comment, then map it in `tailwind.config.js` using `v('token-name')`.
4. Prefer semantic `ui-*` / `--hou-color-*` aliases in new components, so a role can be re-coloured on its own.
5. Keep status meanings: green for success and free delivery, red/rose for errors (out of stock, validation), amber for warnings, sky for information. Carpet Red is for sale and promo accents only, not errors. Wishlist hearts and Shopping Bag checkboxes use `ui-wishlist-active` (`red-700`).
6. Do not apply accent colours to every black element. Powder Blue is for shopping actions, selection, focus, active navigation, link hovers and a few highlighted panels. Logo, header, headings, secondary and admin primary buttons stay black and white. Don't place Powder Blue backgrounds on several consecutive sections, and don't mix prominent Ivory and Powder Blue panels side by side.
7. **Customer website:** white page and product cards; black headings; `neutral-600` body text; `neutral-500` secondary text; shopping CTAs `ui-cta`; selected states `ui-selected-*`; text links hover to `ui-link-hover`; ratings `ui-rating`.
8. **Admin panel:** white/neutral backgrounds, black headings and primary buttons, `ui-nav-active*` for the active sidebar item, `ui-focus` for focus, green/red/amber status badges unchanged. Chart series keep distinct colours from the functional scales (`emerald`, `amber`, `sky`, `indigo`, `purple`) so data stays distinguishable.
9. **Text emphasis:** colour key information only when it has meaning (savings in green, promos in Carpet Red, actionable links on hover in Deep Blue). Never colour random words or change copy.
10. **Buttons:** primary shopping action = Brand Powder Blue + black text, hover Medium Powder Blue; secondary = outlined/neutral; brand/utility buttons may stay black; disabled = original dark at 50% with white text.
11. Locked sections (see `LOCKED_SECTIONS.md`) inherit palette changes automatically. Do not edit their class names. `ProductCard` (used by the locked Best Sellers section) still uses black buttons and `red-700` hearts (the same red as `ui-wishlist-active`); moving it to `ui-cta` / `ui-selected-*` needs the owner's approval.

## 7. Accessibility and consistency

- Body text must keep at least 4.5:1 contrast against its background (WCAG AA); large headings at least 3:1. `#111111` on `#FFFFFF` / `#FAF8F3` passes comfortably. Re-check after changing `brand-dark`, `neutral-400/500` or any surface.
- Do not use gold (`gilt-*`, `brand-gold`) for small body text on light surfaces. It is decorative or for large type only. Rating stars are fine because the numeric rating sits beside them.
- Shopping CTAs use **black** text: black on `#BEE3EE` is about 15:1 and on hover `#A4D2E0` about 13:1. Never put white text on the light Powder Blue tones. Selected borders `#6899AB` are about 3.1:1 against white, which meets the 3:1 minimum for interface elements. White on Carpet Red `#7A1426` is about 10:1.
- Deep Blue `#365D69` is about 7:1 on white, so it is safe for link-hover text, focus rings and icons. Rating bars in Deep Blue are about 5.7:1 against the `#E5E5E5` track; Muted Blue `#6899AB` (about 2.5:1 there) is too weak for filled bars.
- Never convey status by colour alone. Keep icons and labels.
- The global hover style inverts dark buttons to white and outline buttons to black (`src/index.css`). Opt out with `.no-global-hover`.
- Browser baseline: the theme uses CSS `color-mix()` (Chrome 111+, Safari 16.2+, Firefox 113+).
