import React, { useState, useRef } from 'react';
import { Plus, ChevronDown, ChevronUp, Video, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { uploadToCloudinary } from '../../lib/cloudinaryUpload';
import {
  SiteContent,
  HeroSlideContent,
  CabinetPillar,
} from '../../types/siteContent';
import {
  SectionCard,
  TextInput,
  TextArea,
  SelectField,
  ImageUrlField,
  ItemToolbar,
  BannerEditor,
  moveItem,
} from './AdminFormControls';

interface EditorProps {
  content: SiteContent;
  onChange: (updater: (prev: SiteContent) => SiteContent) => void;
}

export const GeneralEditor: React.FC<EditorProps> = ({ content, onChange }) => {
  const { cabinet } = content;
  const setCabinet = (patch: Partial<SiteContent['cabinet']>) =>
    onChange((prev) => ({ ...prev, cabinet: { ...prev.cabinet, ...patch } }));
  const setPraticien = (patch: Partial<SiteContent['cabinet']['praticien']>) =>
    onChange((prev) => ({
      ...prev,
      cabinet: {
        ...prev.cabinet,
        praticien: { ...prev.cabinet.praticien, ...patch },
      },
    }));

  return (
    <div className="space-y-6">
      <SectionCard
        title="Identité du cabinet"
        description="Ces informations apparaissent dans la barre du haut, le menu, le pied de page et les formulaires."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Nom complet" value={cabinet.name} onChange={(v) => setCabinet({ name: v })} />
          <TextInput label="Devise" value={cabinet.devise} onChange={(v) => setCabinet({ devise: v })} />
          <TextInput
            label="Logo — première partie"
            value={cabinet.brandPrefix}
            onChange={(v) => setCabinet({ brandPrefix: v })}
            hint="Ex: Le Psy"
          />
          <TextInput
            label="Logo — mot en vert"
            value={cabinet.brandAccent}
            onChange={(v) => setCabinet({ brandAccent: v })}
            hint="Ex: Herb"
          />
          <TextInput label="Badge à côté du logo" value={cabinet.brandBadge} onChange={(v) => setCabinet({ brandBadge: v })} />
          <ImageUrlField label="URL du logo" value={cabinet.logoUrl} onChange={(v) => setCabinet({ logoUrl: v })} rounded />
        </div>
        <TextArea label="Sous-titre institutionnel" value={cabinet.sousTitre} onChange={(v) => setCabinet({ sousTitre: v })} rows={2} />
      </SectionCard>

      <SectionCard title="Le praticien" description="Affiché sur l'accueil, la page Cabinet et les confirmations.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Nom du praticien" value={cabinet.praticien.nom} onChange={(v) => setPraticien({ nom: v })} />
          <TextInput label="Titres / Spécialités" value={cabinet.praticien.titres} onChange={(v) => setPraticien({ titres: v })} />
        </div>
        <ImageUrlField
          label="Photo / avatar du praticien"
          value={cabinet.praticien.avatarUrl}
          onChange={(v) => setPraticien({ avatarUrl: v })}
          rounded
        />
        <TextArea label="Citation affichée dans la carte" value={cabinet.praticien.citation} onChange={(v) => setPraticien({ citation: v })} rows={2} />
        <TextArea label="Biographie courte" value={cabinet.praticien.description} onChange={(v) => setPraticien({ description: v })} rows={3} />
      </SectionCard>

      <SectionCard
        title="Coordonnées, WhatsApp & horaires"
        description="Toutes les liaisons WhatsApp, téléphone et e-mail du site utilisent automatiquement ces valeurs."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Téléphone affiché" value={cabinet.telephone} onChange={(v) => setCabinet({ telephone: v })} placeholder="+225 07 77 28 51 02" />
          <TextInput
            label="Téléphone lien tel:"
            value={cabinet.telephoneRaw}
            onChange={(v) => setCabinet({ telephoneRaw: v })}
            hint="Sans espaces, ex: +2250777285102"
          />
          <TextInput
            label="Numéro WhatsApp (chiffres uniquement)"
            value={cabinet.whatsappNumber}
            onChange={(v) => setCabinet({ whatsappNumber: v.replace(/\D/g, '') })}
            hint="Sans + ni espaces, ex: 2250777285102"
          />
          <TextInput label="Adresse e-mail" value={cabinet.email} onChange={(v) => setCabinet({ email: v })} type="email" />
          <TextInput label="Horaires complets" value={cabinet.horaires} onChange={(v) => setCabinet({ horaires: v })} />
          <TextInput label="Horaires courts (barre du haut)" value={cabinet.horairesCourt} onChange={(v) => setCabinet({ horairesCourt: v })} />
          <TextInput label="Statut d'ouverture" value={cabinet.statutOuvert} onChange={(v) => setCabinet({ statutOuvert: v })} />
          <TextInput label="Lien Google Maps" value={cabinet.googleMapsUrl} onChange={(v) => setCabinet({ googleMapsUrl: v })} type="url" />
        </div>
        <TextInput label="Adresse complète" value={cabinet.adresse} onChange={(v) => setCabinet({ adresse: v })} />
        <TextArea
          label="Message WhatsApp prérempli par défaut"
          value={cabinet.whatsappDefaultMessage}
          onChange={(v) => setCabinet({ whatsappDefaultMessage: v })}
          rows={2}
        />
        <TextArea
          label="Indications d'accès (page Contact)"
          value={cabinet.accessDescription}
          onChange={(v) => setCabinet({ accessDescription: v })}
          rows={2}
        />
        <TextInput
          label="Repère géographique (page Contact)"
          value={cabinet.accessLandmark}
          onChange={(v) => setCabinet({ accessLandmark: v })}
        />
      </SectionCard>
    </div>
  );
};

export const NavigationEditor: React.FC<EditorProps> = ({ content, onChange }) => {
  const { navigation } = content;
  const setNav = (patch: Partial<SiteContent['navigation']>) =>
    onChange((prev) => ({ ...prev, navigation: { ...prev.navigation, ...patch } }));
  const setLabel = (key: keyof SiteContent['navigation']['labels'], value: string) =>
    onChange((prev) => ({
      ...prev,
      navigation: { ...prev.navigation, labels: { ...prev.navigation.labels, [key]: value } },
    }));
  const setMobileLabel = (key: keyof SiteContent['navigation']['mobileLabels'], value: string) =>
    onChange((prev) => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        mobileLabels: { ...prev.navigation.mobileLabels, [key]: value },
      },
    }));

  return (
    <div className="space-y-6">
      <SectionCard title="Menu de navigation (ordinateur)" description="Libellés affichés dans la barre supérieure.">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <TextInput label="Accueil" value={navigation.labels.home} onChange={(v) => setLabel('home', v)} />
          <TextInput label="Le cabinet" value={navigation.labels.cabinet} onChange={(v) => setLabel('cabinet', v)} />
          <TextInput label="Prestations" value={navigation.labels.prestations} onChange={(v) => setLabel('prestations', v)} />
          <TextInput label="Astuces et guides" value={navigation.labels.astuces} onChange={(v) => setLabel('astuces', v)} />
          <TextInput label="Contact" value={navigation.labels.contact} onChange={(v) => setLabel('contact', v)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <TextInput label="Bouton WhatsApp" value={navigation.ctaWhatsapp} onChange={(v) => setNav({ ctaWhatsapp: v })} />
          <TextInput label="Bouton Rendez-vous" value={navigation.ctaRdv} onChange={(v) => setNav({ ctaRdv: v })} />
        </div>
      </SectionCard>

      <SectionCard title="Barre de navigation mobile (en bas)" description="Libellés courts adaptés aux petits écrans.">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <TextInput label="Accueil" value={navigation.mobileLabels.home} onChange={(v) => setMobileLabel('home', v)} />
          <TextInput label="Cabinet" value={navigation.mobileLabels.cabinet} onChange={(v) => setMobileLabel('cabinet', v)} />
          <TextInput label="Prestations" value={navigation.mobileLabels.prestations} onChange={(v) => setMobileLabel('prestations', v)} />
          <TextInput label="Astuces" value={navigation.mobileLabels.astuces} onChange={(v) => setMobileLabel('astuces', v)} />
          <TextInput label="Contact" value={navigation.mobileLabels.contact} onChange={(v) => setMobileLabel('contact', v)} />
        </div>
      </SectionCard>

      <SectionCard title="Pied de page (Footer)">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Badge bandeau d'appel" value={navigation.footerCtaBadge} onChange={(v) => setNav({ footerCtaBadge: v })} />
          <TextInput label="Titre bandeau d'appel" value={navigation.footerCtaTitle} onChange={(v) => setNav({ footerCtaTitle: v })} />
        </div>
        <TextArea label="Description bandeau d'appel" value={navigation.footerCtaDescription} onChange={(v) => setNav({ footerCtaDescription: v })} rows={2} />
        <TextArea label="Description sous le logo" value={navigation.footerDescription} onChange={(v) => setNav({ footerDescription: v })} rows={2} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TextInput label="Titre colonne Pages" value={navigation.footerPagesTitle} onChange={(v) => setNav({ footerPagesTitle: v })} />
          <TextInput label="Titre colonne Accès" value={navigation.footerAccessTitle} onChange={(v) => setNav({ footerAccessTitle: v })} />
          <TextInput label="Titre colonne Éthique" value={navigation.footerEthicsTitle} onChange={(v) => setNav({ footerEthicsTitle: v })} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Sous-titre éthique" value={navigation.footerEthicsSubtitle} onChange={(v) => setNav({ footerEthicsSubtitle: v })} />
          <TextInput label="Mention courte (lieu)" value={navigation.footerTagline} onChange={(v) => setNav({ footerTagline: v })} />
        </div>
        <TextArea label="Texte éthique" value={navigation.footerEthicsText} onChange={(v) => setNav({ footerEthicsText: v })} rows={2} />
        <TextInput label="Mention copyright" value={navigation.footerCopyright} onChange={(v) => setNav({ footerCopyright: v })} />
      </SectionCard>
    </div>
  );
};

export const HeroEditor: React.FC<EditorProps> = ({ content, onChange }) => {
  const { heroSlides } = content;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const updateSlide = (idx: number, patch: Partial<HeroSlideContent>) => {
    onChange((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const addSlide = () => {
    const nextId = heroSlides.reduce((max, s) => Math.max(max, s.id), 0) + 1;
    const newSlide: HeroSlideContent = {
      id: nextId,
      tag: 'Nouveau bandeau',
      title: 'Titre de la',
      highlight: 'diapositive',
      subtitle: 'Décrivez brièvement le message principal de cette bannière.',
      bgImage: heroSlides[0]?.bgImage || '',
      badgeText: content.cabinet.name,
      badgeSub: content.cabinet.adresse,
      ctaPrimaryLabel: 'Prendre un rendez-vous',
      ctaSecondaryLabel: 'WhatsApp direct',
      ctaLinkLabel: 'Voir les prestations',
      ctaLinkPage: 'prestations',
    };
    onChange((prev) => ({ ...prev, heroSlides: [...prev.heroSlides, newSlide] }));
    setOpenIndex(heroSlides.length);
  };

  const removeSlide = (idx: number) => {
    if (!window.confirm('Supprimer cette diapositive du carrousel ?')) return;
    onChange((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, i) => i !== idx),
    }));
    setOpenIndex(null);
  };

  return (
    <SectionCard
      title={`Carrousel d'accueil (${heroSlides.length} slides)`}
      description="Ajoutez, modifiez ou réordonnez les diapositives du bandeau principal de la page d'accueil."
      action={
        <button
          type="button"
          onClick={addSlide}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un slide</span>
        </button>
      }
    >
      <div className="space-y-3">
        {heroSlides.map((slide, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={slide.id} className="rounded-2xl border border-emerald-200 bg-[#FAFDF9] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-emerald-50/70 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="px-2 py-0.5 rounded-lg bg-[#059669] text-white text-[11px] font-black shrink-0">
                    0{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0D1B3E] truncate">
                      {slide.title} {slide.highlight}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">{slide.tag}</p>
                  </div>
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-[#059669] shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />}
              </button>

              {isOpen && (
                <div className="p-4 bg-white border-t border-emerald-100 space-y-4">
                  <ItemToolbar
                    index={idx}
                    total={heroSlides.length}
                    label={`Slide 0${idx + 1}`}
                    onMoveUp={() =>
                      onChange((prev) => ({ ...prev, heroSlides: moveItem(prev.heroSlides, idx, idx - 1) }))
                    }
                    onMoveDown={() =>
                      onChange((prev) => ({ ...prev, heroSlides: moveItem(prev.heroSlides, idx, idx + 1) }))
                    }
                    onDelete={() => removeSlide(idx)}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextInput label="Badge supérieur" value={slide.tag} onChange={(v) => updateSlide(idx, { tag: v })} />
                    <TextInput label="Titre" value={slide.title} onChange={(v) => updateSlide(idx, { title: v })} />
                    <TextInput label="Mot mis en valeur (vert)" value={slide.highlight} onChange={(v) => updateSlide(idx, { highlight: v })} />
                    <ImageUrlField label="Image de fond" value={slide.bgImage} onChange={(v) => updateSlide(idx, { bgImage: v })} />
                  </div>
                  <TextArea label="Sous-titre" value={slide.subtitle} onChange={(v) => updateSlide(idx, { subtitle: v })} rows={2} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextInput label="Badge droite — titre" value={slide.badgeText} onChange={(v) => updateSlide(idx, { badgeText: v })} />
                    <TextInput label="Badge droite — sous-titre" value={slide.badgeSub} onChange={(v) => updateSlide(idx, { badgeSub: v })} />
                    <TextInput label="Bouton principal" value={slide.ctaPrimaryLabel} onChange={(v) => updateSlide(idx, { ctaPrimaryLabel: v })} />
                    <TextInput label="Bouton WhatsApp" value={slide.ctaSecondaryLabel} onChange={(v) => updateSlide(idx, { ctaSecondaryLabel: v })} />
                    <TextInput label="Lien secondaire — libellé" value={slide.ctaLinkLabel} onChange={(v) => updateSlide(idx, { ctaLinkLabel: v })} />
                    <SelectField
                      label="Lien secondaire — page cible"
                      value={slide.ctaLinkPage}
                      onChange={(v) => updateSlide(idx, { ctaLinkPage: v })}
                      options={[
                        { value: 'prestations', label: 'Page Prestations' },
                        { value: 'cabinet', label: 'Page Cabinet' },
                        { value: 'astuces', label: 'Page Astuces & Guides' },
                        { value: 'rendez-vous', label: 'Page Rendez-vous' },
                        { value: 'contact', label: 'Page Contact' },
                      ]}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
};

export const VideoEditor: React.FC<EditorProps> = ({ content, onChange }) => {
  const { videoShowcase } = content;
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [uploadOk, setUploadOk] = useState(false);

  const setVideo = (patch: Partial<SiteContent['videoShowcase']>) =>
    onChange((prev) => ({ ...prev, videoShowcase: { ...prev.videoShowcase, ...patch } }));

  const handleVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    setUploadOk(false);
    setUploading(true);
    setProgress(0);
    try {
      const res = await uploadToCloudinary(file, {
        resourceType: 'video',
        folder: 'videos',
        onProgress: setProgress,
      });
      setVideo({ videoUrl: res.secureUrl });
      setUploadOk(true);
      setTimeout(() => setUploadOk(false), 4500);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Erreur lors du téléversement vidéo.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <SectionCard
      title="Section vidéo de présentation (page d'accueil)"
      description="Affichée entre le carrousel d'accueil et la section Cabinet dans un mockup mobile vertical. Téléversez directement sur Cloudinary ou collez un lien MP4."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-end gap-2">
              <div className="flex-1 min-w-0">
                <TextInput
                  label="URL de la vidéo (MP4 / Cloudinary)"
                  value={videoShowcase.videoUrl}
                  onChange={(v) => setVideo({ videoUrl: v })}
                  type="url"
                  hint="Format portrait 9:16 recommandé (MP4, MOV ou WebM, max 100 Mo)."
                />
              </div>
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-60 text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>{uploading ? `Envoi ${progress}%` : 'Téléverser une vidéo'}</span>
              </button>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoFile}
                className="hidden"
              />
            </div>

            {uploading && (
              <div className="space-y-1">
                <div className="w-full h-2 rounded-full bg-emerald-100 overflow-hidden">
                  <div
                    className="h-full bg-[#059669] transition-all duration-150"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-[11px] font-semibold text-[#059669]">
                  Téléversement direct vers Cloudinary… {progress}%
                </p>
              </div>
            )}

            {uploadError && (
              <p className="text-xs font-semibold text-rose-600 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </p>
            )}

            {uploadOk && (
              <p className="text-xs font-bold text-[#059669] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Vidéo enregistrée sur Cloudinary ! Cliquez sur « Publier » pour la mettre en ligne.</span>
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextInput label="Badge" value={videoShowcase.badge} onChange={(v) => setVideo({ badge: v })} />
            <TextInput label="Titre" value={videoShowcase.title} onChange={(v) => setVideo({ title: v })} />
            <TextInput label="Fin du titre (en vert)" value={videoShowcase.titleHighlight} onChange={(v) => setVideo({ titleHighlight: v })} />
          </div>
          <TextArea label="Texte de description" value={videoShowcase.description} onChange={(v) => setVideo({ description: v })} rows={3} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextInput label="Bouton principal (prestations)" value={videoShowcase.primaryCtaLabel} onChange={(v) => setVideo({ primaryCtaLabel: v })} />
            <TextInput label="Bouton secondaire (rendez-vous)" value={videoShowcase.secondaryCtaLabel} onChange={(v) => setVideo({ secondaryCtaLabel: v })} />
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col items-center">
          <div className="w-44 rounded-[1.8rem] p-2 bg-[#0D1B3E] shadow-soft-md">
            <div className="aspect-[9/16] rounded-[1.35rem] overflow-hidden bg-slate-900 flex items-center justify-center">
              {videoShowcase.videoUrl ? (
                <video
                  src={videoShowcase.videoUrl}
                  muted
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <Video className="w-8 h-8 text-emerald-400" />
              )}
            </div>
          </div>
          <span className="text-[11px] text-[#64748B] mt-2">Aperçu format mobile</span>
        </div>
      </div>
    </SectionCard>
  );
};

export const CabinetEditor: React.FC<EditorProps> = ({ content, onChange }) => {
  const { cabinetSection } = content;
  const setCS = (patch: Partial<SiteContent['cabinetSection']>) =>
    onChange((prev) => ({ ...prev, cabinetSection: { ...prev.cabinetSection, ...patch } }));

  const updatePillar = (idx: number, patch: Partial<CabinetPillar>) => {
    setCS({
      pillars: cabinetSection.pillars.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    });
  };

  return (
    <div className="space-y-6">
      <SectionCard title="Section Cabinet sur l'accueil">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Badge" value={cabinetSection.homeBadge} onChange={(v) => setCS({ homeBadge: v })} />
          <TextInput label="Titre" value={cabinetSection.homeTitle} onChange={(v) => setCS({ homeTitle: v })} />
        </div>
        <TextArea label="Sous-titre" value={cabinetSection.homeSubtitle} onChange={(v) => setCS({ homeSubtitle: v })} rows={2} />
        <TextInput label="Libellé du bouton vers la page Cabinet" value={cabinetSection.homeCtaLabel} onChange={(v) => setCS({ homeCtaLabel: v })} />
      </SectionCard>

      <SectionCard title="Les 4 piliers du cabinet">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cabinetSection.pillars.map((pillar, idx) => (
            <div key={idx} className="p-4 rounded-2xl border border-emerald-200 bg-[#FAFDF9] space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <TextInput label={`Pilier ${idx + 1} — titre`} value={pillar.title} onChange={(v) => updatePillar(idx, { title: v })} />
                <SelectField
                  label="Icône"
                  value={pillar.iconName}
                  onChange={(v) => updatePillar(idx, { iconName: v as CabinetPillar['iconName'] })}
                  options={[
                    { value: 'UserCheck', label: 'Praticien' },
                    { value: 'Users', label: 'Public / Famille' },
                    { value: 'MapPin', label: 'Lieu' },
                    { value: 'ShieldCheck', label: 'Sécurité / Éthique' },
                  ]}
                />
              </div>
              <TextArea label="Description" value={pillar.description} onChange={(v) => updatePillar(idx, { description: v })} rows={2} />
              <TextInput label="Mention en bas de carte" value={pillar.footerLabel} onChange={(v) => updatePillar(idx, { footerLabel: v })} />
            </div>
          ))}
        </div>
      </SectionCard>

      <BannerEditor
        title="Bandeau de la page Cabinet"
        banner={cabinetSection.pageBanner}
        onChange={(next) => setCS({ pageBanner: next })}
      />

      <SectionCard title="Onglet : Démarche thérapeutique">
        <TextInput label="Titre" value={cabinetSection.approche.title} onChange={(v) => setCS({ approche: { ...cabinetSection.approche, title: v } })} />
        <TextArea label="Sous-titre" value={cabinetSection.approche.subtitle} onChange={(v) => setCS({ approche: { ...cabinetSection.approche, subtitle: v } })} rows={2} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {cabinetSection.approche.steps.map((step, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl border border-emerald-200 bg-[#FAFDF9] space-y-2.5">
              <TextInput
                label={`Étape ${idx + 1} — numéro`}
                value={step.number}
                onChange={(v) =>
                  setCS({
                    approche: {
                      ...cabinetSection.approche,
                      steps: cabinetSection.approche.steps.map((s, i) => (i === idx ? { ...s, number: v } : s)),
                    },
                  })
                }
              />
              <TextInput
                label="Titre"
                value={step.title}
                onChange={(v) =>
                  setCS({
                    approche: {
                      ...cabinetSection.approche,
                      steps: cabinetSection.approche.steps.map((s, i) => (i === idx ? { ...s, title: v } : s)),
                    },
                  })
                }
              />
              <TextArea
                label="Description"
                value={step.description}
                rows={3}
                onChange={(v) =>
                  setCS({
                    approche: {
                      ...cabinetSection.approche,
                      steps: cabinetSection.approche.steps.map((s, i) => (i === idx ? { ...s, description: v } : s)),
                    },
                  })
                }
              />
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Onglet : Le cadre à Riviera 3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Titre" value={cabinetSection.visite.title} onChange={(v) => setCS({ visite: { ...cabinetSection.visite, title: v } })} />
          <ImageUrlField label="Photo du cabinet" value={cabinetSection.visite.image} onChange={(v) => setCS({ visite: { ...cabinetSection.visite, image: v } })} />
        </div>
        <TextArea label="Sous-titre" value={cabinetSection.visite.subtitle} onChange={(v) => setCS({ visite: { ...cabinetSection.visite, subtitle: v } })} rows={2} />
        <div className="space-y-3 pt-2">
          {cabinetSection.visite.points.map((pt, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 rounded-2xl border border-emerald-200 bg-[#FAFDF9]">
              <TextInput
                label={`Point fort ${idx + 1} — titre`}
                value={pt.title}
                onChange={(v) =>
                  setCS({
                    visite: {
                      ...cabinetSection.visite,
                      points: cabinetSection.visite.points.map((p, i) => (i === idx ? { ...p, title: v } : p)),
                    },
                  })
                }
              />
              <TextInput
                label="Description"
                value={pt.description}
                onChange={(v) =>
                  setCS({
                    visite: {
                      ...cabinetSection.visite,
                      points: cabinetSection.visite.points.map((p, i) => (i === idx ? { ...p, description: v } : p)),
                    },
                  })
                }
              />
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Onglet : Déontologie & éthique">
        <TextInput label="Titre" value={cabinetSection.ethique.title} onChange={(v) => setCS({ ethique: { ...cabinetSection.ethique, title: v } })} />
        <TextArea label="Sous-titre" value={cabinetSection.ethique.subtitle} onChange={(v) => setCS({ ethique: { ...cabinetSection.ethique, subtitle: v } })} rows={2} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {cabinetSection.ethique.cards.map((card, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl border border-emerald-200 bg-[#FAFDF9] space-y-2.5">
              <TextInput
                label={`Carte ${idx + 1} — titre`}
                value={card.title}
                onChange={(v) =>
                  setCS({
                    ethique: {
                      ...cabinetSection.ethique,
                      cards: cabinetSection.ethique.cards.map((c, i) => (i === idx ? { ...c, title: v } : c)),
                    },
                  })
                }
              />
              <TextArea
                label="Description"
                value={card.description}
                rows={2}
                onChange={(v) =>
                  setCS({
                    ethique: {
                      ...cabinetSection.ethique,
                      cards: cabinetSection.ethique.cards.map((c, i) => (i === idx ? { ...c, description: v } : c)),
                    },
                  })
                }
              />
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title={`Questions fréquentes / FAQ (${cabinetSection.faqs.length})`}
        action={
          <button
            type="button"
            onClick={() =>
              setCS({
                faqs: [
                  ...cabinetSection.faqs,
                  { id: `faq-${Date.now()}`, q: 'Nouvelle question ?', a: 'Rédigez la réponse ici.' },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter une question</span>
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
          <TextInput label="Titre FAQ" value={cabinetSection.faqTitle} onChange={(v) => setCS({ faqTitle: v })} />
          <TextInput label="Sous-titre FAQ" value={cabinetSection.faqSubtitle} onChange={(v) => setCS({ faqSubtitle: v })} />
        </div>
        <div className="space-y-3">
          {cabinetSection.faqs.map((faq, idx) => (
            <div key={faq.id || idx} className="p-4 rounded-2xl border border-emerald-200 bg-[#FAFDF9] space-y-2.5">
              <ItemToolbar
                index={idx}
                total={cabinetSection.faqs.length}
                label={`Question ${idx + 1}`}
                onMoveUp={() => setCS({ faqs: moveItem(cabinetSection.faqs, idx, idx - 1) })}
                onMoveDown={() => setCS({ faqs: moveItem(cabinetSection.faqs, idx, idx + 1) })}
                onDelete={() => {
                  if (!window.confirm('Supprimer cette question de la FAQ ?')) return;
                  setCS({ faqs: cabinetSection.faqs.filter((_, i) => i !== idx) });
                }}
              />
              <TextInput
                label="Question"
                value={faq.q}
                onChange={(v) =>
                  setCS({ faqs: cabinetSection.faqs.map((f, i) => (i === idx ? { ...f, q: v } : f)) })
                }
              />
              <TextArea
                label="Réponse"
                value={faq.a}
                rows={2}
                onChange={(v) =>
                  setCS({ faqs: cabinetSection.faqs.map((f, i) => (i === idx ? { ...f, a: v } : f)) })
                }
              />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};
