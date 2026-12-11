import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Calendar, Clock, MapPin, Sparkles } from 'lucide-react';
import type { LanguageCode, WeddingData } from '../types/wedding';
import { getDictionary, pickLocalized } from '../hooks/useTranslation';
import { RoyalSectionDivider } from './ornaments/RoyalOrnaments';

gsap.registerPlugin(ScrollTrigger);

interface EventTimelineProps {
  data: WeddingData;
  language: LanguageCode;
  reducedMotion: boolean;
}

export const EventTimeline: React.FC<EventTimelineProps> = ({
  data,
  language,
  reducedMotion,
}) => {
  const dict = getDictionary(language);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Only show events that are enabled and have actual information
  const visibleEvents = data.events.filter(
    (ev) => ev.enabled && ev.date.trim() && ev.time.trim() && ev.venue.trim()
  );

  useEffect(() => {
    if (reducedMotion || !containerRef.current || visibleEvents.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.from('.timeline-card-item', {
        opacity: 0,
        y: 30,
        stagger: 0.16,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion, visibleEvents.length]);

  if (visibleEvents.length === 0) return null;

  return (
    <section id="timeline" className="relative py-16 sm:py-24 px-4">
      <div className="max-w-3xl mx-auto" ref={containerRef}>
        <div className="text-center">
          <p className="font-royal text-xs tracking-[0.26em] uppercase text-[#D4AF37]">
            {dict.timeline.kicker}
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-4xl text-gold-gradient">
            {dict.timeline.title}
          </h2>
          <RoyalSectionDivider />
          <p className="text-xs sm:text-sm text-[#F6ECD9]/80 max-w-xl mx-auto">
            {dict.timeline.subtitle}
          </p>
        </div>

        {/* Vertical Timeline */}
        <div className="relative mt-12 pl-7 sm:pl-10 space-y-8 before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-[#D4AF37] before:via-[#F3DC8A] before:to-[#D4AF37]/30">
          {visibleEvents.map((event) => (
            <div key={event.id} className="timeline-card-item relative">
              {/* Timeline Lotus Node */}
              <div className="absolute -left-[25px] sm:-left-[31px] top-5 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-[#5B0E14] border-2 border-[#D4AF37] shadow-[0_0_16px_rgba(212,175,55,0.6)]">
                <Sparkles className="w-2.5 h-2.5 text-[#F3DC8A]" />
              </div>

              <div className="rounded-2xl bg-[#3D080E]/90 border border-[#D4AF37]/45 p-5 sm:p-7 shadow-[0_14px_35px_rgba(0,0,0,0.4)] hover:border-[#D4AF37] transition">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-xl sm:text-2xl text-gold-gradient">
                    {pickLocalized(event.title, language)}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-3 py-1 text-[11px] font-medium text-[#F3DC8A]">
                    <Calendar className="w-3 h-3" />
                    {event.date}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#F6ECD9]/90">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                    {event.time}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                    {event.venue}
                    {event.address ? `, ${event.address}` : ''}
                  </span>
                </div>

                {pickLocalized(event.description, language) && (
                  <p className="mt-3 font-serif-editorial text-base text-[#F6ECD9]/85 leading-relaxed">
                    {pickLocalized(event.description, language)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
