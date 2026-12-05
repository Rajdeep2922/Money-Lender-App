import React from 'react';

/**
 * BrandLogo — Custom geometric Money Lender monogram mark.
 * Interlocking rising ledger pillars forming a precision "M" inside a squircle.
 */
export const BrandLogo = ({ size = 40, className = '' }) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`shrink-0 ${className}`}
            aria-hidden="true"
        >
            <defs>
                <linearGradient id="ml-brand-bg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#171A26" />
                    <stop offset="100%" stopColor="#090B10" />
                </linearGradient>
                <linearGradient id="ml-brand-accent" x1="10" y1="10" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#6F74EC" />
                    <stop offset="100%" stopColor="#494FDF" />
                </linearGradient>
            </defs>

            {/* Squircle container */}
            <rect width="40" height="40" rx="12" fill="url(#ml-brand-bg)" />
            <rect
                x="0.75"
                y="0.75"
                width="38.5"
                height="38.5"
                rx="11.25"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1.5"
            />

            {/* Left rising pillar */}
            <path
                d="M10.5 28V14.5C10.5 13.1193 11.6193 12 13 12H13.6C14.432 12 15.209 12.415 15.672 13.106L20 19.55"
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Right ascending cobalt-accented pillar */}
            <path
                d="M20 19.55L24.328 13.106C24.791 12.415 25.568 12 26.4 12H27C28.3807 12 29.5 13.1193 29.5 14.5V28"
                stroke="url(#ml-brand-accent)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Center ledger node */}
            <circle cx="20" cy="25.5" r="2.2" fill="#FFFFFF" />
        </svg>
    );
};

export default BrandLogo;
