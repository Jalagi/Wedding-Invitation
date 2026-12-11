import React, { Suspense, useEffect, useState } from 'react';
import { Volume2, VolumeX, Lock } from 'lucide-react';
import { UPLOADED_CARD_WEDDING_DATA } from './data/weddingData';
import type { LanguageCode, RsvpEntry, WeddingData } from './types/wedding';
import {
  loadRsvps,
  loadSavedLanguage,
  loadWeddingData,
  saveLanguage,
} from './services/storageService';
import { soundEngine } from './services/soundService';
import { getDictionary } from './hooks/useTranslation';
import { useReducedMotionSafe } from './hooks/useReducedMotionSafe';
import { FloatingPetals, MangoLeafToranam } from './components/ornaments/RoyalOrnaments';
import { LanguageSelector } from './components/LanguageSelector';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ScratchReveal } from './components/ScratchReveal';
import { WeddingAnnouncement } from './components/WeddingAnnouncement';
import { Countdown } from './components/Countdown';
import { Mandapam } from './components/Mandapam';
import { WeddingDetails } from './components/WeddingDetails';
import { EventTimeline } from './components/EventTimeline';
import { FamilyInvitation } from './components/FamilyInvitation';
import { ClosingSection } from './components/ClosingSection';

const AdminDashboard = React.lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return hash.includes('/admin') || hash === '#admin' || params.get('admin') === 'true';
}

export function App() {
  const reducedMotion = useReducedMotionSafe();
  const [weddingData, setWeddingData] = useState<WeddingData>(UPLOADED_CARD_WEDDING_DATA);
  const [language, setLanguage] = useState<LanguageCode>(() => loadSavedLanguage());
  const [isInvitationOpen, setIsInvitationOpen] = useState(false);
  const [isSoundPlaying, setIsSoundPlaying] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isAdminLocation());
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);

  useEffect(() => {
    let active = true;
    void loadWeddingData().then(({ data }) => {
      if (active) setWeddingData(data);
    });
    void loadRsvps().then((items) => {
      if (active) setRsvps(items);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(isAdminLocation());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const handleLanguageChange = (lang: LanguageCode) => {
    setLanguage(lang);
    saveLanguage(lang);
  };

  const handleToggleSound = () => {
    const playing = soundEngine.toggleAmbience();
    setIsSoundPlaying(playing);
  };

  const handleStartOpenInvitation = () => {
    soundEngine.playTempleBell();
    const playing = soundEngine.startAmbience();
    setIsSoundPlaying(playing);
  };

  const handleOpenInvitation = () => {
    setIsInvitationOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openAdminRoute = () => {
    window.location.hash = '#/admin';
    setIsAdminRoute(true);
  };

  const exitAdminRoute = () => {
    if (window.location.hash) {
      window.location.hash = '';
    }
    if (window.location.search.includes('admin=true')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('admin');
      window.history.replaceState({}, '', url.toString());
    }
    setIsAdminRoute(false);
  };

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#220407] flex items-center justify-center text-[#F3DC8A] font-royal text-sm">
            Loading Wedding Invitation Manager...
          </div>
        }
      >
        <AdminDashboard
          data={weddingData}
          language={language}
          rsvps={rsvps}
          onDataUpdated={setWeddingData}
          onLanguageChange={handleLanguageChange}
          onExitAdmin={exitAdminRoute}
        />
      </Suspense>
    );
  }

  const dict = getDictionary(language);

  return (
    <div className="relative min-h-screen bg-royal-velvet bg-silk-texture text-[#FDF8EE] overflow-x-hidden">
      {/* Gentle Floating Flower Petals */}
      <FloatingPetals
        enabled={isInvitationOpen && weddingData.theme.enablePetals}
        reducedMotion={reducedMotion}
      />

      {/* Section 1: Full-Screen Royal Cover */}
      <WelcomeScreen
        data={weddingData}
        language={language}
        onLanguageChange={handleLanguageChange}
        isOpen={isInvitationOpen}
        onStartOpen={handleStartOpenInvitation}
        onOpen={handleOpenInvitation}
        isSoundPlaying={isSoundPlaying}
        onToggleSound={handleToggleSound}
        reducedMotion={reducedMotion}
      />

      {/* Main Public Invitation Journey */}
      {isInvitationOpen && (
        <>
          {/* Sticky Floating Royal Header */}
          <header className="sticky top-0 z-30 border-b border-[#D4AF37]/30 bg-[#2B0609]/85 backdrop-blur-md">
            <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
              <a
                href="#scratch-reveal"
                className="font-display text-sm sm:text-base font-bold text-gold-gradient tracking-wider truncate"
              >
                {weddingData.bride.name[0]} ♥ {weddingData.groom.name[0]}{' '}
                <span className="hidden sm:inline font-royal text-xs text-[#F6ECD9]/80 ml-1">
                  • {weddingData.ceremony.displayDate}
                </span>
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/45 bg-[#3A070D]/90 px-2.5 py-1.5 text-xs text-[#F3DC8A] hover:bg-[#5B0E14] transition cursor-pointer"
                  aria-label={isSoundPlaying ? dict.welcome.soundOn : dict.welcome.soundOff}
                >
                  {isSoundPlaying ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden md:inline">
                    {isSoundPlaying ? dict.welcome.soundOn : dict.welcome.soundOff}
                  </span>
                </button>
                <LanguageSelector language={language} onChange={handleLanguageChange} />
              </div>
            </div>

            {weddingData.isSampleData && (
              <div className="bg-amber-950/90 border-t border-amber-400/30 px-4 py-1 text-center text-[11px] text-amber-200">
                {dict.header.sampleBadge} — Switch back to your uploaded Marathi card anytime in{' '}
                <button
                  type="button"
                  onClick={openAdminRoute}
                  className="underline font-semibold cursor-pointer"
                >
                  {dict.header.adminLink}
                </button>
              </div>
            )}
          </header>

          {/* Top Mango Leaf Toranam */}
          <div className="pointer-events-none w-full">
            <MangoLeafToranam className="w-full h-12 sm:h-16" />
          </div>

          <main className="relative z-20">
            {/* Section 2: Interactive Gold Foil Scratch-to-Reveal */}
            <ScratchReveal
              data={weddingData}
              language={language}
              reducedMotion={reducedMotion}
            />

            {/* Section 3: Wedding Announcement */}
            <WeddingAnnouncement
              data={weddingData}
              language={language}
              reducedMotion={reducedMotion}
            />

            {/* Section 4: Wedding Countdown */}
            <Countdown
              data={weddingData}
              language={language}
              reducedMotion={reducedMotion}
            />

            {/* Section 5: Traditional Wedding Mandapam */}
            <Mandapam
              data={weddingData}
              language={language}
              reducedMotion={reducedMotion}
            />

            {/* Section 6: Wedding Details */}
            <WeddingDetails
              data={weddingData}
              language={language}
              reducedMotion={reducedMotion}
            />

            {/* Section 7: Event Timeline */}
            <EventTimeline
              data={weddingData}
              language={language}
              reducedMotion={reducedMotion}
            />

            {/* Section 8: Family Invitation */}
            <FamilyInvitation
              data={weddingData}
              language={language}
              reducedMotion={reducedMotion}
            />

            {/* Section 9: Final Closing, RSVP & Share */}
            <ClosingSection
              data={weddingData}
              language={language}
              reducedMotion={reducedMotion}
              onRsvpSubmitted={(entry) => setRsvps((prev) => [entry, ...prev])}
            />
          </main>

          {/* Subtle Footer with Separate Owner Portal Entry */}
          <footer className="relative z-20 border-t border-[#D4AF37]/25 bg-[#1D0306]/90 px-4 py-7 text-center text-xs text-[#F6ECD9]/70">
            <p className="font-royal tracking-[0.16em] uppercase text-[#D4AF37]">
              {weddingData.senderFirm.senderName} • {weddingData.senderFirm.firmName}
            </p>
            <p className="mt-1 text-[11px] text-[#F6ECD9]/55">
              {weddingData.bride.name} &amp; {weddingData.groom.name} — {weddingData.ceremony.displayDate}
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={openAdminRoute}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/25 px-3 py-1 text-[11px] text-[#D4AF37]/70 hover:text-[#F3DC8A] hover:border-[#D4AF37]/60 transition cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                <span>{dict.header.adminLink}</span>
              </button>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}

export default App;
