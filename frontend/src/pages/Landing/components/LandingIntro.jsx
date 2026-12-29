import React, { useEffect, useState, useRef } from 'react';
import BrandLogo from '../../../components/common/BrandLogo';

const MAX_WAIT_MS = 4500;
const MIN_VISUAL_MS = 1050;

/**
 * LandingIntro — Editorial Atmospheric Preloader
 * Shares the live /hero-sky.mp4 background from Hero without duplicating video
 * downloads or restarting playback. Smoothly eases displayed progress toward
 * real asset readiness milestones so the serif counter and progress bar stay
 * perfectly synchronized.
 */
export default function LandingIntro({ heroVideoEl, onComplete }) {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [fontsReady, setFontsReady] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  const targetProgressRef = useRef(12);
  const displayProgressRef = useRef(0);
  const completedRef = useRef(false);
  const mountTimeRef = useRef(typeof performance !== 'undefined' ? performance.now() : Date.now());
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const doneFlagsRef = useRef({
    layout: false,
    fonts: false,
    dashboardImg: false,
    heroVideo: false,
  });

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const updateTargetFromFlags = () => {
    const weights = {
      layout: 15,
      fonts: 20,
      dashboardImg: 35,
      heroVideo: 30,
    };
    const total = Object.keys(doneFlagsRef.current).reduce(
      (acc, k) => acc + (doneFlagsRef.current[k] ? weights[k] : 0),
      0
    );
    targetProgressRef.current = Math.max(targetProgressRef.current, Math.min(100, total));
  };

  // Smoothly animate displayProgress toward real milestone target so number & bar stay in sync
  useEffect(() => {
    if (prefersReduced) {
      setDisplayProgress(targetProgressRef.current);
      return;
    }

    let rafId = null;
    const tick = () => {
      const target = targetProgressRef.current;
      const current = displayProgressRef.current;
      if (current < target) {
        const diff = target - current;
        const step = Math.max(0.9, diff * 0.14);
        const next = Math.min(target, current + step);
        displayProgressRef.current = next;
        setDisplayProgress(Math.round(next));
      }
      if (!completedRef.current || displayProgressRef.current < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  // Track non-video critical assets once on mount
  useEffect(() => {
    let cancelled = false;
    let rafId = null;

    const markDone = (key) => {
      if (cancelled || doneFlagsRef.current[key]) return;
      doneFlagsRef.current[key] = true;
      updateTargetFromFlags();
    };

    // 1. Initial page rendering readiness
    rafId = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        markDone('layout');
      });
    });

    // 2. Web fonts readiness (wait up to 300ms before revealing digits to avoid FOUT font-swap snap)
    const fontTimeout = setTimeout(() => {
      if (!cancelled) setFontsReady(true);
    }, 300);

    (typeof document !== 'undefined' && document.fonts?.ready
      ? document.fonts.ready
      : Promise.resolve()
    ).finally(() => {
      clearTimeout(fontTimeout);
      if (!cancelled) setFontsReady(true);
      markDone('fonts');
    });

    // 3. Critical above-the-fold Hero dashboard image preload + decode
    const img = new Image();
    img.src = '/actual-dashboard.png';

    const handleImgReady = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(() => markDone('dashboardImg'));
      } else {
        markDone('dashboardImg');
      }
    };

    if (img.complete) {
      handleImgReady();
    } else {
      img.addEventListener('load', handleImgReady, { once: true });
      img.addEventListener('error', () => markDone('dashboardImg'), { once: true });
    }

    return () => {
      cancelled = true;
      clearTimeout(fontTimeout);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Track shared Hero video readiness + coordinate completion
  useEffect(() => {
    let cancelled = false;
    let fadeTimer = null;
    let doneTimer = null;
    let minVisualTimer = null;
    let safetyTimer = null;
    let pollTimer = null;

    const finishIntro = () => {
      if (cancelled || completedRef.current) return;
      completedRef.current = true;
      targetProgressRef.current = 100;
      displayProgressRef.current = 100;
      setDisplayProgress(100);

      if (prefersReduced) {
        if (onCompleteRef.current) onCompleteRef.current();
        return;
      }

      // Hold briefly on "Your workspace is ready.", then fade out with simple opacity
      fadeTimer = setTimeout(() => {
        if (cancelled) return;
        setIsFadingOut(true);
        doneTimer = setTimeout(() => {
          if (!cancelled && onCompleteRef.current) {
            onCompleteRef.current();
          }
        }, 520);
      }, 360);
    };

    const tryFinish = () => {
      const flags = doneFlagsRef.current;
      if (!flags.layout || !flags.fonts || !flags.dashboardImg || !flags.heroVideo) {
        return;
      }
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const elapsed = now - mountTimeRef.current;
      const remainingMin = prefersReduced ? 0 : Math.max(0, MIN_VISUAL_MS - elapsed);

      if (remainingMin === 0 && displayProgressRef.current >= 98) {
        finishIntro();
      } else if (!minVisualTimer && remainingMin > 0) {
        minVisualTimer = setTimeout(() => {
          minVisualTimer = null;
          if (displayProgressRef.current >= 98) {
            finishIntro();
          }
        }, remainingMin);
      }
    };

    const markVideoDone = () => {
      if (cancelled) return;
      doneFlagsRef.current.heroVideo = true;
      updateTargetFromFlags();
      tryFinish();
    };

    const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 768 : true;

    let videoCleanup = null;
    if (!isDesktop) {
      markVideoDone();
    } else if (heroVideoEl) {
      if (heroVideoEl.readyState >= 3) {
        markVideoDone();
      } else {
        const cleanup = () => {
          heroVideoEl.removeEventListener('canplay', markVideoDone);
          heroVideoEl.removeEventListener('canplaythrough', markVideoDone);
          heroVideoEl.removeEventListener('loadeddata', markVideoDone);
          heroVideoEl.removeEventListener('error', markVideoDone);
        };
        videoCleanup = cleanup;
        heroVideoEl.addEventListener('canplay', markVideoDone, { once: true });
        heroVideoEl.addEventListener('canplaythrough', markVideoDone, { once: true });
        heroVideoEl.addEventListener('loadeddata', markVideoDone, { once: true });
        heroVideoEl.addEventListener('error', markVideoDone, { once: true });
      }
    }

    pollTimer = setInterval(() => {
      if (completedRef.current) {
        clearInterval(pollTimer);
        return;
      }
      tryFinish();
    }, 50);

    safetyTimer = setTimeout(() => {
      finishIntro();
    }, MAX_WAIT_MS);

    return () => {
      cancelled = true;
      if (fadeTimer) clearTimeout(fadeTimer);
      if (doneTimer) clearTimeout(doneTimer);
      if (minVisualTimer) clearTimeout(minVisualTimer);
      if (safetyTimer) clearTimeout(safetyTimer);
      if (pollTimer) clearInterval(pollTimer);
      if (videoCleanup) videoCleanup();
    };
  }, [heroVideoEl, prefersReduced]);

  const statusText =
    displayProgress >= 100
      ? 'Your workspace is ready.'
      : displayProgress >= 65
      ? 'Aligning your workspace...'
      : 'Preparing your workspace...';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Money Lender"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(56, 128, 245, 0.36) 0%, rgba(29, 78, 216, 0.52) 55%, rgba(15, 42, 102, 0.68) 100%)',
        opacity: isFadingOut ? 0 : 1,
        willChange: 'opacity',
        transition: prefersReduced ? 'none' : 'opacity 480ms cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: isFadingOut ? 'none' : 'auto',
      }}
    >
      <div
        className="flex flex-col items-center justify-center text-center"
        style={{
          opacity: fontsReady || prefersReduced ? 1 : 0,
          transition: prefersReduced ? 'none' : 'opacity 220ms ease-out',
        }}
      >
        {/* 1. Subtle Money Lender Brand Mark */}
        <BrandLogo size={34} className="mb-6 opacity-95 shadow-sm" />

        {/* 2. Oversized High-Contrast Editorial Serif Percentage */}
        <div
          className="text-white font-medium leading-[0.88] tracking-[-0.03em] select-none mb-3.5"
          style={{
            fontFamily: "'Bodoni Moda', Georgia, 'Times New Roman', serif",
            fontSize: 'clamp(4.25rem, 8.5vw, 6rem)',
            textShadow: '0 4px 28px rgba(10, 30, 75, 0.25)',
          }}
        >
          {displayProgress}%
        </div>

        {/* 3. Thin Pill White Progress Bar (proportioned to counter & status) */}
        <div className="w-44 sm:w-52 h-[6px] rounded-full bg-white/30 overflow-hidden">
          <div
            className="h-full rounded-full bg-white"
            style={{ width: `${displayProgress}%` }}
          />
        </div>

        {/* 4. Clean Sans-Serif Loading Status */}
        <p className="mt-3 text-[13px] sm:text-[15px] font-light text-white/85 tracking-wide">
          {statusText}
        </p>
      </div>
    </div>
  );
}
