import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle,
    FileText,
    Users,
    Receipt,
    Clock,
    ShieldCheck,
} from '@phosphor-icons/react';

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

/**
 * AuthShowcase — Editorial Dark Ink Showcase with Real Product Preview
 * Replaces generic KPI mockup cards with the actual dashboard workspace preview,
 * adapting dynamically between Lender Login, Borrower Portal, and Registration.
 */
const AuthShowcase = ({ mode = 'login', role = 'lender' }) => {
    const viewKey = mode === 'register' ? 'register' : `login-${role}`;

    return (
        <div className="relative h-full w-full bg-[#0c0d12] text-white flex flex-col justify-between p-8 xl:p-12 overflow-hidden border-l border-white/[0.08]">
            {/* Subtle Architectural Grid + Deep Blue Spotlight */}
            <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none opacity-[0.07]"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
                    backgroundSize: '44px 44px',
                }}
            />
            <div
                aria-hidden="true"
                className="absolute -top-24 -right-24 w-[460px] h-[460px] rounded-full bg-[#2563EB]/20 blur-[130px] pointer-events-none"
            />
            <div
                aria-hidden="true"
                className="absolute -bottom-32 -left-16 w-[380px] h-[380px] rounded-full bg-[#2563EB]/10 blur-[120px] pointer-events-none"
            />

            {/* Top Editorial Header */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={`${viewKey}-header`}
                    initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -6, filter: 'blur(2px)' }}
                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                    className="relative z-10 max-w-lg"
                >
                    <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-400 mb-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                        {mode === 'register'
                            ? 'Workspace Setup'
                            : role === 'borrower'
                            ? 'Borrower Portal'
                            : 'Lender Console'}
                    </div>

                    <h2 className="text-2xl xl:text-[32px] font-bold tracking-tight text-white leading-[1.15]">
                        {mode === 'register' ? (
                            <>
                                Launch your lending desk <br />
                                <span className="text-slate-400">in under two minutes.</span>
                            </>
                        ) : role === 'borrower' ? (
                            <>
                                Clear loan tracking <br />
                                <span className="text-slate-400">for every borrower.</span>
                            </>
                        ) : (
                            <>
                                Your lending workspace, <br />
                                <span className="text-slate-400">built for clarity.</span>
                            </>
                        )}
                    </h2>

                    <p className="mt-2.5 text-sm text-slate-400 leading-relaxed max-w-md">
                        {mode === 'register'
                            ? 'Create your account once to manage borrowers, issue loans, and generate verified payment receipts.'
                            : role === 'borrower'
                            ? 'Check application progress, review repayment schedules, and download receipts anytime.'
                            : 'Manage borrower records, active loans, collections, and invoices from a single ledger.'}
                    </p>
                </motion.div>
            </AnimatePresence>

            {/* Center Visual: Adapts by Mode & Role */}
            <div className="relative z-10 my-6 flex-1 flex items-center">
                <AnimatePresence mode="wait">
                    {mode === 'register' ? (
                        <motion.div
                            key="register-visual"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                            className="w-full max-w-lg space-y-4"
                        >
                            {/* 3-Step Onboarding Checklist */}
                            <div className="rounded-2xl bg-[#141720]/90 border border-white/[0.08] p-5 space-y-4 shadow-2xl">
                                {[
                                    {
                                        step: '01',
                                        title: 'Configure business profile',
                                        desc: 'Add your business name, stamp, and default interest policy.',
                                        icon: ShieldCheck,
                                    },
                                    {
                                        step: '02',
                                        title: 'Add borrowers & issue loans',
                                        desc: 'Create structured loan schedules with automatic EMI math.',
                                        icon: Users,
                                    },
                                    {
                                        step: '03',
                                        title: 'Record payments & receipts',
                                        desc: 'Log collections and export PDF invoices in one click.',
                                        icon: Receipt,
                                    },
                                ].map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div key={item.step} className="flex items-start gap-3.5">
                                            <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                                                <Icon size={16} weight="bold" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-mono text-slate-500">
                                                        {item.step}
                                                    </span>
                                                    <h3 className="text-xs font-semibold text-white">
                                                        {item.title}
                                                    </h3>
                                                </div>
                                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                                    {item.desc}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Compact Real Dashboard Peek */}
                            <div className="rounded-xl border border-white/10 bg-[#141720] overflow-hidden shadow-2xl">
                                <div className="px-3.5 py-2 border-b border-white/[0.06] flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-white/20" />
                                        <span className="w-2 h-2 rounded-full bg-white/20" />
                                        <span className="w-2 h-2 rounded-full bg-white/20" />
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-500">
                                        dashboard preview
                                    </span>
                                </div>
                                <div className="relative h-36 overflow-hidden">
                                    <img
                                        src="/actual-dashboard.png"
                                        alt="Money Lender workspace preview"
                                        className="w-full h-full object-cover object-top"
                                    />
                                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0c0d12] to-transparent" />
                                </div>
                            </div>
                        </motion.div>
                    ) : role === 'borrower' ? (
                        <motion.div
                            key="borrower-visual"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                            className="w-full max-w-lg space-y-3.5"
                        >
                            <div className="rounded-2xl bg-[#141720]/90 border border-white/[0.08] p-5 space-y-4 shadow-2xl">
                                {[
                                    {
                                        title: 'Submit Financing Request',
                                        desc: 'Apply directly to a verified lender with transparent terms.',
                                        badge: 'Step 1',
                                        icon: FileText,
                                    },
                                    {
                                        title: 'Live Application Tracking',
                                        desc: 'Check approval updates anytime using your reference ID.',
                                        badge: 'Step 2',
                                        icon: Clock,
                                    },
                                    {
                                        title: 'Repayment & Receipt History',
                                        desc: 'View remaining balance and download payment confirmations.',
                                        badge: 'Step 3',
                                        icon: CheckCircle,
                                    },
                                ].map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div
                                            key={item.title}
                                            className="flex items-start gap-3.5 p-3 rounded-xl bg-white/[0.02] border border-white/[0.05]"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-400/20 flex items-center justify-center text-blue-400 shrink-0">
                                                <Icon size={16} weight="bold" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <h3 className="text-xs font-semibold text-white">
                                                        {item.title}
                                                    </h3>
                                                    <span className="text-[10px] font-mono text-slate-400">
                                                        {item.badge}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                                    {item.desc}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="lender-visual"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                            className="w-full max-w-xl"
                        >
                            {/* Framed Real Product Preview */}
                            <div className="rounded-2xl border border-white/15 bg-[#141720] shadow-[0_28px_80px_rgba(0,0,0,0.65)] overflow-hidden">
                                {/* Window Chrome */}
                                <div className="px-4 py-2.5 bg-[#11131a] border-b border-white/[0.07] flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                                        <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                                        <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                                    </div>
                                    <span className="text-[11px] font-mono text-slate-400">
                                        app.moneylender / dashboard
                                    </span>
                                    <span className="w-10" />
                                </div>

                                {/* Actual Dashboard Screenshot */}
                                <div className="relative bg-[#dde8f7]">
                                    <img
                                        src="/actual-dashboard.png"
                                        alt="Money Lender Dashboard"
                                        className="w-full h-auto block object-cover object-top"
                                    />
                                </div>
                            </div>

                            {/* Subtle Capability Strip */}
                            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                                <span className="inline-flex items-center gap-1.5">
                                    <Users size={14} className="text-blue-400" />
                                    Borrower Ledger
                                </span>
                                <span className="text-slate-700">•</span>
                                <span className="inline-flex items-center gap-1.5">
                                    <FileText size={14} className="text-blue-400" />
                                    EMI Schedules
                                </span>
                                <span className="text-slate-700">•</span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Receipt size={14} className="text-blue-400" />
                                    Instant PDF Receipts
                                </span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Bottom Proof Strip */}
            <div className="relative z-10 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-slate-500">
                <span>Money Lender Workspace</span>
                <span>Authenticated &amp; Encrypted</span>
            </div>
        </div>
    );
};

export default AuthShowcase;
