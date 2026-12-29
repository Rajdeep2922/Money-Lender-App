import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * AuthIllustration — Large Flat-Vector FinTech Scenes with Subtle 3D Depth
 * Recreates the Dribbble reference's full-scale workstation + character + lock +
 * floating financial elements aesthetic, tailored for Money Lender.
 */
const AuthIllustration = ({ mode = 'signin' }) => {
    return (
        <div className="relative w-full max-w-[390px] mx-auto select-none" aria-hidden="true">
            <AnimatePresence mode="wait">
                {mode === 'signup' ? (
                    <motion.div
                        key="illustration-signup"
                        initial={{ opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.97 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <svg
                            viewBox="0 0 420 290"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-full h-auto drop-shadow-[0_20px_40px_rgba(8,12,32,0.5)]"
                        >
                            <defs>
                                <linearGradient id="suMonitor" x1="90" y1="60" x2="340" y2="235" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#1B2542" />
                                    <stop offset="100%" stopColor="#11172B" />
                                </linearGradient>
                                <linearGradient id="suTurquoise" x1="0" y1="0" x2="1" y2="1">
                                    <stop offset="0%" stopColor="#35C3D2" />
                                    <stop offset="100%" stopColor="#20AFC3" />
                                </linearGradient>
                                <linearGradient id="suOrb" x1="60" y1="54" x2="108" y2="102" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#45D9E8" />
                                    <stop offset="100%" stopColor="#1A96AB" />
                                </linearGradient>
                            </defs>

                            {/* Atmospheric Glow */}
                            <ellipse cx="215" cy="170" rx="160" ry="95" fill="#35C3D2" fillOpacity="0.1" />

                            {/* Subtle Clouds */}
                            <path d="M52 106H94C97 106 99 103 97 100C95 97 91 97 89 98C87 91 79 88 73 92C70 89 64 90 62 94C57 94 52 99 52 106Z" fill="#E2E8F0" fillOpacity="0.9" />
                            <path d="M326 92H368C371 92 373 89 371 86C369 83 365 83 363 84C361 77 353 74 347 78C344 75 338 76 336 80C331 80 326 85 326 92Z" fill="#E2E8F0" fillOpacity="0.85" />
                            <path d="M294 114H324C326 114 327 112 326 110C324 108 322 108 320 109C318 104 313 102 309 105C307 103 303 104 301 107C298 107 294 110 294 114Z" fill="#E2E8F0" fillOpacity="0.7" />

                            {/* Floating Turquoise Orb */}
                            <motion.circle
                                cx="84"
                                cy="78"
                                r="22"
                                fill="url(#suOrb)"
                                animate={{ y: [0, -5, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                            />

                            {/* Floating Rupee & Ledger Symbol */}
                            <motion.g
                                animate={{ y: [0, 5, 0] }}
                                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                            >
                                <circle cx="62" cy="148" r="18" fill="#1B234A" stroke="#35C3D2" strokeOpacity="0.45" strokeWidth="1.5" />
                                <text x="62" y="154" textAnchor="middle" fill="#35C3D2" fontSize="16" fontWeight="700" fontFamily="system-ui, sans-serif">₹</text>
                            </motion.g>

                            {/* Floating Payment Card Top Center */}
                            <motion.g
                                animate={{ y: [0, -4, 0] }}
                                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                            >
                                <g transform="rotate(-12 195 66)">
                                    <rect x="165" y="48" width="66" height="40" rx="6" fill="url(#suTurquoise)" />
                                    <rect x="172" y="57" width="12" height="8" rx="2" fill="#E0F7FA" fillOpacity="0.9" />
                                    <rect x="172" y="72" width="32" height="3.5" rx="1.75" fill="#0F172A" fillOpacity="0.35" />
                                </g>
                            </motion.g>

                            {/* Botanical Foliage Framing Monitor */}
                            <path d="M96 248C60 232 42 192 56 154C78 176 96 212 96 248Z" fill="#1F8A9C" fillOpacity="0.75" />
                            <path d="M112 248C86 222 82 182 104 156C118 184 122 218 112 248Z" fill="#35C3D2" fillOpacity="0.55" />
                            <path d="M324 248C360 232 378 192 364 154C342 176 324 212 324 248Z" fill="#1F8A9C" fillOpacity="0.75" />
                            <path d="M308 248C334 222 338 182 316 156C302 184 298 218 308 248Z" fill="#35C3D2" fillOpacity="0.55" />

                            {/* Monitor Stand */}
                            <rect x="192" y="230" width="36" height="22" rx="4" fill="#1B2238" />
                            <rect x="158" y="248" width="104" height="10" rx="5" fill="#2A3454" />

                            {/* Main Monitor Frame */}
                            <rect x="92" y="72" width="236" height="162" rx="12" fill="#0F1424" stroke="#39466B" strokeWidth="2.5" />
                            <rect x="100" y="80" width="220" height="146" rx="8" fill="url(#suMonitor)" />

                            {/* Monitor Workspace Header */}
                            <rect x="112" y="90" width="54" height="6" rx="3" fill="#35C3D2" fillOpacity="0.7" />
                            <circle cx="304" cy="93" r="4" fill="#35C3D2" fillOpacity="0.5" />

                            {/* Workspace Setup Card inside Monitor */}
                            <rect x="166" y="96" width="98" height="118" rx="8" fill="#1D2642" stroke="#3A476E" strokeWidth="1.2" />
                            <circle cx="215" cy="114" r="9" fill="#35C3D2" fillOpacity="0.2" stroke="#35C3D2" strokeWidth="1.3" />
                            <rect x="178" y="130" width="74" height="10" rx="3" fill="#2D3859" />
                            <rect x="178" y="146" width="74" height="10" rx="3" fill="#2D3859" />
                            <rect x="178" y="162" width="74" height="10" rx="3" fill="#2D3859" />
                            <rect x="178" y="178" width="74" height="10" rx="3" fill="#2D3859" />
                            <rect x="178" y="195" width="74" height="11" rx="4" fill="url(#suTurquoise)" />

                            {/* Left Rising EMI Chart inside Monitor */}
                            <rect x="112" y="106" width="44" height="58" rx="6" fill="#161E36" stroke="#2D3859" strokeWidth="1" />
                            <rect x="119" y="142" width="7" height="14" rx="2" fill="#3A476E" />
                            <rect x="129" y="132" width="7" height="24" rx="2" fill="#20AFC3" />
                            <rect x="139" y="120" width="7" height="36" rx="2" fill="#35C3D2" />

                            {/* Turquoise Step Ladder + Lender Figure */}
                            <path d="M132 254L144 134M156 254L168 134" stroke="#35C3D2" strokeWidth="3.5" strokeLinecap="round" />
                            <path d="M142 150H166M140 170H164M138 190H162M136 210H160M134 230H158" stroke="#35C3D2" strokeWidth="2.5" strokeLinecap="round" />
                            {/* Figure */}
                            <circle cx="152" cy="144" r="7" fill="#F1C2A0" />
                            <path d="M146 139C148 136 156 136 158 141C154 140 149 140 146 139Z" fill="#0F172A" />
                            <path d="M143 153C143 151 146 150 152 150C158 150 161 151 161 154L163 184H142L143 153Z" fill="#101522" />
                            <path d="M158 156L176 164" stroke="#101522" strokeWidth="5" strokeLinecap="round" />
                            <path d="M146 184L144 216M156 184L154 216" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />

                            {/* Large 3D Turquoise Security Padlock (Bottom Right) */}
                            <motion.g
                                animate={{ y: [0, -3, 0] }}
                                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                            >
                                <path d="M294 202V189C294 180.716 300.716 174 309 174C317.284 174 324 180.716 324 189V202" stroke="#7DE2EE" strokeWidth="6" strokeLinecap="round" />
                                <rect x="284" y="200" width="50" height="44" rx="10" fill="url(#suTurquoise)" />
                                <circle cx="309" cy="218" r="4.5" fill="#10131D" />
                                <rect x="307" y="220" width="4" height="10" rx="2" fill="#10131D" />
                            </motion.g>
                        </svg>
                    </motion.div>
                ) : (
                    <motion.div
                        key="illustration-signin"
                        initial={{ opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.97 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <svg
                            viewBox="0 0 420 290"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-full h-auto drop-shadow-[0_20px_40px_rgba(8,12,32,0.5)]"
                        >
                            <defs>
                                <linearGradient id="siMonitor" x1="90" y1="60" x2="340" y2="235" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#1B2542" />
                                    <stop offset="100%" stopColor="#11172B" />
                                </linearGradient>
                                <linearGradient id="siTurquoise" x1="0" y1="0" x2="1" y2="1">
                                    <stop offset="0%" stopColor="#35C3D2" />
                                    <stop offset="100%" stopColor="#20AFC3" />
                                </linearGradient>
                                <linearGradient id="siOrb" x1="305" y1="74" x2="355" y2="124" gradientUnits="userSpaceOnUse">
                                    <stop offset="0%" stopColor="#45D9E8" />
                                    <stop offset="100%" stopColor="#1A96AB" />
                                </linearGradient>
                            </defs>

                            {/* Atmospheric Glow */}
                            <ellipse cx="215" cy="170" rx="160" ry="95" fill="#35C3D2" fillOpacity="0.1" />

                            {/* Subtle Clouds */}
                            <path d="M56 106H98C101 106 103 103 101 100C99 97 95 97 93 98C91 91 83 88 77 92C74 89 68 90 66 94C61 94 56 99 56 106Z" fill="#E2E8F0" fillOpacity="0.9" />
                            <path d="M276 86H316C319 86 321 83 319 80C317 77 313 77 311 78C309 71 301 68 295 72C292 69 286 70 284 74C279 74 276 79 276 86Z" fill="#E2E8F0" fillOpacity="0.85" />

                            {/* Floating Turquoise Orb */}
                            <motion.circle
                                cx="328"
                                cy="100"
                                r="22"
                                fill="url(#siOrb)"
                                animate={{ y: [0, -5, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                            />

                            {/* Floating Rupee Symbol (Right) */}
                            <motion.g
                                animate={{ y: [0, 5, 0] }}
                                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                            >
                                <circle cx="356" cy="154" r="18" fill="#1B234A" stroke="#35C3D2" strokeOpacity="0.45" strokeWidth="1.5" />
                                <text x="356" y="160" textAnchor="middle" fill="#35C3D2" fontSize="16" fontWeight="700" fontFamily="system-ui, sans-serif">₹</text>
                            </motion.g>

                            {/* Floating Payment Card (Top Right of Monitor) */}
                            <motion.g
                                animate={{ y: [0, -4, 0] }}
                                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                            >
                                <g transform="rotate(-14 252 66)">
                                    <rect x="220" y="46" width="68" height="42" rx="6" fill="url(#siTurquoise)" />
                                    <rect x="228" y="55" width="12" height="8" rx="2" fill="#E0F7FA" fillOpacity="0.9" />
                                    <rect x="228" y="71" width="34" height="3.5" rx="1.75" fill="#0F172A" fillOpacity="0.35" />
                                </g>
                            </motion.g>

                            {/* Botanical Foliage Framing Monitor */}
                            <path d="M96 248C60 232 42 192 56 154C78 176 96 212 96 248Z" fill="#1F8A9C" fillOpacity="0.75" />
                            <path d="M112 248C86 222 82 182 104 156C118 184 122 218 112 248Z" fill="#35C3D2" fillOpacity="0.55" />
                            <path d="M324 248C360 232 378 192 364 154C342 176 324 212 324 248Z" fill="#1F8A9C" fillOpacity="0.75" />
                            <path d="M308 248C334 222 338 182 316 156C302 184 298 218 308 248Z" fill="#35C3D2" fillOpacity="0.55" />

                            {/* Monitor Stand */}
                            <rect x="192" y="230" width="36" height="22" rx="4" fill="#1B2238" />
                            <rect x="158" y="248" width="104" height="10" rx="5" fill="#2A3454" />

                            {/* Main Monitor Frame */}
                            <rect x="92" y="72" width="236" height="162" rx="12" fill="#0F1424" stroke="#39466B" strokeWidth="2.5" />
                            <rect x="100" y="80" width="220" height="146" rx="8" fill="url(#siMonitor)" />

                            {/* Center Sign-In Card inside Monitor */}
                            <rect x="158" y="94" width="104" height="118" rx="8" fill="#1D2642" stroke="#3A476E" strokeWidth="1.2" />
                            <circle cx="210" cy="112" r="9" fill="#35C3D2" fillOpacity="0.2" stroke="#35C3D2" strokeWidth="1.3" />
                            <rect x="172" y="130" width="76" height="12" rx="3" fill="#2D3859" />
                            <rect x="172" y="148" width="76" height="12" rx="3" fill="#2D3859" />
                            <rect x="172" y="172" width="76" height="14" rx="4" fill="url(#siTurquoise)" />

                            {/* Subtle Ledger Gauge Circles inside Monitor */}
                            <circle cx="132" cy="126" r="14" stroke="#35C3D2" strokeOpacity="0.35" strokeWidth="3" />
                            <circle cx="288" cy="144" r="14" stroke="#35C3D2" strokeOpacity="0.35" strokeWidth="3" />

                            {/* Standing Lender Character (Left of Monitor) */}
                            <circle cx="122" cy="146" r="8" fill="#F1C2A0" />
                            <path d="M115 141C117 136 127 136 129 142C125 140 119 140 115 141Z" fill="#0F172A" />
                            <path d="M112 157C112 154 116 153 122 153C128 153 132 154 132 157L134 192H110L112 157Z" fill="#101522" />
                            {/* Tie & Arm pointing to screen */}
                            <path d="M122 156V172" stroke="#35C3D2" strokeWidth="2.5" strokeLinecap="round" />
                            <path d="M130 160L154 166" stroke="#101522" strokeWidth="5.5" strokeLinecap="round" />
                            {/* Legs */}
                            <path d="M116 192L114 242M127 192L129 242" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
                            <rect x="108" y="241" width="12" height="5" rx="2.5" fill="#0B0F19" />
                            <rect x="125" y="241" width="12" height="5" rx="2.5" fill="#0B0F19" />

                            {/* Large 3D Turquoise Security Padlock (Bottom Right) */}
                            <motion.g
                                animate={{ y: [0, -3, 0] }}
                                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                            >
                                <path d="M294 202V189C294 180.716 300.716 174 309 174C317.284 174 324 180.716 324 189V202" stroke="#7DE2EE" strokeWidth="6" strokeLinecap="round" />
                                <rect x="284" y="200" width="50" height="44" rx="10" fill="url(#siTurquoise)" />
                                <circle cx="309" cy="218" r="4.5" fill="#10131D" />
                                <rect x="307" y="220" width="4" height="10" rx="2" fill="#10131D" />
                            </motion.g>
                        </svg>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AuthIllustration;
