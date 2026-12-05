import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Navbar from './Navbar';
import BrandLogo from './BrandLogo';

// Transitions.dev — Fast exit so new page's header blur + staggered card cascade can lead cleanly
const pageVariants = {
    initial: {
        opacity: 0,
    },
    animate: {
        opacity: 1,
        transition: {
            duration: 0.14,
            ease: [0.22, 1, 0.36, 1],
        },
    },
    exit: {
        opacity: 0,
        y: -4,
        filter: 'blur(2px)',
        transition: {
            duration: 0.1,
            ease: [0.4, 0, 0.2, 1],
        },
    },
};

export const Layout = () => {
    const location = useLocation();
    const shouldReduceMotion = useReducedMotion();

    const [stage, setStage] = useState(() => {
        if (shouldReduceMotion) return 'done';
        try {
            return sessionStorage.getItem('dashboard_entry_reveal') === '1' ? 'center' : 'done';
        } catch {
            return 'done';
        }
    });

    // Preload primary sidebar route chunks on idle so first tab switches never stall on Suspense
    useEffect(() => {
        const preloadRoutes = () => {
            import('../../pages/Customers/CustomerList');
            import('../../pages/Loans/LoanList');
            import('../../pages/Payments/PaymentList');
            import('../../pages/Invoices/InvoiceList');
            import('../../pages/LoanRequests/IncomingRequests');
            import('../../pages/Public/LoanCalculator');
            import('../../pages/Settings');
        };

        if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
            const id = window.requestIdleCallback(preloadRoutes, { timeout: 1500 });
            return () => window.cancelIdleCallback(id);
        }
        const t = setTimeout(preloadRoutes, 600);
        return () => clearTimeout(t);
    }, []);

    // 3-stage post-login sequence: center (420ms) -> glide to top-left (550ms) -> iris reveal (1000ms) -> done
    useEffect(() => {
        if (stage === 'done') return;

        if (stage === 'center') {
            const t = setTimeout(() => setStage('glide'), 420);
            return () => clearTimeout(t);
        }

        if (stage === 'glide') {
            const t = setTimeout(() => setStage('iris'), 550);
            return () => clearTimeout(t);
        }

        if (stage === 'iris') {
            // Safety fallback in case animationEnd doesn't fire (e.g. background tab)
            const t = setTimeout(() => {
                try {
                    sessionStorage.removeItem('dashboard_entry_reveal');
                } catch {
                    // ignore
                }
                setStage('done');
            }, 1150);
            return () => clearTimeout(t);
        }
    }, [stage]);

    const handleRevealComplete = (e) => {
        if (e.animationName === 'dashboardIrisReveal') {
            try {
                sessionStorage.removeItem('dashboard_entry_reveal');
            } catch {
                // ignore
            }
            setStage('done');
        }
    };

    const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 768 : true;
    const targetX = isDesktop ? 40 : 32;
    const targetY = isDesktop ? 40 : 28;

    return (
        <div className="relative min-h-screen">
            {/* Dark radial backdrop + flying logo during post-login intro */}
            {stage !== 'done' && (
                <>
                    <div
                        aria-hidden="true"
                        className="fixed inset-0 z-0 pointer-events-none"
                        style={{
                            background: 'radial-gradient(circle at 50% 45%, #1c273d 0%, #0b0f18 65%, #05070b 100%)',
                        }}
                    />

                    {/* Flying Money Lender logo: starts center, glides to top-left sidebar logo, fades into real logo */}
                    <motion.div
                        aria-hidden="true"
                        className="fixed z-50 pointer-events-none"
                        initial={{
                            left: '50vw',
                            top: '50vh',
                            x: '-50%',
                            y: '-50%',
                            scale: 0.75,
                            opacity: 0,
                        }}
                        animate={
                            stage === 'center'
                                ? {
                                      left: '50vw',
                                      top: '50vh',
                                      x: '-50%',
                                      y: '-50%',
                                      scale: 1.25,
                                      opacity: 1,
                                  }
                                : stage === 'glide'
                                ? {
                                      left: `${targetX}px`,
                                      top: `${targetY}px`,
                                      x: '-50%',
                                      y: '-50%',
                                      scale: 1,
                                      opacity: 1,
                                  }
                                : {
                                      left: `${targetX}px`,
                                      top: `${targetY}px`,
                                      x: '-50%',
                                      y: '-50%',
                                      scale: 1,
                                      opacity: 0,
                                  }
                        }
                        transition={
                            stage === 'center'
                                ? { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
                                : stage === 'glide'
                                ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
                                : { duration: 0.2, ease: 'easeOut' }
                        }
                    >
                        <BrandLogo size={40} className="shadow-[0_0_30px_rgba(73,79,223,0.45)] rounded-xl" />
                    </motion.div>
                </>
            )}

            <div
                onAnimationEnd={handleRevealComplete}
                className={`relative z-10 min-h-screen bg-[#dde8f7] dark:bg-[#07090d] text-gray-900 dark:text-white transition-colors duration-200 flex flex-col ${
                    stage === 'center' || stage === 'glide'
                        ? 'dashboard-iris-hidden'
                        : stage === 'iris'
                        ? 'dashboard-iris-enter'
                        : ''
                }`}
            >
                {/* Workspace Navigation (Slim Icon-Rail on desktop, Top Header on mobile) */}
                <Navbar entryStage={stage} />

                {/* Subtle Framed Workspace Shell: Hugs the slim rail and expands full-width */}
                <div className="flex-1 flex flex-col md:my-3 md:mr-3 md:ml-[86px] md:rounded-[28px] bg-[#edf4fc] dark:bg-[#0c0e14] md:border md:border-white/80 dark:md:border-white/[0.06] md:shadow-[0_8px_40px_rgba(15,23,42,0.04)] transition-all duration-200">
                    <main className="pt-20 md:pt-6 px-4 sm:px-6 lg:px-8 pb-10 w-full">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={location.pathname}
                                variants={pageVariants}
                                initial="initial"
                                animate="animate"
                                exit="exit"
                            >
                                <Outlet />
                            </motion.div>
                        </AnimatePresence>
                    </main>
                </div>
            </div>
        </div>
    );
};

export default Layout;
