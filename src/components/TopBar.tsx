import React from 'react';
import { Phone, MapPin, Mail, Clock } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { buildWhatsAppUrl } from '../types/siteContent';
import { trackEvent } from '../lib/analytics';

export const TopBar: React.FC = () => {
  const { content } = useSiteContent();
  const { cabinet } = content;
  const whatsappUrl = buildWhatsAppUrl(cabinet, cabinet.whatsappDefaultMessage);

  return (
    <div 
      className="text-white text-xs py-2 px-3 sm:px-6 lg:px-8 border-b border-emerald-400/30 hidden md:block"
      style={{ backgroundColor: '#0D1B3E' }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('whatsapp_click', { label: 'TopBar' })}
            className="flex items-center gap-1.5 hover:text-[#8EE061] transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-[#8EE061]" />
            <span>Appel et WhatsApp : <strong>{cabinet.telephone}</strong></span>
          </a>
          <div className="flex items-center gap-1.5 text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-[#5ECFA7]" />
            <span>{cabinet.adresse}</span>
          </div>
          <a
            href={`mailto:${cabinet.email}`}
            onClick={() => trackEvent('email_click', { label: 'TopBar' })}
            className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{cabinet.email}</span>
          </a>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-slate-300 text-[11px]">
            <Clock className="w-3 h-3 text-[#8EE061]" />
            <span>{cabinet.horairesCourt}</span>
          </div>
          <span className="w-1 h-1 rounded-full bg-[#8EE061]"></span>
          <span className="text-[11px] font-bold text-[#8EE061]">
            {cabinet.statutOuvert}
          </span>
        </div>
      </div>
    </div>
  );
};
