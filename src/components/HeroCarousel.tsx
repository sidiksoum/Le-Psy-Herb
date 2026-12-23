import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar, MessageCircle, Sparkles, Shield, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { buildWhatsAppUrl } from '../types/siteContent';
import { trackEvent } from '../lib/analytics';
import { DecorativeMotifs } from './DecorativeMotifs';

interface HeroCarouselProps {
  onNavigateTo: (page: string) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ onNavigateTo }) => {
  const { content } = useSiteContent();
  const { heroSlides, cabinet } = content;
  const whatsappUrl = buildWhatsAppUrl(cabinet, cabinet.whatsappDefaultMessage);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex = heroSlides.length > 0 ? currentSlide % heroSlides.length : 0;

  const nextSlide = useCallback(() => {
    if (heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  }, [heroSlides.length]);

  const prevSlide = () => {
    if (heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  useEffect(() => {
    if (isPaused || heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 7000);
    return () => clearInterval(timer);
  }, [nextSlide, isPaused, heroSlides.length]);

  if (heroSlides.length === 0) {
    return null;
  }

  const slide = heroSlides[safeIndex];
  const bgImage = slide.bgImage;

  return (
    <section
      className="relative overflow-hidden bg-psy-gradient min-h-[560px] sm:min-h-[480px] lg:min-h-[520px] flex items-center justify-center transition-all"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.img
            key={`img-${slide.id}`}
            src={bgImage}
            alt={`Illustration ${cabinet.name}`}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full h-full object-cover"
          />
        </AnimatePresence>
      </div>

      {/* Motifs botaniques & santé */}
      <DecorativeMotifs variant="hero" />

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full">
        <div className="relative min-h-[380px] flex items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full"
            >
              <div className="lg:col-span-9 xl:col-span-8 space-y-4 sm:space-y-4 text-center lg:text-left py-2">
                <div className="inline-flex items-center gap-2 px-4.5 py-2 sm:py-1.5 rounded-full text-sm sm:text-xs font-black bg-[#059669] text-white shadow-lg border border-emerald-300">
                  <Sparkles className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#8EE061] fill-current" />
                  <span className="tracking-wide">{slide.tag}</span>
                </div>

                <h1 className="text-4xl sm:text-4xl lg:text-5xl xl:text-6xl font-black font-display text-[#071329] tracking-tight leading-[1.14] sm:leading-tight [text-shadow:_0_2px_14px_rgba(255,255,255,0.95),_0_1px_3px_rgba(255,255,255,1)]">
                  {slide.title}{' '}
                  <span className="text-[#047857] [text-shadow:_0_2px_14px_rgba(255,255,255,0.95),_0_1px_3px_rgba(255,255,255,1)]">
                    {slide.highlight}
                  </span>
                </h1>

                <p className="text-base sm:text-base md:text-lg text-[#071329] font-black leading-snug sm:leading-relaxed max-w-2xl mx-auto lg:mx-0 [text-shadow:_0_1px_10px_rgba(255,255,255,0.95),_0_1px_2px_rgba(255,255,255,1)]">
                  {slide.subtitle}
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-3 sm:pt-2 w-full sm:w-auto">
                  <button
                    onClick={() => onNavigateTo('rendez-vous')}
                    className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-4 sm:py-3 rounded-2xl sm:rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-black text-base sm:text-sm shadow-xl shadow-emerald-950/30 border border-emerald-400 transition-all cursor-pointer"
                  >
                    <Calendar className="w-5 h-5 sm:w-4 sm:h-4 text-emerald-200" />
                    <span>{slide.ctaPrimaryLabel}</span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('whatsapp_click', { label: 'Hero Carrousel' })}
                    className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-4 sm:py-3 rounded-2xl sm:rounded-xl bg-white hover:bg-emerald-50 text-[#059669] font-black text-base sm:text-sm border-2 border-[#059669] shadow-xl shadow-emerald-950/20 transition-all"
                  >
                    <MessageCircle className="w-5 h-5 sm:w-4 sm:h-4 text-[#059669]" />
                    <span>{slide.ctaSecondaryLabel}</span>
                  </a>

                  <button
                    onClick={() => onNavigateTo(slide.ctaLinkPage || 'prestations')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-2xl sm:rounded-xl bg-white/95 hover:bg-white text-[#071329] font-black text-sm sm:text-sm border border-emerald-300 shadow-md transition-colors cursor-pointer"
                  >
                    <span>{slide.ctaLinkLabel}</span>
                    <ArrowRight className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#059669]" />
                  </button>
                </div>

                <div className="pt-3 hidden sm:flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3 text-xs font-black text-[#071329]">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 border border-emerald-300 shadow-md">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                    <span>Secret médical absolu</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 border border-emerald-300 shadow-md">
                    <Shield className="w-3.5 h-3.5 text-[#059669]" />
                    <span>{cabinet.praticien.nom}</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 border border-emerald-300 shadow-md">
                    <span className="w-2 h-2 rounded-full bg-[#059669] animate-ping" />
                    <span>{cabinet.adresse.split(',')[0]}{cabinet.adresse.split(',')[1] ? `,${cabinet.adresse.split(',')[1]}` : ''}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3 xl:col-span-4 hidden lg:flex flex-col justify-end items-end h-full">
                <div className="rounded-2xl p-3 bg-white/95 border border-emerald-300 shadow-lg flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#059669] text-white flex items-center justify-center font-black text-base shadow-sm">
                    Ψ
                  </div>
                  <div>
                    <div className="text-xs font-black text-[#071329]">{slide.badgeText}</div>
                    <div className="text-[11px] text-[#059669] font-black flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#48C81B] animate-pulse" />
                      <span>{slide.badgeSub}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Carousel Indicators */}
        {heroSlides.length > 1 && (
          <div className="mt-6 flex items-center justify-between p-2.5 sm:p-3 rounded-2xl border border-emerald-200 shadow-md">
            <div className="flex items-center gap-2 sm:gap-2.5">
              {heroSlides.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-3 sm:h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    safeIndex === idx
                      ? 'w-12 sm:w-10 bg-[#059669]'
                      : 'w-3 sm:w-2.5 bg-[#0D1B3E]/30 hover:bg-[#0D1B3E]/60'
                  }`}
                  aria-label={`Aller au slide ${idx + 1}`}
                />
              ))}
              <span className="hidden sm:inline-block text-xs font-bold text-[#0D1B3E] ml-2">
                {String(safeIndex + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={prevSlide}
                className="p-3 sm:p-2 rounded-xl bg-white hover:bg-emerald-50 text-[#0D1B3E] border border-emerald-300 transition-all cursor-pointer shadow-sm"
                aria-label="Slide précédent"
              >
                <ChevronLeft className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>
              <button
                onClick={nextSlide}
                className="p-3 sm:p-2 rounded-xl bg-white hover:bg-emerald-50 text-[#0D1B3E] border border-emerald-300 transition-all cursor-pointer shadow-sm"
                aria-label="Slide suivant"
              >
                <ChevronRight className="w-5 h-5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
