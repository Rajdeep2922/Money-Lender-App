import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * SkeletonHandoff
 * Progressive left-to-right diagonal clip-path handoff between a layout-matched
 * skeleton layer and the real loaded content.
 *
 * @param {Object} props
 * @param {boolean} props.isLoading Initial/active loading state
 * @param {*} [props.error] Optional error object
 * @param {React.ReactNode} props.skeleton Layout-matched skeleton placeholder
 * @param {React.ReactNode} [props.errorFallback] Error UI when error is truthy
 * @param {number} [props.duration=640] Handoff duration in ms (500–800ms recommended)
 * @param {number} [props.angle=14] Diagonal slant percentage across container height
 * @param {string} [props.className='']
 * @param {React.ReactNode} props.children Real content
 */
export function SkeletonHandoff({
    isLoading,
    error,
    skeleton,
    errorFallback = null,
    duration = 640,
    angle = 14,
    className = '',
    children,
}) {
    const shouldReduceMotion = useReducedMotion();
    const wasLoadingRef = useRef(Boolean(isLoading));
    const [phase, setPhase] = useState(() => (isLoading ? 'loading' : 'complete'));

    useEffect(() => {
        if (isLoading) {
            wasLoadingRef.current = true;
            setPhase('loading');
            return;
        }

        if (error) {
            setPhase('error');
            return;
        }

        // Only run the diagonal handoff when transitioning out of an actual loading state
        if (!wasLoadingRef.current || shouldReduceMotion) {
            setPhase('complete');
            return;
        }

        setPhase('handoff');
        const timer = setTimeout(() => {
            setPhase('complete');
        }, duration + 60);

        return () => clearTimeout(timer);
    }, [isLoading, error, duration, shouldReduceMotion]);

    if (phase === 'loading') {
        return <div className={className}>{skeleton}</div>;
    }

    if (phase === 'error') {
        return <div className={className}>{errorFallback}</div>;
    }

    if (phase === 'complete') {
        return <div className={className}>{children}</div>;
    }

    // phase === 'handoff': real content in normal flow, skeleton overlaid & clipped on the complementary diagonal
    const vars = {
        '--handoff-dur': `${duration}ms`,
        '--handoff-slant': `${angle}%`,
    };

    return (
        <div className={`relative ${className}`} style={vars}>
            <div className="ml-handoff-content w-full">{children}</div>
            <div
                aria-hidden="true"
                className="ml-handoff-skeleton pointer-events-none absolute inset-0 z-10 overflow-hidden"
            >
                {skeleton}
            </div>
        </div>
    );
}

export default SkeletonHandoff;
