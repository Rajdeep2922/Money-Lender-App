import React, { useState, useEffect, memo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
    Coins,
    House,
    Users,
    CreditCard,
    FileText,
    Receipt,
    Calculator,
    Gear,
    SignOut,
    List,
    X,
    Bell,
    Bank,
} from '@phosphor-icons/react';
import { useLender } from '../../hooks/useLender';
import useAuthStore from '../../store/authStore';
import useNotificationStore from '../../store/notificationStore';
import NotificationBadge from '../notifications/NotificationBadge';
import BrandLogo from './BrandLogo';

const navLinks = [
    { to: '/', label: 'Dashboard', icon: House, matchExact: true },
    { to: '/customers', label: 'Customers', icon: Users },
    { to: '/loans', label: 'Loans', icon: FileText },
    { to: '/payments', label: 'Payments', icon: CreditCard },
    { to: '/invoices', label: 'Invoices', icon: Receipt },
    { to: '/loan-requests', label: 'Loan Requests', icon: Bell, badgeKey: 'requests' },
    { to: '/calculator', label: 'Calculator', icon: Calculator, public: true },
];

const Navbar = ({ entryStage = 'done' }) => {
    const shouldReduceMotion = useReducedMotion();
    const [introEnabled] = useState(() => !shouldReduceMotion && entryStage !== 'done');
    const isWaitingForIris = introEnabled && (entryStage === 'center' || entryStage === 'glide');
    const useIntroTransition = introEnabled && !isWaitingForIris;
    const { data: lender } = useLender();
    const { user: authUser } = useAuthStore();
    const location = useLocation();
    const { unreadRequests, unreadChats } = useNotificationStore();
    const totalUnreadChats = Object.values(unreadChats).reduce((s, n) => s + n, 0);
    const displayName = lender?.ownerName || authUser?.username || '';
    const user = authUser ? { username: displayName } : null;
    const businessName = lender?.businessName || '';

    const getBadgeCount = (link) => {
        if (link.badgeKey === 'requests') return unreadRequests + totalUnreadChats;
        return 0;
    };

    const [mobileOpen, setMobileOpen] = useState(false);

    // Close mobile menu on route change
    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    // Close mobile drawer on escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && mobileOpen) {
                setMobileOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileOpen]);

    const checkActive = (link) => {
        if (link.matchExact) {
            return location.pathname === link.to || (link.to === '/' && location.pathname === '/dashboard');
        }
        return location.pathname.startsWith(link.to);
    };

    const visibleLinks = user ? navLinks : navLinks.filter(l => l.public);

    return (
        <>
            {/* ========================================================================= */}
            {/* DESKTOP STANDALONE TOP-LEFT BRAND LOGO + SLIM ICON-RAIL PILL (md+)       */}
            {/* ========================================================================= */}
            <Link
                to="/"
                className="hidden md:flex fixed top-5 left-5 z-40 w-10 h-10 rounded-xl items-center justify-center shadow-sm hover:scale-105 transition-transform focus-visible:ring-2 focus-visible:ring-primary focus:outline-none group"
                aria-label={businessName ? `${businessName} Dashboard` : 'Money Lender Dashboard'}
            >
                <BrandLogo size={40} />
                <div
                    role="tooltip"
                    className="absolute left-full ml-3 px-2.5 py-1 bg-gray-900 dark:bg-gray-800 text-white text-[12px] font-medium rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 shadow-lg z-50"
                >
                    {businessName || 'Money Lender'}
                </div>
            </Link>

            <motion.aside
                aria-label="Lending workspace navigation"
                initial={false}
                animate={
                    isWaitingForIris
                        ? { opacity: 0, scaleY: 0.06, y: -16 }
                        : { opacity: 1, scaleY: 1, y: 0 }
                }
                transition={
                    useIntroTransition
                        ? { duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }
                        : { duration: 0 }
                }
                style={{ transformOrigin: 'top center' }}
                className="hidden md:flex fixed top-20 bottom-24 left-4 w-[56px] z-40 bg-white/95 dark:bg-[#141722] border border-[#c9dcfa]/70 dark:border-white/[0.08] shadow-[0_8px_30px_rgba(12,13,18,0.06)] dark:shadow-2xl rounded-full flex-col items-center justify-between py-2.5 select-none transition-colors"
            >
                {/* Top Group: Primary Navigation Icons */}
                <nav className="flex flex-col items-center gap-1.5 w-full" aria-label="Main menu">
                    {visibleLinks.map((link, index) => {
                        const Icon = link.icon;
                        const active = checkActive(link);
                        const badge = getBadgeCount(link);

                        return (
                            <motion.div
                                key={link.to}
                                initial={false}
                                animate={
                                    isWaitingForIris
                                        ? { opacity: 0, y: -14, scale: 0.72 }
                                        : { opacity: 1, y: 0, scale: 1 }
                                }
                                transition={
                                    useIntroTransition
                                        ? {
                                              duration: 0.38,
                                              delay: 0.3 + index * 0.07,
                                              ease: [0.22, 1, 0.36, 1],
                                          }
                                        : { duration: 0 }
                                }
                            >
                                <Link
                                    to={link.to}
                                    aria-current={active ? 'page' : undefined}
                                    aria-label={link.label}
                                    className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-colors group focus-visible:ring-2 focus-visible:ring-primary focus:outline-none ${
                                        active
                                            ? 'text-white'
                                            : 'text-[#505a63] dark:text-gray-400 hover:bg-[#e8f1fc] dark:hover:bg-white/[0.08] hover:text-[#0c0d12] dark:hover:text-white'
                                    }`}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="desktopNavActivePill"
                                            className="absolute inset-0 rounded-full bg-[#0c0d12] dark:bg-[#494FDF] shadow-xs z-0"
                                            transition={{
                                                duration: 0.25,
                                                ease: [0.22, 1, 0.36, 1],
                                            }}
                                        />
                                    )}
                                    <Icon
                                        size={19}
                                        weight={active ? 'fill' : 'regular'}
                                        className="relative z-10 shrink-0"
                                    />

                                    {badge > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 z-20 flex items-center justify-center min-w-[17px] h-[17px] px-1 text-[10px] font-bold text-white bg-[#ff4d4f] rounded-full ring-2 ring-white dark:ring-[#141722]">
                                            {badge > 9 ? '9+' : badge}
                                        </span>
                                    )}

                                    <div
                                        role="tooltip"
                                        className="absolute left-full ml-3 px-2.5 py-1 bg-gray-900 dark:bg-gray-800 text-white text-[12px] font-medium rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 shadow-lg z-50"
                                    >
                                        {link.label}
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </nav>

                {/* Bottom Group inside Pill: Settings & Theme */}
                <div className="flex flex-col items-center gap-1.5 pt-2 border-t border-gray-100 dark:border-white/[0.08] w-9">
                    {user && (
                        <motion.div
                            initial={false}
                            animate={
                                isWaitingForIris
                                    ? { opacity: 0, y: -14, scale: 0.72 }
                                    : { opacity: 1, y: 0, scale: 1 }
                            }
                            transition={
                                useIntroTransition
                                    ? {
                                          duration: 0.38,
                                          delay: 0.3 + visibleLinks.length * 0.07,
                                          ease: [0.22, 1, 0.36, 1],
                                      }
                                    : { duration: 0 }
                            }
                        >
                            <Link
                                to="/settings"
                                aria-label="Settings"
                                className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-colors group focus-visible:ring-2 focus-visible:ring-primary focus:outline-none ${
                                    location.pathname.startsWith('/settings')
                                        ? 'bg-[#0c0d12] dark:bg-[#494FDF] text-white'
                                        : 'text-[#505a63] dark:text-gray-400 hover:bg-[#e8f1fc] dark:hover:bg-white/[0.08] hover:text-[#0c0d12] dark:hover:text-white'
                                }`}
                            >
                                <Gear size={19} weight="regular" />
                                <div
                                    role="tooltip"
                                    className="absolute left-full ml-3 px-2.5 py-1 bg-gray-900 dark:bg-gray-800 text-white text-[12px] font-medium rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 shadow-lg z-50"
                                >
                                    Settings
                                </div>
                            </Link>
                        </motion.div>
                    )}
                </div>
            </motion.aside>

            {/* Bottom-Left Outside Pill: Logout & User Avatar */}
            {user && (
                <div className="hidden md:flex fixed bottom-4 left-4 w-[56px] z-40 flex-col items-center gap-2">
                    <motion.div
                        initial={false}
                        animate={
                            isWaitingForIris
                                ? { opacity: 0, y: -10, scale: 0.7 }
                                : { opacity: 1, y: 0, scale: 1 }
                        }
                        transition={
                            useIntroTransition
                                ? {
                                      duration: 0.38,
                                      delay: 0.3 + (visibleLinks.length + 1) * 0.07,
                                      ease: [0.22, 1, 0.36, 1],
                                  }
                                : { duration: 0 }
                        }
                    >
                        <button
                            type="button"
                            onClick={() => {
                                window.location.href = '/signout';
                            }}
                            aria-label="Log out"
                            className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#505a63] dark:text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-white/80 dark:hover:bg-rose-950/30 transition-colors cursor-pointer group focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                        >
                            <SignOut size={18} weight="regular" />
                            <div
                                role="tooltip"
                                className="absolute left-full ml-3 px-2.5 py-1 bg-gray-900 dark:bg-gray-800 text-white text-[12px] font-medium rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 shadow-lg z-50"
                            >
                                Log Out
                            </div>
                        </button>
                    </motion.div>

                    <motion.div
                        initial={false}
                        animate={
                            isWaitingForIris
                                ? { opacity: 0, y: -10, scale: 0.7 }
                                : { opacity: 1, y: 0, scale: 1 }
                        }
                        transition={
                            useIntroTransition
                                ? {
                                      duration: 0.38,
                                      delay: 0.3 + (visibleLinks.length + 2) * 0.07,
                                      ease: [0.22, 1, 0.36, 1],
                                  }
                                : { duration: 0 }
                        }
                    >
                        <Link
                            to="/settings"
                            className="relative w-9 h-9 rounded-full overflow-hidden bg-[#0c0d12] dark:bg-[#202738] border border-white/80 dark:border-white/15 text-white flex items-center justify-center font-bold text-xs shadow-sm hover:scale-105 transition-transform group focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                            aria-label={`Workspace Profile: ${displayName || user.username}`}
                        >
                            {lender?.companyStamp ? (
                                <img
                                    src={lender.companyStamp}
                                    alt="Company Stamp"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span>{(displayName || user.username)?.charAt(0).toUpperCase() || 'U'}</span>
                            )}
                            <div
                                role="tooltip"
                                className="absolute left-full ml-3 px-2.5 py-1 bg-gray-900 dark:bg-gray-800 text-white text-[12px] font-medium rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 shadow-lg z-50"
                            >
                                {displayName || user.username}
                            </div>
                        </Link>
                    </motion.div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* MOBILE TOP NAVIGATION BAR (< md)                                          */}
            {/* ========================================================================= */}
            <header
                className="md:hidden fixed top-0 left-0 right-0 h-14 z-40 bg-white/95 dark:bg-[#141722]/95 backdrop-blur-md border-b-2 border-[#0c0d12] dark:border-[#283044] shadow-[0_2px_0px_#0c0d12] dark:shadow-[0_2px_0px_#000000] px-4 flex items-center justify-between transition-colors"
                aria-label="Mobile workspace header"
            >
                {/* Brand & Workspace Identity */}
                <Link
                    to="/"
                    className="flex items-center gap-2.5 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
                    aria-label="Dashboard"
                >
                    <div className="w-8 h-8 rounded-lg bg-[#0c0d12] dark:bg-[#202738] dark:border dark:border-white/10 text-white flex items-center justify-center shrink-0 shadow-2xs overflow-hidden transition-colors">
                        {lender?.companyStamp ? (
                            <img
                                src={lender.companyStamp}
                                alt="Company Stamp"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <Bank size={18} weight="regular" />
                        )}
                    </div>
                    <span className="text-[14px] font-semibold text-gray-900 dark:text-white tracking-tight truncate max-w-[180px]">
                        {businessName || 'Money Lender'}
                    </span>
                </Link>

                {/* Right controls: Hamburger */}
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={mobileOpen}
                    >
                        {mobileOpen ? <X size={20} weight="regular" /> : <List size={20} weight="regular" />}
                    </button>
                </div>
            </header>

            {/* ========================================================================= */}
            {/* MOBILE NAVIGATION DRAWER (Slide-out from left)                             */}
            {/* ========================================================================= */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="fixed inset-0 z-50 bg-black/50 dark:bg-black/80 md:hidden backdrop-blur-xs"
                            onClick={() => setMobileOpen(false)}
                            aria-hidden="true"
                        />

                        {/* Slide-out Drawer Panel (Transitions.dev 07-panel-reveal.md: Open 400ms, Close 350ms) */}
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{
                                duration: 0.4,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white dark:bg-[#141722] border-r-2 border-[#0c0d12] dark:border-[#283044] shadow-[4px_0px_0px_#0c0d12] dark:shadow-[4px_0px_0px_#000000] flex flex-col justify-between p-4 md:hidden"
                            role="dialog"
                            aria-modal="true"
                            aria-label="Navigation drawer"
                        >
                            {/* Drawer Header */}
                            <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-8 h-8 rounded-lg bg-[#0c0d12] dark:bg-[#202738] dark:border dark:border-white/10 text-white flex items-center justify-center shrink-0 overflow-hidden transition-colors">
                                        {lender?.companyStamp ? (
                                            <img
                                                src={lender.companyStamp}
                                                alt="Company Stamp"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <Bank size={18} weight="regular" />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                            {businessName || 'Money Lender'}
                                        </p>
                                        <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate">
                                            Lending Workspace
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setMobileOpen(false)}
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.06]"
                                    aria-label="Close navigation"
                                >
                                    <X size={18} weight="regular" />
                                </button>
                            </div>

                            {/* Drawer Links */}
                            <div className="py-4 space-y-1 overflow-y-auto flex-1">
                                {visibleLinks.map((link) => {
                                    const Icon = link.icon;
                                    const active = checkActive(link);
                                    const badge = getBadgeCount(link);

                                    return (
                                        <Link
                                            key={link.to}
                                            to={link.to}
                                            aria-current={active ? 'page' : undefined}
                                            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-colors ${active
                                                    ? 'bg-primary/10 text-primary dark:text-primary-bright font-semibold'
                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/[0.04]'
                                                }`}
                                        >
                                            <Icon
                                                size={18}
                                                weight="regular"
                                                className={`shrink-0 ${active
                                                        ? 'text-primary dark:text-primary-bright'
                                                        : 'text-gray-400 dark:text-gray-500'
                                                    }`}
                                            />
                                            <span className="truncate">{link.label}</span>
                                            {badge > 0 && (
                                                <NotificationBadge count={badge} className="ml-auto" />
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>

                            {/* Drawer Bottom Workspace & User Card */}
                            <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2">
                                {user && (
                                    <>
                                        <Link
                                            to="/settings"
                                            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-gray-50/80 dark:bg-white/[0.03] hover:bg-gray-100 dark:hover:bg-white/[0.06] transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-[#0c0d12] dark:bg-[#202738] dark:border dark:border-white/10 text-white flex items-center justify-center overflow-hidden shrink-0 transition-colors">
                                                {lender?.companyStamp ? (
                                                    <img
                                                        src={lender.companyStamp}
                                                        alt="Company Stamp"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <span className="text-[12px] font-bold leading-none">
                                                        {user.username?.charAt(0).toUpperCase() || 'U'}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                                    {user.username}
                                                </p>
                                                <p className="text-[11px] text-gray-400 dark:text-gray-500">
                                                    Workspace Settings
                                                </p>
                                            </div>
                                            <Gear size={18} weight="regular" className="text-gray-400 dark:text-gray-500 shrink-0" />
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMobileOpen(false);
                                                window.location.href = '/signout';
                                            }}
                                            className="flex items-center gap-2.5 w-full text-left px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50/80 dark:hover:bg-red-950/20 transition-colors"
                                        >
                                            <SignOut size={18} weight="regular" />
                                            <span>Log out</span>
                                        </button>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default memo(Navbar);
