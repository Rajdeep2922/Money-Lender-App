import { useState, useCallback } from 'react';
import Navbar from './sections/Navbar';
import Hero from './sections/Hero';
import InformationStrip from './components/InformationStrip';
import Features from './sections/Features';
import HowItWorks from './sections/HowItWorks';
import Explore from './sections/Explore';
import Section5ProductJourney from './sections/Section5ProductJourney';
import FinalCTA from './sections/FinalCTA';
import Footer from './sections/Footer';
import LandingIntro from './components/LandingIntro';
import './landing.css';

// Persists across SPA route changes (e.g. /about -> /landing), resets on full page load/reload
let introPlayedThisDocumentLoad = false;

export default function LandingPage() {
  const [introComplete, setIntroComplete] = useState(() => {
    if (typeof window === 'undefined') return true;
    return introPlayedThisDocumentLoad;
  });

  const [heroVideoEl, setHeroVideoEl] = useState(null);

  const handleIntroComplete = useCallback(() => {
    introPlayedThisDocumentLoad = true;
    setIntroComplete(true);
  }, []);

  return (
    <div className="landing-root">
      {!introComplete && (
        <LandingIntro heroVideoEl={heroVideoEl} onComplete={handleIntroComplete} />
      )}
      {introComplete && <Navbar />}
      <Hero introComplete={introComplete} onVideoElement={setHeroVideoEl} />
      <InformationStrip />
      <Features />
      <HowItWorks />
      <Explore />
      <Section5ProductJourney />
      <FinalCTA />
      <Footer />
    </div>
  );
}
