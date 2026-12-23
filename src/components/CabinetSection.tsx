import React from 'react';
import { motion } from 'framer-motion';
import { UserCheck, Users, MapPin, ShieldCheck, Phone, MessageCircle, Award, CheckCircle } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { buildWhatsAppUrl, CabinetPillar } from '../types/siteContent';
import { trackEvent } from '../lib/analytics';
import { DecorativeMotifs } from './DecorativeMotifs';

const getPillarIcon = (iconName: CabinetPillar['iconName']) => {
  switch (iconName) {
    case 'Users': return <Users className="w-5 h-5" />;
    case 'MapPin': return <MapPin className="w-5 h-5" />;
    case 'ShieldCheck': return <ShieldCheck className="w-5 h-5" />;
    default: return <UserCheck className="w-5 h-5" />;
  }
};

export const CabinetSection: React.FC = () => {
  const { content } = useSiteContent();
  const { cabinet, cabinetSection } = content;
  const whatsappUrl = buildWhatsAppUrl(cabinet, cabinet.whatsappDefaultMessage);

  return (
    <section id="cabinet" className="py-12 sm:py-16 bg-transparent relative overflow-hidden">
      <DecorativeMotifs />

      <div className="absolute top-10 right-10 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-[#059669] mb-3 shadow-sm border border-emerald-200">
            <Award className="w-3.5 h-3.5 text-[#059669]" />
            <span>{cabinetSection.homeBadge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-[#0D1B3E] tracking-tight">
            {cabinetSection.homeTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#1E293B] font-medium leading-relaxed">
            {cabinetSection.homeSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl p-6 sm:p-7 bg-white/95 backdrop-blur-md border border-white/80 shadow-soft-md text-center">
              <div className="relative mx-auto w-32 h-32 sm:w-36 sm:h-36 rounded-full p-1 bg-gradient-to-tr from-[#059669] via-[#8EE061] to-[#5ECFA7] shadow-sm mb-4">
                <div className="w-full h-full rounded-full overflow-hidden bg-white">
                  <img
                    src={cabinet.praticien.avatarUrl}
                    alt={cabinet.praticien.nom}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute bottom-0 right-1 w-8 h-8 rounded-full bg-[#059669] text-white flex items-center justify-center font-bold text-sm shadow-sm border-2 border-white">
                  Ψ
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-bold font-display text-[#0D1B3E]">
                  {cabinet.praticien.nom}
                </h3>
                <p className="text-xs font-semibold text-[#059669] leading-snug">
                  {cabinet.praticien.titres}
                </p>
                <div className="pt-1 flex items-center justify-center gap-1.5 text-xs text-[#1E293B] font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#059669]" />
                  <span>{cabinet.adresse}</span>
                </div>
              </div>

              <p className="mt-4 text-xs text-[#334155] leading-relaxed italic bg-emerald-50/60 p-3.5 rounded-2xl border border-emerald-100">
                « {cabinet.praticien.citation} »
              </p>

              <div className="mt-5 flex gap-2">
                <a
                  href={`tel:${cabinet.telephoneRaw}`}
                  onClick={() => trackEvent('phone_click', { label: 'Section Cabinet' })}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#0D1B3E] font-bold text-xs border border-emerald-200 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Appeler</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_click', { label: 'Section Cabinet' })}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs shadow-sm transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </motion.div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {cabinetSection.pillars.map((pillar, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="p-5 rounded-3xl bg-white/95 backdrop-blur-md border border-white/80 shadow-soft-sm hover:shadow-soft-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#059669] flex items-center justify-center mb-2.5">
                    {getPillarIcon(pillar.iconName)}
                  </div>
                  <h4 className="text-sm font-bold font-display text-[#0D1B3E] mb-1">
                    {pillar.title}
                  </h4>
                  <p className="text-xs text-[#334155] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-emerald-100 flex items-center gap-1 text-[11px] font-bold text-[#059669]">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{pillar.footerLabel}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
