import React, { useId } from 'react';

/**
 * BrandLogo — Official Money Lender Brand Icon & Optional Full Wordmark.
 * Vibrant royal-blue rounded square with a clean, rounded white geometric "M".
 * Matches the master SVG in /public/logo.svg and /public/favicon.svg.
 */
export const BrandLogo = ({
    size = 40,
    showWordmark = false,
    wordmarkClassName = 'text-[15px] font-bold tracking-tight text-current',
    className = '',
    gapClassName = 'gap-2.5',
}) => {
    const gradientId = useId();

    const icon = (
        <svg
            width={size}
            height={size}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`shrink-0 ${showWordmark ? '' : className}`}
            aria-hidden="true"
        >
            <defs>
                <linearGradient
                    id={gradientId}
                    x1="20"
                    y1="0"
                    x2="20"
                    y2="40"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#2268F5" />
                    <stop offset="100%" stopColor="#134BD4" />
                </linearGradient>
            </defs>
            <rect width="40" height="40" rx="11.5" fill={`url(#${gradientId})`} />
            <path
                d="M11 26.5V15.4C11 13.5 13.3 12.6 14.7 14L20 19.4L25.3 14C26.7 12.6 29 13.5 29 15.4V26.5"
                stroke="#FFFFFF"
                strokeWidth="3.7"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );

    if (!showWordmark) {
        return icon;
    }

    return (
        <span className={`inline-flex items-center ${gapClassName} ${className}`}>
            {icon}
            <span className={wordmarkClassName}>Money Lender</span>
        </span>
    );
};

export default BrandLogo;
