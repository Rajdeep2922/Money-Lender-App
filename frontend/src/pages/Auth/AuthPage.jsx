import React, { useState, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
    ArrowLeft,
    ArrowRight,
    CircleNotch,
    WarningCircle,
    Eye,
    EyeSlash,
    UserCheck,
    MagnifyingGlass,
    FilePlus,
    ShieldCheck,
    EnvelopeSimple,
    LockKey,
    User,
} from '@phosphor-icons/react';
import toast from 'react-hot-toast';
import BrandLogo from '../../components/common/BrandLogo';
import { useLogin, useRegister } from '../../hooks/useAuth';
import PublicLoanFlow from '../Public/PublicLoanFlow';
import TrackLoanRequest from '../Public/TrackLoanRequest';
import AuthIllustration from './components/AuthIllustration';

const SLIDE_TRANSITION = {
    duration: 0.62,
    ease: [0.22, 1, 0.36, 1],
};

/**
 * AuthPage — Dribbble-Matched Dark FinTech Split-Screen Authentication
 * Both the form container (#1D2232) and the illustrated welcome curtain (#252D62)
 * glide smoothly across each other between Sign In (/login) and Sign Up (/register),
 * while preserving all existing auth logic, portal switching, and modals.
 */
const AuthPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const shouldReduceMotion = useReducedMotion();
    const isSignUp = location.pathname === '/register';

    const loginMutation = useLogin();
    const registerMutation = useRegister();

    // Login state
    const [activeTab, setActiveTab] = useState('lender'); // 'lender' | 'borrower'
    const [loginData, setLoginData] = useState({ identifier: '', password: '' });
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [showLoanFlow, setShowLoanFlow] = useState(false);
    const [showTracker, setShowTracker] = useState(false);

    // Register state
    const [registerData, setRegisterData] = useState({ email: '', username: '', password: '' });
    const [showRegisterPassword, setShowRegisterPassword] = useState(false);
    const [showOptionalHandle, setShowOptionalHandle] = useState(false);

    const passwordScore = useMemo(() => {
        const pwd = registerData.password;
        if (!pwd) return 0;
        let score = 0;
        if (pwd.length >= 6) score += 1;
        if (pwd.length >= 8) score += 1;
        if (/[0-9]/.test(pwd)) score += 1;
        if (/[^A-Za-z0-9]/.test(pwd) || /[A-Z]/.test(pwd)) score += 1;
        return score;
    }, [registerData.password]);

    const strengthLabel = useMemo(() => {
        if (!registerData.password) return '';
        if (passwordScore <= 1) return 'Weak (min 6 chars)';
        if (passwordScore === 2) return 'Fair';
        if (passwordScore === 3) return 'Good';
        return 'Strong';
    }, [registerData.password, passwordScore]);

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await loginMutation.mutateAsync({
                identifier: loginData.identifier,
                email: loginData.identifier,
                password: loginData.password,
            });
            const redirectTo = response.data?.redirectTo || '/';
            navigate(redirectTo);
        } catch {
            // Handled via loginMutation.error
        }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        if (registerData.password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }
        try {
            await registerMutation.mutateAsync({
                email: registerData.email.trim(),
                username: registerData.username.trim() || undefined,
                password: registerData.password,
            });
            navigate('/login');
        } catch {
            // Handled via registerMutation.error
        }
    };

    const isLoginLoading = loginMutation.isPending;
    const loginError = loginMutation.error;
    const isRegisterLoading = registerMutation.isPending;
    const registerError = registerMutation.error;

    const slideTransition = shouldReduceMotion ? { duration: 0 } : SLIDE_TRANSITION;

    // Subtle 3D perspective tilt on desktop pointer movement
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const smoothX = useSpring(mouseX, { stiffness: 180, damping: 24 });
    const smoothY = useSpring(mouseY, { stiffness: 180, damping: 24 });
    const rotateX = useTransform(smoothY, [-0.5, 0.5], [2.2, -2.2]);
    const rotateY = useTransform(smoothX, [-0.5, 0.5], [-2.2, 2.2]);

    const handleCardMouseMove = (e) => {
        if (shouldReduceMotion || window.innerWidth < 768) return;
        const rect = e.currentTarget.getBoundingClientRect();
        mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
        mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
    };

    const handleCardMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    return (
        <>
            <div className="min-h-screen w-full bg-[#10131D] text-[#F5F7FA] flex items-center justify-center p-4 sm:p-6 lg:p-10 antialiased selection:bg-[#35C3D2]/25 relative overflow-hidden">
                {/* Tiled Ghosted Auth Card Backdrop (Matching Dribbble Reference Framing) */}
                <div
                    aria-hidden="true"
                    className="hidden md:grid grid-cols-3 gap-6 absolute -inset-12 pointer-events-none opacity-55 -rotate-2 scale-105"
                >
                    {[...Array(6)].map((_, idx) => (
                        <div
                            key={idx}
                            className="rounded-2xl border border-white/[0.07] bg-[#1D2232] shadow-[0_18px_45px_rgba(0,0,0,0.45)] overflow-hidden flex min-h-[255px]"
                        >
                            <div
                                className={`w-1/2 p-5 flex flex-col justify-between ${
                                    idx % 2 === 0 ? 'bg-[#252D62]' : 'bg-[#1D2232]'
                                }`}
                            >
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-md bg-[#35C3D2]/25 border border-[#35C3D2]/40" />
                                    <div className="h-2 w-16 rounded-full bg-white/20" />
                                </div>
                                <div className="space-y-2">
                                    <div className="h-2.5 w-4/5 rounded-full bg-white/25" />
                                    <div className="h-2 w-3/5 rounded-full bg-white/15" />
                                    <div className="h-6 w-20 rounded-md bg-[#35C3D2]/35 border border-[#35C3D2]/30 mt-2" />
                                </div>
                                <div className="h-14 rounded-xl bg-[#10131D]/45 border border-white/10" />
                            </div>
                            <div
                                className={`w-1/2 p-5 flex flex-col justify-between ${
                                    idx % 2 === 1 ? 'bg-[#252D62]' : 'bg-[#22283A]'
                                }`}
                            >
                                <div className="h-3 w-1/3 rounded-full bg-white/20 mx-auto" />
                                <div className="space-y-2.5">
                                    <div className="h-7 rounded-md bg-[#343B50]/80 border border-[#46516A]/60" />
                                    <div className="h-7 rounded-md bg-[#343B50]/80 border border-[#46516A]/60" />
                                    <div className="h-7 rounded-md bg-[#35C3D2]/30" />
                                </div>
                                <div className="h-2 w-2/3 rounded-full bg-white/15 mx-auto" />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Atmospheric Vignette Overlay */}
                <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none backdrop-blur-[1.5px]"
                    style={{
                        background:
                            'radial-gradient(circle at 50% 50%, rgba(16,19,29,0.38) 0%, rgba(10,12,20,0.8) 85%)',
                    }}
                />

                {/* 3D Perspective Stage for Main Split-Screen FinTech Auth Card */}
                <div
                    className="relative z-10 w-full max-w-[1040px]"
                    style={{ perspective: '1400px' }}
                    onMouseMove={handleCardMouseMove}
                    onMouseLeave={handleCardMouseLeave}
                >
                <motion.div
                    style={
                        shouldReduceMotion
                            ? undefined
                            : {
                                  rotateX,
                                  rotateY,
                                  transformStyle: 'preserve-3d',
                              }
                    }
                    className="relative w-full md:min-h-[640px] rounded-2xl bg-[#1D2232] border border-white/[0.12] shadow-[0_38px_95px_-15px_rgba(0,0,0,0.82),0_0_0_1px_rgba(255,255,255,0.06),inset_0_1px_0_rgba(255,255,255,0.16)] overflow-hidden"
                >
                    {/* ========================================================= */}
                    {/* SLIDING ILLUSTRATION / WELCOME PANEL (Desktop md+)        */}
                    {/* Carries its logo, copy, CTA & illustration across 0%<->100% */}
                    {/* ========================================================= */}
                    <motion.div
                        initial={false}
                        animate={{ x: isSignUp ? '100%' : '0%' }}
                        transition={slideTransition}
                        className="hidden md:flex md:flex-col md:justify-between md:absolute md:inset-y-0 md:left-0 md:w-1/2 z-20 p-8 lg:p-10 overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)]"
                        style={{
                            background:
                                'linear-gradient(155deg, #2D3673 0%, #252D62 52%, #191F48 100%)',
                        }}
                    >
                        {/* Subtle Diagonal Facets Matching Reference */}
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none opacity-25"
                            style={{
                                background:
                                    'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 45%, rgba(0,0,0,0.25) 100%)',
                            }}
                        />

                        <div className="relative z-10 flex flex-col items-center text-center pt-2">
                            <Link
                                to="/"
                                aria-label="Money Lender Home"
                                className="mb-4 hover:scale-105 transition-transform"
                            >
                                <BrandLogo size={44} className="rounded-xl shadow-[0_10px_24px_rgba(0,0,0,0.35)] ring-1 ring-white/15" />
                            </Link>

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={isSignUp ? 'welcome-signup' : 'welcome-signin'}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ duration: 0.22 }}
                                    className="flex flex-col items-center"
                                >
                                    <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-[#F5F7FA] max-w-[310px] leading-snug">
                                        {isSignUp
                                            ? 'Hello! Welcome to Money Lender'
                                            : 'Welcome back!'}
                                    </h2>
                                    <p className="mt-2 text-xs sm:text-sm text-[#C3CBE0] max-w-[300px] leading-relaxed">
                                        {isSignUp
                                            ? 'Start managing your lending business with a smarter, more organized workspace.'
                                            : 'Your lending workspace is ready. Sign in to continue managing your financial operations.'}
                                    </p>

                                    <div className="mt-4 flex flex-col items-center gap-2">
                                        <span className="text-xs text-[#A5AEC0]">
                                            {isSignUp
                                                ? 'Already have an account?'
                                                : "Don't have an account yet?"}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => navigate(isSignUp ? '/login' : '/register')}
                                            className="px-6 py-2.5 rounded-lg bg-gradient-to-b from-[#45D4E2] to-[#20AFC3] hover:brightness-105 active:translate-y-[2px] text-[#0E1622] text-xs font-bold tracking-wide shadow-[0_4px_0_#158496,0_12px_24px_rgba(32,175,195,0.32),inset_0_1px_0_rgba(255,255,255,0.45)] active:shadow-[0_2px_0_#158496] transition-all cursor-pointer"
                                        >
                                            {isSignUp ? 'Sign In' : 'Sign Up'}
                                        </button>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        <div className="relative z-10 mt-2">
                            <AuthIllustration mode={isSignUp ? 'signup' : 'signin'} />
                        </div>
                    </motion.div>

                    {/* ========================================================= */}
                    {/* SLIDING FORM PANEL (#1D2232 Dark Charcoal / Slate)        */}
                    {/* Moves opposite the Welcome Panel (100% <-> 0%) carrying   */}
                    {/* its logo, heading, and fields across the screen.          */}
                    {/* ========================================================= */}
                    <motion.div
                        initial={false}
                        animate={{ x: isSignUp ? '0%' : '100%' }}
                        transition={slideTransition}
                        className="w-full md:w-1/2 md:absolute md:inset-y-0 md:left-0 z-10 bg-[#1D2232] flex flex-col justify-between p-6 sm:p-8 lg:p-10 relative max-md:!transform-none"
                    >
                        {/* Subtle Diagonal Charcoal Accent */}
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none opacity-25"
                            style={{
                                background:
                                    'linear-gradient(140deg, rgba(255,255,255,0.03) 0%, transparent 50%, rgba(0,0,0,0.2) 100%)',
                            }}
                        />

                        {/* Top Bar inside Form Panel */}
                        <div className="relative z-10 flex items-center justify-between">
                            <Link
                                to="/"
                                className="inline-flex items-center gap-2.5 focus:outline-none rounded-lg"
                                aria-label="Money Lender Home"
                            >
                                <BrandLogo size={32} className="shadow-md ring-1 ring-white/10 rounded-lg" />
                                <span className="text-sm font-bold tracking-tight text-[#F5F7FA]">
                                    Money Lender
                                </span>
                            </Link>
                            <Link
                                to="/"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#343B50]/65 hover:bg-[#343B50] border border-[#46516A]/70 hover:border-[#35C3D2]/60 text-xs font-medium text-[#C3CBE0] hover:text-[#F5F7FA] transition-all group"
                            >
                                <ArrowLeft size={13} weight="bold" className="text-[#35C3D2] group-hover:-translate-x-0.5 transition-transform" />
                                <span>Back to Home</span>
                            </Link>
                        </div>

                        {/* Center Form Body */}
                        <div className="relative z-10 my-auto py-5 w-full max-w-[380px] mx-auto">
                            <AnimatePresence mode="wait">
                                {isSignUp ? (
                                    <motion.div
                                        key="form-signup"
                                        initial={{ opacity: 0, x: -12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 12 }}
                                        transition={{ duration: 0.22 }}
                                    >
                                    <div className="mb-5">
                                        <h1 className="text-2xl font-bold tracking-tight text-[#F5F7FA]">
                                            Create your lender workspace.
                                        </h1>
                                        <p className="mt-1.5 text-xs sm:text-sm text-[#A5AEC0] leading-relaxed">
                                            Get started with a secure workspace designed to manage your lending business.
                                        </p>
                                    </div>

                                    {registerError && (
                                        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-400/30 text-red-300 text-xs flex items-start gap-2">
                                            <WarningCircle size={15} weight="bold" className="text-red-400 shrink-0 mt-0.5" />
                                            <span>
                                                {registerError.response?.data?.message ||
                                                    'Registration failed. Please check your details.'}
                                            </span>
                                        </div>
                                    )}

                                    <form onSubmit={handleRegisterSubmit} className="space-y-4">
                                        <div>
                                            <label
                                                htmlFor="register-email"
                                                className="block text-xs font-medium text-[#A5AEC0] mb-1.5"
                                            >
                                                Work or Business Email
                                            </label>
                                            <div className="relative">
                                                <EnvelopeSimple
                                                    size={16}
                                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A5AEC0] pointer-events-none"
                                                />
                                                <input
                                                    id="register-email"
                                                    name="email"
                                                    type="email"
                                                    autoComplete="email"
                                                    required
                                                    disabled={isRegisterLoading}
                                                    value={registerData.email}
                                                    onChange={(e) =>
                                                        setRegisterData((p) => ({
                                                            ...p,
                                                            email: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="name@company.com"
                                                    className="auth-dark-input auth-dark-input-icon"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            {!showOptionalHandle ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setShowOptionalHandle(true)}
                                                    className="text-xs text-[#35C3D2] hover:text-[#5CD3E0] hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                                                >
                                                    + Customize username / handle (optional)
                                                </button>
                                            ) : (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    transition={{ duration: 0.2 }}
                                                >
                                                    <div className="flex items-center justify-between mb-1.5">
                                                        <label
                                                            htmlFor="register-username"
                                                            className="block text-xs font-medium text-[#A5AEC0]"
                                                        >
                                                            Username (Optional)
                                                        </label>
                                                        <span className="text-[11px] text-[#8A95AC]">
                                                            Auto-derived if blank
                                                        </span>
                                                    </div>
                                                    <div className="relative">
                                                        <User
                                                            size={16}
                                                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A5AEC0] pointer-events-none"
                                                        />
                                                        <input
                                                            id="register-username"
                                                            name="username"
                                                            type="text"
                                                            autoComplete="username"
                                                            disabled={isRegisterLoading}
                                                            value={registerData.username}
                                                            onChange={(e) =>
                                                                setRegisterData((p) => ({
                                                                    ...p,
                                                                    username: e.target.value,
                                                                }))
                                                            }
                                                            placeholder="e.g. zenith_capital"
                                                            className="auth-dark-input auth-dark-input-icon"
                                                        />
                                                    </div>
                                                </motion.div>
                                            )}
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-1.5">
                                                <label
                                                    htmlFor="register-password"
                                                    className="block text-xs font-medium text-[#A5AEC0]"
                                                >
                                                    Password
                                                </label>
                                                {strengthLabel && (
                                                    <span
                                                        className={`text-[11px] font-medium ${
                                                            passwordScore <= 1
                                                                ? 'text-amber-400'
                                                                : passwordScore === 2
                                                                ? 'text-[#35C3D2]'
                                                                : 'text-emerald-400'
                                                        }`}
                                                    >
                                                        {strengthLabel}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="relative">
                                                <LockKey
                                                    size={16}
                                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A5AEC0] pointer-events-none"
                                                />
                                                <input
                                                    id="register-password"
                                                    name="password"
                                                    type={showRegisterPassword ? 'text' : 'password'}
                                                    autoComplete="new-password"
                                                    required
                                                    disabled={isRegisterLoading}
                                                    value={registerData.password}
                                                    onChange={(e) =>
                                                        setRegisterData((p) => ({
                                                            ...p,
                                                            password: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="At least 6 characters"
                                                    className="auth-dark-input auth-dark-input-icon auth-dark-input-eye"
                                                />
                                                <button
                                                    type="button"
                                                    tabIndex={-1}
                                                    onClick={() => setShowRegisterPassword((v) => !v)}
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#A5AEC0] hover:text-[#F5F7FA] transition-colors cursor-pointer"
                                                    aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                                                >
                                                    {showRegisterPassword ? (
                                                        <EyeSlash size={16} weight="bold" />
                                                    ) : (
                                                        <Eye size={16} weight="bold" />
                                                    )}
                                                </button>
                                            </div>

                                            {registerData.password && (
                                                <div className="mt-2 grid grid-cols-4 gap-1.5">
                                                    {[1, 2, 3, 4].map((step) => (
                                                        <div
                                                            key={step}
                                                            className={`h-1 rounded-full transition-colors duration-200 ${
                                                                step <= passwordScore
                                                                    ? passwordScore <= 1
                                                                        ? 'bg-amber-400'
                                                                        : passwordScore === 2
                                                                        ? 'bg-[#35C3D2]'
                                                                        : 'bg-emerald-400'
                                                                    : 'bg-[#343B50]'
                                                            }`}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isRegisterLoading}
                                            className="w-full mt-2 h-11 px-4 rounded-lg bg-gradient-to-b from-[#45D4E2] to-[#20AFC3] hover:brightness-105 active:translate-y-[2px] text-[#0E1622] font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-[0_4px_0_#158496,0_12px_24px_rgba(32,175,195,0.28),inset_0_1px_0_rgba(255,255,255,0.45)] active:shadow-[0_2px_0_#158496] disabled:opacity-60 cursor-pointer"
                                        >
                                            {isRegisterLoading ? (
                                                <>
                                                    <CircleNotch size={17} className="animate-spin" />
                                                    <span>Creating Workspace...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>Create Workspace</span>
                                                    <ArrowRight size={15} weight="bold" />
                                                </>
                                            )}
                                        </button>
                                    </form>

                                    <p className="mt-5 text-center text-xs text-[#A5AEC0] md:hidden">
                                        Already have an account?{' '}
                                        <button
                                            type="button"
                                            onClick={() => navigate('/login')}
                                            className="font-semibold text-[#35C3D2] hover:underline"
                                        >
                                            Sign In
                                        </button>
                                    </p>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="form-signin"
                                        initial={{ opacity: 0, x: 12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -12 }}
                                        transition={{ duration: 0.22 }}
                                    >
                                        <div className="mb-5">
                                            <h1 className="text-2xl font-bold tracking-tight text-[#F5F7FA]">
                                                Welcome back to Money Lender
                                            </h1>
                                            <p className="mt-1.5 text-xs sm:text-sm text-[#A5AEC0] leading-relaxed">
                                                Access your lender console or borrower portal.
                                            </p>
                                        </div>

                                        {/* Segmented Portal Selector */}
                                        <div className="relative p-1 rounded-lg bg-[#141824] border border-[#46516A]/60 shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] grid grid-cols-2 gap-1 mb-5">
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('lender')}
                                            className={`relative z-10 py-2 px-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                                activeTab === 'lender'
                                                    ? 'text-[#F5F7FA]'
                                                    : 'text-[#A5AEC0] hover:text-[#F5F7FA]'
                                            }`}
                                        >
                                            {activeTab === 'lender' && (
                                                <motion.div
                                                    layoutId="auth-role-pill"
                                                    className="absolute inset-0 rounded-md bg-[#343B50] border border-[#35C3D2]/45 -z-10"
                                                    transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
                                                />
                                            )}
                                            Lender Console
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('borrower')}
                                            className={`relative z-10 py-2 px-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                                activeTab === 'borrower'
                                                    ? 'text-[#F5F7FA]'
                                                    : 'text-[#A5AEC0] hover:text-[#F5F7FA]'
                                            }`}
                                        >
                                            {activeTab === 'borrower' && (
                                                <motion.div
                                                    layoutId="auth-role-pill"
                                                    className="absolute inset-0 rounded-md bg-[#343B50] border border-[#35C3D2]/45 -z-10"
                                                    transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
                                                />
                                            )}
                                            Borrower Portal
                                        </button>
                                    </div>

                                    <AnimatePresence mode="wait">
                                        {activeTab === 'lender' ? (
                                            <motion.div
                                                key="lender-tab"
                                                initial={{ opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -6 }}
                                                transition={{ duration: 0.18 }}
                                            >
                                                {loginError && (
                                                    <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-400/30 text-red-300 text-xs flex items-start gap-2">
                                                        <WarningCircle size={15} weight="bold" className="text-red-400 shrink-0 mt-0.5" />
                                                        <span>
                                                            {loginError.response?.data?.message ||
                                                                'Invalid credentials. Please verify your email/password.'}
                                                        </span>
                                                    </div>
                                                )}

                                                <form onSubmit={handleLoginSubmit} className="space-y-4">
                                                    <div>
                                                        <label
                                                            htmlFor="identifier"
                                                            className="block text-xs font-medium text-[#A5AEC0] mb-1.5"
                                                        >
                                                            Email or Username
                                                        </label>
                                                        <div className="relative">
                                                            <User
                                                                size={16}
                                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A5AEC0] pointer-events-none"
                                                            />
                                                            <input
                                                                id="identifier"
                                                                name="identifier"
                                                                type="text"
                                                                autoComplete="username"
                                                                required
                                                                disabled={isLoginLoading}
                                                                value={loginData.identifier}
                                                                onChange={(e) =>
                                                                    setLoginData((p) => ({
                                                                        ...p,
                                                                        identifier: e.target.value,
                                                                    }))
                                                                }
                                                                placeholder="you@company.com or username"
                                                                className="auth-dark-input auth-dark-input-icon"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <label
                                                            htmlFor="login-password"
                                                            className="block text-xs font-medium text-[#A5AEC0] mb-1.5"
                                                        >
                                                            Password
                                                        </label>
                                                        <div className="relative">
                                                            <LockKey
                                                                size={16}
                                                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A5AEC0] pointer-events-none"
                                                            />
                                                            <input
                                                                id="login-password"
                                                                name="password"
                                                                type={showLoginPassword ? 'text' : 'password'}
                                                                autoComplete="current-password"
                                                                required
                                                                disabled={isLoginLoading}
                                                                value={loginData.password}
                                                                onChange={(e) =>
                                                                    setLoginData((p) => ({
                                                                        ...p,
                                                                        password: e.target.value,
                                                                    }))
                                                                }
                                                                placeholder="Enter your password"
                                                                className="auth-dark-input auth-dark-input-icon auth-dark-input-eye"
                                                            />
                                                            <button
                                                                type="button"
                                                                tabIndex={-1}
                                                                onClick={() => setShowLoginPassword((v) => !v)}
                                                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#A5AEC0] hover:text-[#F5F7FA] transition-colors cursor-pointer"
                                                                aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                                                            >
                                                                {showLoginPassword ? (
                                                                    <EyeSlash size={16} weight="bold" />
                                                                ) : (
                                                                    <Eye size={16} weight="bold" />
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between pt-0.5">
                                                        <label className="flex items-center gap-2 cursor-pointer select-none">
                                                            <input
                                                                type="checkbox"
                                                                checked={rememberMe}
                                                                onChange={(e) => setRememberMe(e.target.checked)}
                                                                className="w-4 h-4 rounded border-[#46516A] bg-[#343B50] text-[#35C3D2] focus:ring-[#35C3D2] cursor-pointer"
                                                            />
                                                            <span className="text-xs text-[#A5AEC0]">
                                                                Remember this device
                                                            </span>
                                                        </label>
                                                    </div>

                                                    <button
                                                        type="submit"
                                                        disabled={isLoginLoading}
                                                        className="w-full h-11 px-4 rounded-lg bg-gradient-to-b from-[#45D4E2] to-[#20AFC3] hover:brightness-105 active:translate-y-[2px] text-[#0E1622] font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-[0_4px_0_#158496,0_12px_24px_rgba(32,175,195,0.28),inset_0_1px_0_rgba(255,255,255,0.45)] active:shadow-[0_2px_0_#158496] disabled:opacity-60 cursor-pointer"
                                                    >
                                                        {isLoginLoading ? (
                                                            <>
                                                                <CircleNotch size={17} className="animate-spin" />
                                                                <span>Signing in...</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <span>Sign In</span>
                                                                <ArrowRight size={15} weight="bold" />
                                                            </>
                                                        )}
                                                    </button>
                                                </form>

                                                <p className="mt-5 text-center text-xs text-[#A5AEC0] md:hidden">
                                                    Don&apos;t have an account yet?{' '}
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate('/register')}
                                                        className="font-semibold text-[#35C3D2] hover:underline"
                                                    >
                                                        Sign Up
                                                    </button>
                                                </p>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="borrower-tab"
                                                initial={{ opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -6 }}
                                                transition={{ duration: 0.18 }}
                                                className="space-y-2.5"
                                            >
                                                <div className="p-3.5 rounded-lg bg-[#262D42] border border-[#46516A]/70 mb-3">
                                                    <p className="text-xs text-[#C3CBE0] leading-relaxed">
                                                        Sign in to view active loans, track application progress, or request a new loan.
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => navigate('/portal/login')}
                                                    className="w-full p-3 rounded-lg bg-[#343B50]/75 hover:bg-[#343B50] border border-[#46516A] hover:border-[#35C3D2]/60 transition-all flex items-center justify-between text-left group cursor-pointer"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-md bg-[#35C3D2]/15 border border-[#35C3D2]/30 flex items-center justify-center text-[#35C3D2]">
                                                            <UserCheck size={17} weight="bold" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-xs font-semibold text-[#F5F7FA]">
                                                                Customer Portal Login
                                                            </h4>
                                                            <p className="text-[11px] text-[#A5AEC0]">
                                                                Sign in with borrower credentials
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <ArrowRight size={14} className="text-[#A5AEC0] group-hover:text-[#35C3D2] group-hover:translate-x-0.5 transition-all" />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setShowTracker(true)}
                                                    className="w-full p-3 rounded-lg bg-[#343B50]/75 hover:bg-[#343B50] border border-[#46516A] hover:border-[#35C3D2]/60 transition-all flex items-center justify-between text-left group cursor-pointer"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-md bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                                                            <MagnifyingGlass size={17} weight="bold" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-xs font-semibold text-[#F5F7FA]">
                                                                Check Loan Request Status
                                                            </h4>
                                                            <p className="text-[11px] text-[#A5AEC0]">
                                                                Track with your reference ID
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <ArrowRight size={14} className="text-[#A5AEC0] group-hover:text-[#35C3D2] group-hover:translate-x-0.5 transition-all" />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setShowLoanFlow(true)}
                                                    className="w-full p-3 rounded-lg bg-[#343B50]/75 hover:bg-[#343B50] border border-[#46516A] hover:border-[#35C3D2]/60 transition-all flex items-center justify-between text-left group cursor-pointer"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-md bg-emerald-400/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                                                            <FilePlus size={17} weight="bold" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-xs font-semibold text-[#F5F7FA]">
                                                                Request a New Loan
                                                            </h4>
                                                            <p className="text-[11px] text-[#A5AEC0]">
                                                                Submit a financing application
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <ArrowRight size={14} className="text-[#A5AEC0] group-hover:text-[#35C3D2] group-hover:translate-x-0.5 transition-all" />
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Bottom Security Strip */}
                        <div className="relative z-10 pt-4 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-[#A5AEC0]">
                            <span className="inline-flex items-center gap-1.5">
                                <ShieldCheck size={14} className="text-[#35C3D2]" />
                                Authenticated session security
                            </span>
                            <span>Money Lender</span>
                        </div>
                    </motion.div>
                </motion.div>
                </div>
            </div>

            <AnimatePresence>
                {showLoanFlow && <PublicLoanFlow onClose={() => setShowLoanFlow(false)} />}
                {showTracker && <TrackLoanRequest onClose={() => setShowTracker(false)} />}
            </AnimatePresence>
        </>
    );
};

export default AuthPage;
