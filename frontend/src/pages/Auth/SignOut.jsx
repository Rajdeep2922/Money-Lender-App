import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Home, Lock } from 'lucide-react';
import { useLogout } from '../../hooks/useAuth';
import BrandLogo from '../../components/common/BrandLogo';

const SignOut = () => {
    const logoutMutation = useLogout();

    useEffect(() => {
        // Automatically logout when this page loads
        logoutMutation.mutate(undefined, {
            onSuccess: () => {
                // Logout successful, user can sign in again or return home
            },
            onError: () => {
                // Even on error, clear local state
            },
        });
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#FFFFFF] via-[#F6F9FF] to-[#EEF4FF] flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
            {/* Subtle top ambient blue wash */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[640px] h-[320px] rounded-full bg-blue-500/[0.06] blur-3xl"
            />

            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md relative z-10 flex flex-col items-center"
            >
                {/* Official Brand Header */}
                <Link
                    to="/landing"
                    className="mb-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
                >
                    <BrandLogo
                        size={36}
                        showWordmark
                        gapClassName="gap-2.5"
                        wordmarkClassName="text-xl font-bold tracking-tight text-slate-900"
                    />
                </Link>

                {/* Main Card */}
                <div className="w-full bg-white rounded-2xl border border-slate-200/85 shadow-[0_20px_50px_-16px_rgba(15,23,42,0.08)] p-7 sm:p-9 text-center">
                    <div className="mx-auto mb-5 w-12 h-12 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                        <CheckCircle2 className="w-6 h-6" strokeWidth={2} />
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        You&rsquo;ve been signed out
                    </h1>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                        Your <span className="font-semibold text-slate-800">Money Lender</span> session has been securely ended. Sign back in anytime or return to the homepage.
                    </p>

                    <div className="mt-7 space-y-3">
                        <Link
                            to="/login"
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.99] text-white text-sm font-semibold py-3 px-4 shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                        >
                            <span>Sign In Again</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>

                        <Link
                            to="/landing"
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 text-sm font-medium py-3 px-4 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
                        >
                            <Home className="w-4 h-4 text-slate-500" />
                            <span>Back to Home</span>
                        </Link>
                    </div>
                </div>

                {/* Subtle Security Footer */}
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Session cleared • Money Lender</span>
                </div>
            </motion.div>
        </div>
    );
};

export default SignOut;
