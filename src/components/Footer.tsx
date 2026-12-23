import React from 'react';
import { MapPin, Phone, Mail, Clock, ShieldCheck, Heart, ExternalLink, Calendar, MessageCircle, Lock } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { buildWhatsAppUrl } from '../types/siteContent';
import { trackEvent } from '../lib/analytics';

interface FooterProps {
  onNavigate?: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { content } = useSiteContent();
  const { cabinet, navigation, prestations } = content;
  const whatsappUrl = buildWhatsAppUrl(cabinet, cabinet.whatsappDefaultMessage);

  const handleNav = (page: string) => {
    if (onNavigate) {
      onNavigate(page);
    } else {
      window.location.hash = page;
    }
  };

  return (
    <footer
      id="site-footer"
      className="text-white pt-12 pb-10 border-t-4 border-[#059669] relative z-10"
      style={{ backgroundColor: '#0B1528' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top Callout Bar */}
        <div
          className="mb-12 p-6 sm:p-7 rounded-3xl text-white border-2 border-[#059669]/60 shadow-soft-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
          style={{ backgroundColor: '#13284C' }}
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#48C81B]/20 text-[#48C81B] border border-[#48C81B]/40">
              <span>{navigation.footerCtaBadge}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-display text-white">
              {navigation.footerCtaTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-200">
              {navigation.footerCtaDescription}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            <button
              onClick={() => handleNav('rendez-vous')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-emerald-200" />
              <span>Prendre un rendez-vous</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { label: 'Footer' })}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4 text-white" />
              <span>WhatsApp direct</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* 4 Main Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/10 text-xs text-slate-300">

          {/* Col 1: Identity & Brand */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-emerald-400 bg-white shadow-sm">
                <img src={cabinet.logoUrl} alt={cabinet.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="text-xl font-black font-display tracking-tight text-white">
                  {cabinet.brandPrefix} <span className="text-[#48C81B]">{cabinet.brandAccent}</span>
                </span>
                <p className="text-[10px] font-bold text-[#48C81B]">
                  {cabinet.devise.replace(cabinet.name, '').trim() || cabinet.devise}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {navigation.footerDescription}
            </p>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-0.5 text-[11px]">
              <div className="font-bold text-white">{cabinet.praticien.nom}</div>
              <div className="text-[#48C81B] font-medium">{cabinet.praticien.titres}</div>
            </div>
          </div>

          {/* Col 2: Navigation Pages */}
          <div className="lg:col-span-3 space-y-2.5">
            <h4 className="text-xs font-bold tracking-wider uppercase text-white border-l-2 border-[#48C81B] pl-2">
              {navigation.footerPagesTitle}
            </h4>
            <ul className="space-y-1.5 text-slate-300">
              <li>
                <button onClick={() => handleNav('home')} className="hover:text-[#48C81B] transition-colors cursor-pointer text-left">
                  {navigation.labels.home}
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('cabinet')} className="hover:text-[#48C81B] transition-colors cursor-pointer text-left">
                  {navigation.labels.cabinet}
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('prestations')} className="hover:text-[#48C81B] transition-colors cursor-pointer text-left">
                  Les {prestations.length} prestations cliniques
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('rendez-vous')} className="hover:text-[#48C81B] transition-colors cursor-pointer text-left">
                  Prendre rendez-vous en ligne
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('astuces')} className="hover:text-[#48C81B] transition-colors cursor-pointer text-left">
                  {navigation.labels.astuces}
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('contact')} className="hover:text-[#48C81B] transition-colors cursor-pointer text-left">
                  {navigation.labels.contact} et plan d'accès
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Accès & Horaires */}
          <div className="lg:col-span-3 space-y-2.5">
            <h4 className="text-xs font-bold tracking-wider uppercase text-white border-l-2 border-[#2DD4BF] pl-2">
              {navigation.footerAccessTitle}
            </h4>
            <ul className="space-y-2 text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#48C81B] shrink-0 mt-0.5" />
                <span>{cabinet.adresse}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
                <span>{cabinet.horaires}</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-white shrink-0 mt-0.5" />
                <a href={`mailto:${cabinet.email}`} onClick={() => trackEvent('email_click', { label: 'Footer' })} className="hover:underline text-slate-200">{cabinet.email}</a>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <a href={`tel:${cabinet.telephoneRaw}`} onClick={() => trackEvent('phone_click', { label: 'Footer' })} className="hover:underline font-bold text-white">
                  {cabinet.telephone}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Éthique & Déontologie */}
          <div className="lg:col-span-2 space-y-2.5">
            <h4 className="text-xs font-bold tracking-wider uppercase text-white border-l-2 border-emerald-400 pl-2">
              {navigation.footerEthicsTitle}
            </h4>
            <div className="space-y-1.5 text-[11px] text-slate-300">
              <div className="flex items-center gap-1.5 text-white font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#48C81B]" />
                <span>{navigation.footerEthicsSubtitle}</span>
              </div>
              <p>{navigation.footerEthicsText}</p>
              <div className="pt-1 text-emerald-200 font-medium">
                {navigation.footerTagline}
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Legal / Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-3">
          <p>© {new Date().getFullYear()} {navigation.footerCopyright}</p>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span>{navigation.footerTagline}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              Fait avec rigueur et empathie
              <Heart className="w-3.5 h-3.5 text-[#48C81B] fill-current inline" />
            </span>
            <span>•</span>
            <button
              onClick={() => handleNav('admin')}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-emerald-300 transition-colors cursor-pointer"
              title="Accès administration du site"
            >
              <Lock className="w-3 h-3" />
              <span>Admin</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
