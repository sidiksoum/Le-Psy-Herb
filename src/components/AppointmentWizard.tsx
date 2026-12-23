import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, CheckCircle2, User, Phone, MessageCircle, Send, Sparkles, Building, Home, Briefcase, Mail, ExternalLink, ArrowLeft } from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { buildWhatsAppUrl } from '../types/siteContent';
import { trackEvent } from '../lib/analytics';
import { DecorativeMotifs } from './DecorativeMotifs';

interface AppointmentWizardProps {
  initialPrestation?: string;
  onSuccess?: () => void;
}

export const AppointmentWizard: React.FC<AppointmentWizardProps> = ({
  initialPrestation = '',
}) => {
  const { content } = useSiteContent();
  const { prestations, cabinet, rendezVous } = content;
  const availableSlots = rendezVous.slots.length > 0 ? rendezVous.slots : ['Matin (08h00 – 12h00)'];

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedPrestation, setSelectedPrestation] = useState<string>(
    initialPrestation || prestations[0]?.title || ''
  );
  const [selectedLocation, setSelectedLocation] = useState<'Cabinet' | 'Entreprise' | 'En privé'>('Cabinet');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>(availableSlots[0]);
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  useEffect(() => {
    if (initialPrestation) {
      setSelectedPrestation(initialPrestation);
    }
  }, [initialPrestation]);

  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone) return;
    setIsSubmitted(true);
    setCurrentStep(4);
  };

  const generateWhatsAppConfirmationLink = () => {
    const message = `Bonjour Dr. KONE (Cabinet ${cabinet.name}),\nJe souhaite confirmer ma demande de rendez-vous en ligne :\n\n• Prestation : ${selectedPrestation}\n• Lieu : ${selectedLocation}\n• Date souhaitée : ${selectedDate}\n• Créneau : ${selectedSlot}\n• Nom : ${fullName}\n• Téléphone : ${phone}${email ? `\n• E-mail : ${email}` : ''}${notes ? `\n• Précision : ${notes}` : ''}\n\nMerci de me recontacter pour la validation.`;
    return buildWhatsAppUrl(cabinet, message);
  };

  const generateEmailConfirmationLink = () => {
    const subject = `Demande de rendez-vous : ${selectedPrestation} - ${fullName}`;
    const body = `Bonjour ${cabinet.praticien.nom},

Je souhaite solliciter une prise de rendez-vous au cabinet ${cabinet.name} selon les informations suivantes :

• Prestation : ${selectedPrestation}
• Lieu de consultation : ${selectedLocation} (${cabinet.adresse})
• Date souhaitée : ${selectedDate}
• Créneau horaire : ${selectedSlot}

Mes coordonnées :
• Nom et prénom : ${fullName}
• Téléphone / WhatsApp : ${phone}${email ? `\n• Adresse e-mail : ${email}` : ''}${notes ? `\n• Précision ou motif : ${notes}` : ''}

Merci de me confirmer la disponibilité de ce créneau ainsi que les modalités pratiques.

Bien cordialement,
${fullName}`;
    return `mailto:${cabinet.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const steps = [
    { num: 1, title: "01. Prestation", desc: "Choisir le soin" },
    { num: 2, title: "02. Lieu et moment", desc: "Cabinet ou privé" },
    { num: 3, title: "03. Coordonnées", desc: "Nom et contact" },
    { num: 4, title: "04. Confirmation", desc: "Choix d'envoi" }
  ];

  return (
    <section id="rendez-vous" className="py-12 sm:py-16 bg-transparent relative overflow-hidden">
      {/* Motifs botaniques & santé (Feuilles, Coeur, Lotus, Psi) */}
      <DecorativeMotifs />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-[#059669] mb-3 shadow-sm border border-emerald-200">
            <Calendar className="w-3.5 h-3.5 text-[#059669]" />
            <span>{rendezVous.wizardBadge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-[#0D1B3E] tracking-tight">
            {rendezVous.wizardTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#1E293B] font-medium leading-relaxed">
            {rendezVous.wizardSubtitle}
          </p>
        </div>

        {/* Wizard Main Card */}
        <div className="rounded-3xl border border-white/80 bg-white/95 backdrop-blur-md p-6 sm:p-8 shadow-soft-md relative">

          {/* Step Progress Tracker */}
          <div className="grid grid-cols-4 gap-2 mb-8 pb-5 border-b border-emerald-100">
            {steps.map((s) => {
              const isActive = currentStep === s.num;
              const isPast = currentStep > s.num;
              return (
                <div key={s.num} className="flex flex-col items-center sm:items-start text-center sm:text-left">
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${isPast
                        ? 'bg-[#059669] text-white'
                        : isActive
                          ? 'bg-[#0D1B3E] text-white shadow-sm'
                          : 'bg-emerald-100 text-[#334155]'
                        }`}
                    >
                      {isPast ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                    </div>
                    <span className="hidden sm:inline font-bold text-xs text-[#0D1B3E]">
                      {s.title}
                    </span>
                  </div>
                  <span className="text-[10px] sm:text-xs text-[#334155] hidden sm:block">
                    {s.desc}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Form Content Steps */}
          <form onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">

              {/* STEP 1: Choisir la prestation */}
              {currentStep === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  className="space-y-5"
                >
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold font-display text-[#0D1B3E] mb-1">
                      Étape 1 : choisissez votre prestation
                    </h3>
                    <p className="text-xs text-[#334155]">
                      Sélectionnez la prise en charge la plus adaptée à votre situation :
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                    {prestations.map((p) => {
                      const isSelected = selectedPrestation === p.title;
                      return (
                        <div
                          key={p.id}
                          onClick={() => setSelectedPrestation(p.title)}
                          className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-2.5 ${isSelected
                            ? 'border-[#059669] bg-emerald-50 shadow-sm'
                            : 'border-emerald-100 bg-white hover:bg-emerald-50/50'
                            }`}
                        >
                          <div className={`w-4 h-4 rounded-full mt-0.5 border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-[#059669] bg-[#059669] text-white' : 'border-slate-400'
                            }`}>
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-[#0D1B3E]">{p.title}</div>
                            <div className="text-[11px] text-[#334155] line-clamp-1 mt-0.5">{p.shortDescription}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
                    >
                      Continuer vers lieu et moment →
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Choisir lieu et moment */}
              {currentStep === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  className="space-y-5"
                >
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold font-display text-[#0D1B3E] mb-1">
                      Étape 2 : lieu d'intervention et date souhaitée
                    </h3>
                    <p className="text-xs text-[#334155]">
                      Définissez vos préférences de cadre de consultation et d'horaire :
                    </p>
                  </div>

                  {/* Lieu selector */}
                  <div>
                    <label className="block text-xs font-bold text-[#0D1B3E] mb-2">
                      Lieu de la consultation :
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { id: 'Cabinet', label: rendezVous.locations.cabinetTitle, desc: rendezVous.locations.cabinetDesc, icon: <Building className="w-4 h-4" /> },
                        { id: 'Entreprise', label: rendezVous.locations.entrepriseTitle, desc: rendezVous.locations.entrepriseDesc, icon: <Briefcase className="w-4 h-4" /> },
                        { id: 'En privé', label: rendezVous.locations.priveTitle, desc: rendezVous.locations.priveDesc, icon: <Home className="w-4 h-4" /> }
                      ].map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => setSelectedLocation(item.id as any)}
                          className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${selectedLocation === item.id
                            ? 'border-[#059669] bg-emerald-50 text-[#0D1B3E] font-bold'
                            : 'border-emerald-100 bg-white hover:bg-emerald-50 text-[#334155]'
                            }`}
                        >
                          <div className="flex items-center gap-1.5 mb-1 text-[#059669]">
                            {item.icon}
                            <span className="text-xs font-bold">{item.label}</span>
                          </div>
                          <span className="text-[10px] text-[#334155]">{item.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Date & Créneau */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#0D1B3E] mb-1">
                        Date souhaitée :
                      </label>
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-white text-xs sm:text-sm font-semibold text-[#0D1B3E] focus:outline-none focus:border-[#059669]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D1B3E] mb-1">
                        Créneau horaire :
                      </label>
                      <select
                        value={selectedSlot}
                        onChange={(e) => setSelectedSlot(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-white text-xs sm:text-sm font-semibold text-[#0D1B3E] focus:outline-none focus:border-[#059669]"
                      >
                        {availableSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-3 flex justify-between">
                    <button
                      type="button"
                      onClick={handlePrev}
                      className="px-4 py-2 rounded-xl border border-emerald-300 text-[#334155] font-bold text-xs hover:bg-emerald-50 cursor-pointer"
                    >
                      ← Retour
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm shadow-sm cursor-pointer"
                    >
                      Vos coordonnées →
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: Coordonnées */}
              {currentStep === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  className="space-y-4"
                >
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold font-display text-[#0D1B3E] mb-1">
                      Étape 3 : vos coordonnées pour confirmation
                    </h3>
                    <p className="text-xs text-[#334155]">
                      Aucun détail médical confidentiel n'est exigé ici :
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-[#0D1B3E] mb-1">
                        Nom et prénom *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          placeholder="Ex: Kouamé Sarah"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-emerald-200 bg-white text-xs sm:text-sm font-semibold text-[#0D1B3E] focus:outline-none focus:border-[#059669]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D1B3E] mb-1">
                        Téléphone / WhatsApp *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="tel"
                          required
                          placeholder="+225 07 ... ou 05 ..."
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-emerald-200 bg-white text-xs sm:text-sm font-semibold text-[#0D1B3E] focus:outline-none focus:border-[#059669]"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D1B3E] mb-1">
                      Adresse e-mail (facultative)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="email"
                        placeholder="exemple@domaine.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-emerald-200 bg-white text-xs sm:text-sm font-semibold text-[#0D1B3E] focus:outline-none focus:border-[#059669]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D1B3E] mb-1">
                      Motif ou précision facultative
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ex: Première consultation pour mon fils de 8 ans..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full p-3 rounded-xl border border-emerald-200 bg-white text-xs text-[#0D1B3E] focus:outline-none focus:border-[#059669]"
                    />
                  </div>

                  <div className="p-2.5 rounded-xl bg-emerald-50 text-[#059669] text-[11px] font-semibold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 shrink-0 text-[#8EE061]" />
                    <span>Vos données restent strictement confidentielles au secrétariat du cabinet.</span>
                  </div>

                  <div className="pt-3 flex justify-between items-center">
                    <button
                      type="button"
                      onClick={handlePrev}
                      className="px-4 py-2 rounded-xl border border-emerald-300 text-[#334155] font-bold text-xs hover:bg-emerald-50 cursor-pointer"
                    >
                      ← Retour
                    </button>

                    <button
                      type="submit"
                      disabled={!fullName || !phone}
                      className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      <span>Continuer vers le choix d'envoi →</span>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 4: Confirmation & Choix du canal d'envoi (WhatsApp ou E-mail) */}
              {currentStep === 4 && isSubmitted && (
                <motion.div
                  key="step-4"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-2 space-y-6"
                >
                  <div className="text-center space-y-2">
                    <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#059669] flex items-center justify-center mx-auto shadow-sm">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black font-display text-[#0D1B3E]">
                      Votre demande est prête !
                    </h3>
                    <p className="text-xs sm:text-sm text-[#334155] max-w-lg mx-auto leading-relaxed">
                      Merci <strong>{fullName}</strong>. Pour finaliser et transmettre votre dossier au <strong>{cabinet.praticien.nom}</strong>, choisissez votre canal d'envoi préféré ci-dessous :
                    </p>
                  </div>

                  {/* Recap card */}
                  <div className="max-w-xl mx-auto p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs text-left space-y-2">
                    <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                      <span className="font-bold text-[#0D1B3E] text-xs uppercase tracking-wider">
                        Récapitulatif de votre rendez-vous
                      </span>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(3)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#059669] hover:underline cursor-pointer"
                      >
                        <ArrowLeft className="w-3 h-3" />
                        <span>Modifier mes informations</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700 pt-1">
                      <div><strong className="text-[#0D1B3E]">Prestation :</strong> {selectedPrestation}</div>
                      <div><strong className="text-[#0D1B3E]">Lieu :</strong> {selectedLocation}</div>
                      <div><strong className="text-[#0D1B3E]">Date :</strong> {selectedDate}</div>
                      <div><strong className="text-[#0D1B3E]">Créneau :</strong> {selectedSlot}</div>
                      <div><strong className="text-[#0D1B3E]">Nom :</strong> {fullName}</div>
                      <div><strong className="text-[#0D1B3E]">Téléphone :</strong> {phone}</div>
                      {email && <div><strong className="text-[#0D1B3E]">E-mail :</strong> {email}</div>}
                    </div>

                    {notes && (
                      <div className="pt-1 border-t border-emerald-200/60 text-[11px] text-[#334155]">
                        <strong className="text-[#0D1B3E]">Précision :</strong> {notes}
                      </div>
                    )}
                  </div>

                  {/* Channel Selection Options: WhatsApp vs. Email */}
                  <div className="max-w-xl mx-auto">
                    <p className="text-xs font-bold text-center text-[#0D1B3E] mb-3">
                      Choisissez comment transmettre votre demande :
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {/* Option 1: WhatsApp */}
                      <a
                        href={generateWhatsAppConfirmationLink()}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('rdv_submit_whatsapp', { label: selectedPrestation })}
                        className="group flex flex-col items-center text-center p-4 rounded-2xl bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-md hover:shadow-lg hover:brightness-105 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                          <MessageCircle className="w-6 h-6 text-white" />
                        </div>
                        <span className="font-bold text-sm tracking-wide">
                          Envoyer via WhatsApp
                        </span>
                        <span className="text-[11px] text-white/90 font-medium mt-1">
                          Discussion directe au {cabinet.telephone}
                        </span>
                        <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-[10px] font-bold text-white">
                          <span>Ouvrir WhatsApp prérempli</span>
                          <ExternalLink className="w-3 h-3" />
                        </div>
                      </a>

                      {/* Option 2: Email */}
                      <a
                        href={generateEmailConfirmationLink()}
                        onClick={() => trackEvent('rdv_submit_email', { label: selectedPrestation })}
                        className="group flex flex-col items-center text-center p-4 rounded-2xl bg-gradient-to-br from-[#0D1B3E] to-[#1E3A8A] text-white shadow-md hover:shadow-lg hover:brightness-105 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                          <Mail className="w-6 h-6 text-[#8EE061]" />
                        </div>
                        <span className="font-bold text-sm tracking-wide">
                          Envoyer par e-mail
                        </span>
                        <span className="text-[11px] text-white/90 font-medium mt-1">
                          Destinataire : {cabinet.email}
                        </span>
                        <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-[10px] font-bold text-[#8EE061]">
                          <span>Ouvrir ma messagerie préremplie</span>
                          <ExternalLink className="w-3 h-3" />
                        </div>
                      </a>
                    </div>

                    <p className="text-[11px] text-center text-[#334155] mt-3">
                      ℹ️ L'objet et le corps du message sont déjà préremplis avec toutes vos indications. Vous n'avez plus qu'à cliquer sur « Envoyer ».
                    </p>
                  </div>

                  {/* Reset action */}
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setIsSubmitted(false);
                        setCurrentStep(1);
                        setFullName('');
                        setPhone('');
                        setEmail('');
                        setNotes('');
                      }}
                      className="text-xs font-semibold text-[#059669] hover:underline cursor-pointer"
                    >
                      Programmer un autre rendez-vous
                    </button>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </form>

        </div>

      </div>
    </section>
  );
};
