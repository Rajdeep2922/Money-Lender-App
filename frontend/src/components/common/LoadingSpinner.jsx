import React from 'react';
import BrandLogo from './BrandLogo';

const SIZE_CONFIG = {
    xs: { outer: 16, stroke: 2, logo: 0, glow: false },
    sm: { outer: 28, stroke: 2.25, logo: 14, glow: false },
    md: { outer: 48, stroke: 2.5, logo: 24, glow: true },
    lg: { outer: 72, stroke: 2.75, logo: 36, glow: true },
    xl: { outer: 88, stroke: 3, logo: 44, glow: true },
};

/**
 * LoadingSpinner (Branded Money Lender Loader)
 * Stationary official royal-blue M logo centered inside a smooth,
 * lightweight rotating royal-blue ring.
 *
 * @param {Object} props
 * @param {'xs'|'sm'|'md'|'lg'|'xl'} [props.size='md']
 * @param {'brand'|'current'} [props.tone='brand'] Use 'current' inside dark/colored buttons
 * @param {string} [props.label] Optional status text rendered below the loader
 * @param {string} [props.className='']
 */
export const LoadingSpinner = ({
    size = 'md',
    tone = 'brand',
    label,
    className = '',
}) => {
    const cfg = SIZE_CONFIG[size] || SIZE_CONFIG.md;
    const { outer, stroke, logo, glow } = cfg;
    const radius = (outer - stroke * 2) / 2;
    const center = outer / 2;
    const circumference = 2 * Math.PI * radius;
    const arcLength = circumference * 0.28;

    const ringTrackColor =
        tone === 'current' ? 'rgba(255, 255, 255, 0.24)' : 'rgba(37, 99, 235, 0.14)';
    const ringArcColor = tone === 'current' ? 'currentColor' : '#2563EB';

    return (
        <div
            className={`inline-flex flex-col items-center justify-center select-none ${className}`}
            role="status"
            aria-label={label || 'Loading'}
        >
            <div
                className="relative inline-flex items-center justify-center rounded-full"
                style={{
                    width: `${outer}px`,
                    height: `${outer}px`,
                    boxShadow:
                        glow && tone === 'brand'
                            ? '0 10px 28px -8px rgba(37, 99, 235, 0.22), 0 0 20px rgba(59, 130, 246, 0.10)'
                            : undefined,
                }}
            >
                {/* Smoothly rotating thin royal-blue circular ring */}
                <svg
                    width={outer}
                    height={outer}
                    viewBox={`0 0 ${outer} ${outer}`}
                    fill="none"
                    aria-hidden="true"
                    className="absolute inset-0 animate-spin motion-reduce:animate-none"
                    style={{ animationDuration: '1s' }}
                >
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        stroke={ringTrackColor}
                        strokeWidth={stroke}
                    />
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        stroke={ringArcColor}
                        strokeWidth={stroke}
                        strokeLinecap="round"
                        strokeDasharray={`${arcLength} ${circumference}`}
                    />
                </svg>

                {/* Stationary official Money Lender M logo at center */}
                {logo > 0 && tone === 'brand' && (
                    <BrandLogo size={logo} className="relative z-10 pointer-events-none" />
                )}
            </div>

            {label && (
                <p className="mt-4 text-sm font-medium tracking-wide text-slate-600">
                    {label}
                </p>
            )}
        </div>
    );
};

export const PageLoader = ({ label = 'Loading your workspace...' }) => (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-[#FFFFFF] via-[#F6F9FF] to-[#EEF4FF]">
        <LoadingSpinner size="lg" label={label} />
    </div>
);

export const BrandLoader = LoadingSpinner;
export default LoadingSpinner;
