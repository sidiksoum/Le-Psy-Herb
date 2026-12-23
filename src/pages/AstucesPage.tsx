import React from 'react';
import { AstucesGuidesSection } from '../components/AstucesGuidesSection';
import { ChevronRight, BookOpen } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { buildWhatsAppUrl } from '../types/siteContent';
import { trackEvent } from '../lib/analytics';

interface AstucesPageProps {
  onNavigateTo: (page: string) => void;
}

export const AstucesPage: React.FC<AstucesPageProps> = ({ onNavigateTo }) => {
  const { content } = useSiteContent();
  const { cabinet, astucesMeta } = content;
  const { pageBanner } = astucesMeta;
  const whatsappUrl = buildWhatsAppUrl(cabinet, cabinet.whatsappDefaultMessage);

  return (
    <div className="bg-psy-gradient min-h-screen">
      <section
        className="relative py-12 sm:py-16 text-white overflow-hidden"
        style={{ backgroundColor: '#0B1528' }}
      >
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src={pageBanner.bgImage}
            alt="Astuces et Guides"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1528] via-[#0B1528]/90 to-[#13284C]/80" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300 mb-3">
            <button onClick={() => onNavigateTo('home')} className="hover:underline">Accueil</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white">Astuces et guides</span>
          </div>

          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#48C81B]/20 border border-[#48C81B] text-[#48C81B]">
              <BookOpen className="w-3.5 h-3.5 text-[#48C81B]" />
              <span>{pageBanner.badge}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight text-white">
              {pageBanner.title} <br />
              <span className="text-[#48C81B]">{pageBanner.titleHighlight}</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {pageBanner.description}
            </p>
          </div>
        </div>
      </section>

      <AstucesGuidesSection />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div
          className="p-6 sm:p-8 rounded-3xl text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-soft-sm border border-emerald-400/40"
          style={{ backgroundColor: '#13284C' }}
        >
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-lg sm:text-xl font-bold font-display text-white">
              {astucesMeta.bottomCtaTitle}
            </h3>
            <p className="text-xs text-slate-200">
              {astucesMeta.bottomCtaDescription}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              onClick={() => onNavigateTo('rendez-vous')}
              className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
            >
              Prendre un rendez-vous
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { label: 'Page Astuces' })}
              className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm border border-white/30 transition-all text-center"
            >
              WhatsApp ({cabinet.telephone})
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
