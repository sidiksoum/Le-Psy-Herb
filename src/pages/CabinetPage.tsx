import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award, ShieldCheck, HeartHandshake, MapPin,
  MessageCircle, Calendar, CheckCircle2, ChevronRight,
  HelpCircle, Sparkles, Building
} from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { buildWhatsAppUrl } from '../types/siteContent';
import { trackEvent } from '../lib/analytics';
import { DecorativeMotifs } from '../components/DecorativeMotifs';

interface CabinetPageProps {
  onNavigateTo: (page: string) => void;
}

export const CabinetPage: React.FC<CabinetPageProps> = ({ onNavigateTo }) => {
  const { content } = useSiteContent();
  const { cabinet, cabinetSection } = content;
  const whatsappUrl = buildWhatsAppUrl(cabinet, cabinet.whatsappDefaultMessage);
  const [activeTab, setActiveTab] = useState<'approche' | 'visite' | 'ethique' | 'faq'>('approche');
  const { pageBanner, approche, visite, ethique, faqs } = cabinetSection;

  return (
    <div className="bg-psy-gradient min-h-screen">

      {/* Page Header Banner - Solid background #0B1528, 100% visible */}
      <section
        className="relative py-12 sm:py-16 text-white overflow-hidden"
        style={{ backgroundColor: '#0B1528' }}
      >
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src={pageBanner.bgImage}
            alt="Cadre du cabinet"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1528] via-[#0B1528]/90 to-[#13284C]/80" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300 mb-3">
            <button onClick={() => onNavigateTo('home')} className="hover:underline">Accueil</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white">Le cabinet</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#48C81B]/20 border border-[#48C81B] text-[#48C81B]">
                <Award className="w-3.5 h-3.5" />
                <span>{pageBanner.badge}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight text-white">
                {pageBanner.title} <br />
                <span className="text-[#48C81B]">{pageBanner.titleHighlight}</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                {pageBanner.description}
              </p>

              {/* Action Buttons - Compact & Proportionnés */}
              <div className="pt-2 flex flex-wrap gap-2.5">
                <button
                  onClick={() => onNavigateTo('rendez-vous')}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-emerald-200" />
                  <span>Prendre un rendez-vous</span>
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_click', { label: 'Page Cabinet' })}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm border border-emerald-400/50 backdrop-blur-md transition-all"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <span>WhatsApp direct</span>
                </a>
              </div>
            </div>

            {/* Doctor Card */}
            <div className="lg:col-span-4">
              <div className="rounded-3xl p-5 bg-white/10 backdrop-blur-md border border-[#48C81B]/40 shadow-soft-lg text-center space-y-2">
                <div className="w-28 h-28 rounded-full mx-auto overflow-hidden border-2 border-[#48C81B] shadow-sm">
                  <img
                    src={cabinet.praticien.avatarUrl}
                    alt={cabinet.praticien.nom}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{cabinet.praticien.nom}</h3>
                  <p className="text-xs text-[#48C81B] font-semibold">{cabinet.praticien.titres}</p>
                </div>
                <div className="pt-1 text-xs text-slate-300 flex items-center justify-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#48C81B]" />
                  <span>{cabinet.adresse}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs navigation */}
      <div className="border-b border-emerald-200 bg-white/95 backdrop-blur-md sticky top-18 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto py-2.5 no-scrollbar">
            {[
              { id: 'approche', label: 'Démarche thérapeutique', icon: <HeartHandshake className="w-4 h-4" /> },
              { id: 'visite', label: 'Le cadre à Riviera 3', icon: <Building className="w-4 h-4" /> },
              { id: 'ethique', label: 'Déontologie et éthique', icon: <ShieldCheck className="w-4 h-4" /> },
              { id: 'faq', label: 'Questions fréquentes', icon: <HelpCircle className="w-4 h-4" /> },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${activeTab === t.id
                  ? 'bg-[#059669] text-white shadow-sm'
                  : 'bg-emerald-50 text-[#334155] hover:bg-emerald-100'
                  }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="relative overflow-hidden">
        <DecorativeMotifs />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">

          {/* Approche */}
          {activeTab === 'approche' && (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="max-w-3xl">
                <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-[#13284C] mb-2">
                  {approche.title}
                </h2>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {approche.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {approche.steps.map((step, idx) => (
                  <div key={idx} className="p-6 rounded-3xl bg-white border border-emerald-200 shadow-sm space-y-2">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#059669] flex items-center justify-center font-bold text-sm">{step.number}</div>
                    <h3 className="font-bold text-[#13284C] text-base">{step.title}</h3>
                    <p className="text-xs text-[#334155] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Visite du Cabinet */}
          {activeTab === 'visite' && (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="max-w-3xl">
                <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-[#13284C] mb-2">
                  {visite.title}
                </h2>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {visite.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="space-y-4">
                  {visite.points.map((pt, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-[#13284C] text-sm">{pt.title}</h4>
                        <p className="text-xs text-[#334155]">{pt.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-3xl overflow-hidden border-2 border-emerald-200 shadow-soft-sm">
                  <img
                    src={visite.image}
                    alt={`Cadre du cabinet ${cabinet.name}`}
                    className="w-full h-72 object-cover"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* Éthique */}
          {activeTab === 'ethique' && (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="max-w-3xl">
                <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-[#13284C] mb-2">
                  {ethique.title}
                </h2>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {ethique.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {ethique.cards.map((card, idx) => (
                  <div key={idx} className="p-6 rounded-3xl bg-white border border-emerald-200 shadow-sm space-y-2">
                    <div className={`flex items-center gap-2 font-bold text-sm ${idx % 2 === 0 ? 'text-[#059669]' : 'text-blue-700'}`}>
                      {idx % 2 === 0 ? <ShieldCheck className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                      <span>{card.title}</span>
                    </div>
                    <p className="text-xs text-[#334155] leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* FAQ */}
          {activeTab === 'faq' && (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="max-w-3xl mb-6">
                <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-[#13284C] mb-1">
                  {cabinetSection.faqTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#334155]">
                  {cabinetSection.faqSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {faqs.map((f, i) => (
                  <div key={f.id || i} className="p-5 rounded-3xl bg-white border border-emerald-200 shadow-sm space-y-2">
                    <h4 className="font-bold text-[#13284C] text-sm flex items-start gap-2">
                      <span className="text-[#059669] font-black">Q.</span>
                      <span>{f.q}</span>
                    </h4>
                    <p className="text-xs text-[#334155] leading-relaxed pl-5">
                      {f.a}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
};
