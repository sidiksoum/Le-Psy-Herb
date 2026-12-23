import React from 'react';
import { AppointmentWizard } from '../components/AppointmentWizard';
import { ChevronRight, Calendar, ShieldCheck, Clock, MessageCircle, CheckCircle2 } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';

interface RendezVousPageProps {
  onNavigateTo: (page: string) => void;
  selectedPrestation: string;
}

export const RendezVousPage: React.FC<RendezVousPageProps> = ({
  onNavigateTo,
  selectedPrestation,
}) => {
  const { content } = useSiteContent();
  const { cabinet, rendezVous } = content;
  const { pageBanner, reassuranceCards, tipsTitle, tips } = rendezVous;

  const getCardIcon = (idx: number) => {
    if (idx === 0) return <ShieldCheck className="w-5 h-5" />;
    if (idx === 1) return <Clock className="w-5 h-5" />;
    return <MessageCircle className="w-5 h-5" />;
  };

  return (
    <div className="bg-psy-gradient min-h-screen">
      <section
        className="relative py-12 sm:py-16 text-white overflow-hidden"
        style={{ backgroundColor: '#0B1528' }}
      >
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src={pageBanner.bgImage}
            alt="Prise de rendez-vous"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1528] via-[#0B1528]/90 to-[#13284C]/80" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300 mb-3">
            <button onClick={() => onNavigateTo('home')} className="hover:underline">Accueil</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white">Rendez-vous en ligne</span>
          </div>

          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#48C81B]/20 border border-[#48C81B] text-[#48C81B]">
              <Calendar className="w-3.5 h-3.5 text-[#48C81B]" />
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

      <div className="py-6">
        <AppointmentWizard initialPrestation={selectedPrestation} />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {reassuranceCards.map((card, idx) => (
            <div key={idx} className="p-5 rounded-3xl bg-white border border-emerald-200 shadow-sm space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#059669] flex items-center justify-center">
                {getCardIcon(idx)}
              </div>
              <h4 className="font-bold text-[#13284C] text-sm">{card.title}</h4>
              <p className="text-xs text-[#334155] leading-relaxed">
                {card.description}
                {idx === reassuranceCards.length - 1 && (
                  <>
                    {' '}
                    <strong className="text-[#059669]">{cabinet.telephone}</strong>
                  </>
                )}
              </p>
            </div>
          ))}
        </div>

        <div className="p-6 rounded-3xl bg-emerald-50/70 border border-emerald-200">
          <h3 className="font-bold text-[#13284C] text-base mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#059669]" />
            <span>{tipsTitle}</span>
          </h3>
          <ul className="space-y-1.5 text-xs text-[#334155]">
            {tips.map((tip, idx) => (
              <li key={idx}>• {tip}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
