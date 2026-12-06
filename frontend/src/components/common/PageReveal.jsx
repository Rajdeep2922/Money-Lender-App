import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

export const staggerContainerVariants = {
    hidden: { opacity: 1 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.065,
            delayChildren: 0.02,
        },
    },
};

export const staggerHeaderVariants = {
    hidden: { opacity: 0, y: 8, filter: 'blur(6px)' },
    visible: {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        transition: {
            duration: 0.34,
            ease: EASE_OUT_EXPO,
        },
    },
};

export const staggerItemVariants = {
    hidden: { opacity: 0, y: 14, scale: 0.985, filter: 'blur(4px)' },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        transition: {
            duration: 0.36,
            ease: EASE_OUT_EXPO,
        },
    },
};

/**
 * Blur-to-sharp entrance for page titles and top header bars on route change.
 */
export const PageHeaderReveal = ({ children, className = '', delay = 0 }) => {
    const shouldReduceMotion = useReducedMotion();

    if (shouldReduceMotion) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{
                duration: 0.34,
                delay,
                ease: EASE_OUT_EXPO,
            }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

/**
 * Staggered card/section entrance for progressive left-to-right, top-to-bottom page reveal.
 */
export const RevealBlock = ({ children, index = 0, className = '', as = 'div' }) => {
    const shouldReduceMotion = useReducedMotion();
    const Component = motion[as] || motion.div;

    if (shouldReduceMotion) {
        const Tag = as;
        return <Tag className={className}>{children}</Tag>;
    }

    return (
        <Component
            initial={{ opacity: 0, y: 14, scale: 0.985, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            transition={{
                duration: 0.36,
                delay: 0.04 + Math.min(index, 8) * 0.065,
                ease: EASE_OUT_EXPO,
            }}
            className={className}
        >
            {children}
        </Component>
    );
};

/**
 * Smoothly crossfades from skeleton to loaded content only when a loading state occurred,
 * avoiding double animation on cached route switches.
 */
export const DataCrossfade = ({ isLoading, error, skeleton, errorFallback, children }) => {
    const shouldReduceMotion = useReducedMotion();
    const hadLoadingState = useRef(isLoading);

    useEffect(() => {
        if (isLoading) {
            hadLoadingState.current = true;
        }
    }, [isLoading]);

    if (isLoading) return <>{skeleton}</>;
    if (error) return <>{errorFallback}</>;

    if (shouldReduceMotion || !hadLoadingState.current) {
        return <>{children}</>;
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
        >
            {children}
        </motion.div>
    );
};
