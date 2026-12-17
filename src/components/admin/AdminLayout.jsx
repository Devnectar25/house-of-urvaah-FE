import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Banknote,
  Star,
  BarChart3,
  Settings,
  Menu,
  X,
  LogOut,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  UserCheck,
  Sliders,
  Sparkles,
  Columns,
  Video,
  HelpCircle,
  Inbox,
  Bell,
  ShieldAlert,
  Mail,
  Building2,
  RotateCcw,
  Truck,
  XCircle,
  ExternalLink
} from 'lucide-react';

const InstagramIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);
import { Logo } from '../common/Logo';
import { getAdminStoredUser, setAdminStoredUser, clearAdminAuthSession, apiClient } from '../../lib/apiClient';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

const ALL_NAV_ITEMS = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, exact: true, key: 'dashboard' },
  { name: 'Analytics', path: '/admin/analytics', icon: BarChart3, key: 'analytics' },
  { name: 'Products', path: '/admin/products', icon: Package, key: 'products' },
  { name: 'Categories', path: '/admin/categories', icon: FolderTree, key: 'categories' },
  { name: 'Orders', path: '/admin/orders', icon: ShoppingCart, key: 'orders' },
  //{ name: 'Cancellation Demo', path: '/admin/cancellation-flow', icon: XCircle, key: 'orders' },
  { name: 'Refund Desk', path: '/admin/refunds', icon: Banknote, key: 'refunds' },
  { name: 'Email Notifications', path: '/admin/email-notifications', icon: Mail, key: 'email-notifications' },
  { name: 'Stock Alerts', path: '/admin/stock-notifications', icon: Bell, key: 'stock-notifications' },
  // { name: 'Coupons', path: '/admin/coupons', icon: Ticket, key: 'coupons' },
  { name: 'Customers', path: '/admin/customers', icon: Users, key: 'customers' },
  { name: 'Leads', path: '/admin/leads', icon: Inbox, key: 'leads' },
  { name: 'Reviews', path: '/admin/reviews', icon: Star, key: 'reviews' },
  { name: 'FAQs', path: '/admin/faqs', icon: HelpCircle, key: 'faqs' },
  { name: 'Error Monitoring', path: '/admin/error-monitoring', icon: ShieldAlert, key: 'error-monitoring' },
  { name: 'Sub-Admins', path: '/admin/subadmins', icon: UserCheck, key: 'subadmins', superAdminOnly: true },
  {
    name: 'Edit Homepage',
    path: '/admin/modify-ui',
    icon: Sliders,
    key: 'modify-ui',
    children: [
      { name: 'Hero Section', path: '/admin/modify-ui/hero', icon: Sparkles },
      { name: 'Dual Campaign Banner', path: '/admin/modify-ui/dual-campaign', icon: Columns },
      { name: 'Trending on the Gram', path: '/admin/modify-ui/trending-gram', icon: InstagramIcon },
      { name: 'Fabric Video', path: '/admin/modify-ui/fabric-video', icon: Video },
      { name: 'Boutiques & Customer Care', path: '/admin/modify-ui/boutiques-concierge', icon: Building2 },
    ]
  },
  { name: 'Settings', path: '/admin/settings', icon: Settings, key: 'settings' },
];


export const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => getAdminStoredUser());
  const [modifyUiOpen, setModifyUiOpen] = useState(() => location.pathname.startsWith('/admin/modify-ui'));
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [stockAlertsCount, setStockAlertsCount] = useState(0);

  const userDropdownRef = useRef(null);

  // Lock background scroll when logout confirmation modal is open
  useModalScrollLock(showLogoutModal, () => setShowLogoutModal(false));

  const contentScrollRef = useRef(null);

  // Close mobile drawer and dropdown on route change & ensure modify-ui is expanded if on its subroutes
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    if (location.pathname.startsWith('/admin/modify-ui')) {
      setModifyUiOpen(true);
    }
    // Dynamic scroll reset to top on route change
    if (contentScrollRef.current) {
      contentScrollRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.pathname]);

  // Handle click outside to close user dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    };
    if (userDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userDropdownOpen]);

  // Keep user profile in sync and re-fetch fresh permissions from backend on mount/navigation
  useEffect(() => {
    let isMounted = true;
    const user = getAdminStoredUser();
    if (user) {
      setCurrentUser(user);
    }
    apiClient('/api/auth/me', { isAdmin: true })
      .then((res) => {
        if (!isMounted) return;
        const freshUser = res?.admin || res?.user;
        if (freshUser) {
          setAdminStoredUser(freshUser);
          setCurrentUser(freshUser);
        }
      })
      .catch((err) => {
        console.warn('[AdminLayout] Failed to refresh profile:', err.message);
      });

    return () => {
      isMounted = false;
    };
  }, [location.pathname]);



  // Prevent background scrolling when mobile sidebar or logout modal is open
  useEffect(() => {
    if (mobileMenuOpen || showLogoutModal) {
      document.body.style.overflow = 'hidden';
      if (contentScrollRef.current) {
        contentScrollRef.current.style.overflow = 'hidden';
      }
    } else {
      document.body.style.overflow = '';
      if (contentScrollRef.current) {
        contentScrollRef.current.style.overflow = '';
      }
    }
    return () => {
      document.body.style.overflow = '';
      if (contentScrollRef.current) {
        contentScrollRef.current.style.overflow = '';
      }
    };
  }, [mobileMenuOpen, showLogoutModal]);

  // Confirmed logout handler
  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    clearAdminAuthSession();
    navigate('/admin/login', { replace: true });
  };


  const isSuperAdmin = !currentUser?.role || currentUser?.role === 'super_admin' || currentUser?.username === 'Admin';
  const userPermissions = Array.isArray(currentUser?.permissions) ? currentUser.permissions : [];
  const hasStockAlertsAccess = isSuperAdmin || userPermissions.includes('stock-notifications');

  // Keep Stock Alerts active notification count synced for the sidebar badge
  useEffect(() => {
    if (!hasStockAlertsAccess) {
      setStockAlertsCount(0);
      return;
    }

    let isMounted = true;
    const loadStockAlertsCount = async () => {
      try {
        const res = await apiClient('/api/stock-notifications/admin/metrics', { isAdmin: true });
        if (isMounted && res?.success && res?.data) {
          const count = (res.data.activeSubscriptions || 0) + (res.data.pendingSubscriptions || 0);
          setStockAlertsCount(count);
        }
      } catch (err) {
        console.warn('[AdminLayout] Failed to load stock alerts count:', err.message);
      }
    };

    const handleStockAlertsUpdated = (event) => {
      if (typeof event?.detail?.count === 'number') {
        setStockAlertsCount(event.detail.count);
      } else {
        loadStockAlertsCount();
      }
    };

    loadStockAlertsCount();
    const intervalId = setInterval(loadStockAlertsCount, 60000);
    window.addEventListener('urvaah:stock-alerts:updated', handleStockAlertsUpdated);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      window.removeEventListener('urvaah:stock-alerts:updated', handleStockAlertsUpdated);
    };
  }, [hasStockAlertsAccess, location.pathname]);

  const adminUsername = currentUser?.username || currentUser?.name || 'Admin';
  const adminEmail = currentUser?.email || 'admin@houseofurvaah.com';
  const adminInitial = (adminUsername || 'A').charAt(0).toUpperCase();
  const adminRoleLabel = isSuperAdmin
    ? 'Super Admin'
    : (currentUser?.role ? currentUser.role.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Admin');

  const navItems = ALL_NAV_ITEMS.filter((item) => {
    if (item.superAdminOnly) {
      return isSuperAdmin;
    }
    if (isSuperAdmin || item.key === 'dashboard') {
      return true;
    }
    return userPermissions.includes(item.key) || (item.key === 'refunds' && userPermissions.includes('refund-desk'));
  });

  return (
    <div className="admin-panel-container min-h-screen h-[100dvh] w-full bg-white flex flex-col overflow-hidden antialiased selection:bg-brand-dark selection:text-white font-admin text-brand-dark">
      {/* ========================================================================= */}
      {/* TOP HEADER: Crisp high-contrast top bar with House of Urvaah branding     */}
      {/* ========================================================================= */}
      <header className="h-16 sm:h-18 bg-brand-powder-blue-tint border-b border-ui-card-border shrink-0 z-30 px-4 sm:px-8 flex items-center justify-between shadow-2xs">
        {/* Left: Mobile hamburger + Urvaah Brand Block */}
        <div className="flex items-center gap-3 sm:gap-5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 -ml-1 text-neutral-700 hover:text-brand-dark hover:bg-neutral-100 rounded-xl transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-3.5 select-none">
            <Link
              to="/"
              className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-focus"
              title="Go to House of Urvaah Home"
            >
              <Logo className="h-11 sm:h-13 md:h-14 shrink-0" />
            </Link>
            <Link
              to="/admin/dashboard"
              onClick={() => {
                if (contentScrollRef.current) {
                  contentScrollRef.current.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                }
                window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
              }}
              className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-focus"
              title="House of Urvaah Admin Dashboard"
            >
              <span className="font-admin font-bold text-xl sm:text-2xl md:text-[26px] text-neutral-950 tracking-tight group-hover:text-neutral-700 transition-colors ml-[140px] translate-y-[5px] inline-block">
                Admin Panel
              </span>
            </Link>
          </div>
        </div>

        {/* Right: User Profile Dropdown & Quick Actions */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="relative" ref={userDropdownRef}>
            <button
              type="button"
              onClick={() => setUserDropdownOpen((prev) => !prev)}
              className="no-global-hover flex items-center gap-2.5 sm:gap-3 p-1 sm:px-3 sm:py-1.5 rounded-lg bg-white hover:bg-brand-powder-blue-soft border border-ui-inner-border hover:border-ui-accent-border transition-all duration-200 cursor-pointer select-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-focus"
              aria-expanded={userDropdownOpen}
              aria-haspopup="true"
              aria-label="Admin user menu"
            >
              {/* Avatar circle with status dot */}
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-neutral-950 text-white font-bold font-admin flex items-center justify-center text-xs shrink-0 shadow-xs uppercase">
                  {adminInitial}
                </div>
                <span
                  className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
                  title="Active session"
                />
              </div>

              {/* Username + role summary (hidden on extra small screens) */}
              <div className="hidden sm:flex flex-col text-left min-w-0 pr-0.5">
                <span className="text-[9.5px] text-neutral-400 uppercase font-bold tracking-wider leading-none">
                  Logged in as
                </span>
                <span className="font-bold text-neutral-950 text-xs sm:text-[13px] truncate leading-tight mt-0.5 max-w-[130px]">
                  {adminUsername}
                </span>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-neutral-400 group-hover:text-neutral-900 transition-transform duration-200 ${
                  userDropdownOpen ? 'rotate-180 text-neutral-900' : ''
                }`}
              />
            </button>

            {/* Dropdown Menu Popover */}
            {userDropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-ui-card-border py-2 z-50 animate-in fade-in zoom-in-95 duration-150 font-admin origin-top-right divide-y divide-neutral-100"
                role="menu"
                aria-orientation="vertical"
              >
                {/* Account Details Header */}
                <div className="px-4 py-3 bg-neutral-50/70">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-neutral-950 text-white font-bold text-sm flex items-center justify-center uppercase shrink-0 shadow-xs">
                      {adminInitial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-sm text-neutral-950 truncate">{adminUsername}</p>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Active now" />
                      </div>
                      <p className="text-[11px] text-neutral-500 truncate">{adminEmail}</p>
                      <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-ui-selected-bg text-[10px] font-bold text-ui-nav-active tracking-wide uppercase">
                        <ShieldCheck className="w-3 h-3 text-ui-nav-active" />
                        {adminRoleLabel}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick navigation actions */}
                <div className="p-1.5 space-y-0.5">
                  <Link
                    to="/admin/settings"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-neutral-700 hover:text-ui-nav-active hover:bg-brand-powder-blue-soft rounded-xl transition-colors cursor-pointer"
                    role="menuitem"
                  >
                    <Settings className="w-4 h-4 text-neutral-500" />
                    <span>Store Settings</span>
                  </Link>

                  {isSuperAdmin && (
                    <Link
                      to="/admin/subadmins"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-neutral-700 hover:text-ui-nav-active hover:bg-brand-powder-blue-soft rounded-xl transition-colors cursor-pointer"
                      role="menuitem"
                    >
                      <UserCheck className="w-4 h-4 text-neutral-500" />
                      <span>Sub-Admins</span>
                    </Link>
                  )}

                  <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-neutral-700 hover:text-ui-nav-active hover:bg-brand-powder-blue-soft rounded-xl transition-colors cursor-pointer"
                    role="menuitem"
                  >
                    <div className="flex items-center gap-2.5">
                      <ExternalLink className="w-4 h-4 text-neutral-500" />
                      <span>View Live Store</span>
                    </div>
                    <span className="text-[10px] text-neutral-400 font-normal">New Tab</span>
                  </a>
                </div>

                {/* Sign Out Action */}
                <div className="p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      setShowLogoutModal(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer text-left"
                    role="menuitem"
                  >
                    <LogOut className="w-4 h-4 text-red-500 stroke-[2]" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* MAIN CONTAINER: FIXED SIDEBAR + SMOOTH INDEPENDENT SCROLLING CONTENT       */}
      {/* ========================================================================= */}
      <div className="flex flex-1 overflow-hidden relative min-h-0">
        {/* Mobile Sidebar Overlay Backdrop */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-neutral-950/60 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* SIDEBAR (Stuck on position, w-72 width, high contrast text) */}
        <aside
          className={`
            fixed top-16 sm:top-18 bottom-0 left-0 z-50 w-72 bg-white border-r border-ui-card-border
            flex flex-col transition-transform duration-300 ease-in-out shrink-0 select-none
            lg:relative lg:top-0 lg:bottom-auto lg:h-full lg:z-20 lg:translate-x-0
            ${mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          {/* Mobile Drawer Header with Close button */}
          <div className="p-4 border-b border-neutral-100 flex items-center justify-between lg:hidden">
            <span className="text-xs uppercase tracking-[0.15em] text-neutral-400 font-bold font-admin">
              Navigation
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 text-neutral-500 hover:text-neutral-950 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links List */}
          <div className="flex-1 overflow-y-auto px-4 py-5 no-scrollbar scroll-smooth">
            <nav className="space-y-1.5" aria-label="Admin Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                const isParentActive = location.pathname.startsWith(item.path);

                if (hasChildren) {
                  return (
                    <div key={item.path} className="space-y-1">
                      {/* Parent Expandable Toggle Row */}
                      <button
                        type="button"
                        onClick={() => {
                          setModifyUiOpen(!modifyUiOpen);
                        }}
                        className={`
                          w-full group flex items-center justify-between px-4 py-3.5 rounded-xl text-[14px] font-semibold transition-all duration-200 cursor-pointer select-none text-left
                          ${isParentActive
                            ? 'bg-ui-nav-active-bg text-neutral-950 border-l-[5px] border-ui-nav-active shadow-2xs font-bold'
                            : 'text-neutral-600 hover:text-ui-nav-active hover:bg-brand-powder-blue-soft border-l-[5px] border-transparent'
                          }
                        `}
                      >
                        <div className="flex items-center gap-3.5">
                          <Icon
                            className={`w-5 h-5 transition-colors ${isParentActive
                                ? 'text-ui-nav-active stroke-[2.2]'
                                : 'text-neutral-400 group-hover:text-ui-nav-active stroke-[1.8]'
                              }`}
                          />
                          <span className="font-admin tracking-tight">{item.name}</span>
                        </div>

                        <ChevronDown
                          className={`w-4 h-4 text-neutral-500 transition-transform duration-200 shrink-0 ${modifyUiOpen ? 'rotate-180 text-neutral-900' : ''
                            }`}
                        />
                      </button>

                      {/* Sub-items list */}
                      {modifyUiOpen && (
                        <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-brand-powder-blue/70 ml-5 animate-in fade-in slide-in-from-top-1">
                          {item.children.map((sub) => {
                            const SubIcon = sub.icon;
                            const isSubActive = location.pathname === sub.path;

                            return (
                              <NavLink
                                key={sub.path}
                                to={sub.path}
                                className={`
                                  group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[12.5px] transition-all duration-150 cursor-pointer select-none
                                  ${isSubActive
                                    ? 'bg-ui-nav-active-bg text-neutral-950 font-bold shadow-xs'
                                    : 'text-neutral-600 hover:text-ui-nav-active hover:bg-brand-powder-blue-soft font-medium'
                                  }
                                `}
                              >
                                <SubIcon
                                  className={`w-4 h-4 shrink-0 ${isSubActive ? 'text-ui-nav-active' : 'text-neutral-400 group-hover:text-ui-nav-active'
                                    }`}
                                />
                                <span className="font-admin tracking-tight truncate">{sub.name}</span>
                              </NavLink>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                const isActive = item.exact
                  ? location.pathname === item.path || location.pathname === '/admin'
                  : location.pathname.startsWith(item.path);

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={`
                      group flex items-center justify-between px-4 py-3.5 rounded-xl text-[14px] font-semibold transition-all duration-200 cursor-pointer select-none
                      ${isActive
                        ? 'bg-ui-nav-active-bg text-neutral-950 border-l-[5px] border-ui-nav-active shadow-2xs font-bold'
                        : 'text-neutral-600 hover:text-ui-nav-active hover:bg-brand-powder-blue-soft border-l-[5px] border-transparent'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3.5">
                      <Icon
                        className={`w-5 h-5 transition-colors ${isActive
                            ? 'text-ui-nav-active stroke-[2.2]'
                            : 'text-neutral-400 group-hover:text-ui-nav-active stroke-[1.8]'
                          }`}
                      />
                      <span className="font-admin tracking-tight">{item.name}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.key === 'stock-notifications' && stockAlertsCount > 0 && (
                        <span
                          className={`
                            inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold leading-none tabular-nums shadow-2xs
                            ${isActive
                              ? 'bg-neutral-950 text-white'
                              : 'bg-neutral-900 text-white'
                            }
                          `}
                          title={`${stockAlertsCount} active stock notification${stockAlertsCount === 1 ? '' : 's'}`}
                          aria-label={`${stockAlertsCount} active stock alert notifications`}
                        >
                          {stockAlertsCount > 99 ? '99+' : stockAlertsCount}
                        </span>
                      )}

                      {isActive && (
                        <ChevronRight className="w-4 h-4 text-neutral-500 shrink-0" />
                      )}
                    </div>
                  </NavLink>
                );
              })}
            </nav>
          </div>


        </aside>

        {/* ========================================================================= */}
        {/* SCROLLABLE RIGHT CONTENT AREA (Full-width dynamic scroll, hidden scrollbar) */}
        {/* ========================================================================= */}
        <div
          ref={contentScrollRef}
          id="admin-content-scroll"
          data-admin-scroll="true"
          className="flex-1 overflow-y-auto h-full min-h-0 w-full no-scrollbar scroll-smooth overscroll-contain"
        >
          <main className="p-5 sm:p-7 lg:p-9 w-full max-w-7xl mx-auto">
            <Outlet />
          </main>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* LOGOUT CONFIRMATION MODAL (Perfect dimensions & high-contrast styling)    */}
      {/* ========================================================================= */}
      {showLogoutModal && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-neutral-950/75 backdrop-blur-md animate-fadeIn font-admin overscroll-contain"
          style={{
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            minHeight: '100dvh',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)'
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
        >
          <div className="bg-white rounded-xl max-w-md w-full p-7 shadow-2xl border border-ui-card-border relative animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 border border-amber-200">
              <LogOut className="w-6 h-6 stroke-[2]" />
            </div>

            <h3
              id="logout-dialog-title"
              className="text-xl font-admin font-bold text-neutral-950 tracking-tight mb-2 uppercase"
            >
              Confirm Sign Out
            </h3>

            <p className="text-xs sm:text-sm text-neutral-600 font-sans leading-relaxed mb-6">
              Are you sure you want to sign out of the House of Urvaah Admin Panel? You will need to log in again to access store operations.
            </p>

            <div className="flex items-center justify-end gap-3 font-admin">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-neutral-700 hover:text-neutral-950 bg-neutral-100 hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmLogout}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-neutral-950 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-focus transition-colors cursor-pointer shadow-sm"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default AdminLayout;
