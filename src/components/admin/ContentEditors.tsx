import React, { useState, useRef } from 'react';
import {
  Plus,
  ChevronDown,
  ChevronUp,
  Upload,
  Download,
  RotateCcw,
  CloudUpload,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import {
  SiteContent,
  PrestationItem,
  PracticalGuideItem,
  GuideTheme,
  GuideType,
} from '../../types/siteContent';
import {
  SectionCard,
  TextInput,
  NumberInput,
  TextArea,
  SelectField,
  ImageUrlField,
  StringListEditor,
  ItemToolbar,
  BannerEditor,
  moveItem,
} from './AdminFormControls';

interface EditorProps {
  content: SiteContent;
  onChange: (updater: (prev: SiteContent) => SiteContent) => void;
}

const PRESTATION_ICONS = [
  { value: 'Building2', label: 'Bâtiment / Entreprise' },
  { value: 'MessageCircleHeart', label: 'Écoute / Cœur' },
  { value: 'Wind', label: 'Vent / Ventilation' },
  { value: 'ClipboardCheck', label: 'Bilan / Diagnostic' },
  { value: 'TrendingUp', label: 'Suivi / Progression' },
  { value: 'Accessibility', label: 'Polyhandicap' },
  { value: 'HeartPulse', label: 'Soins / Maladie' },
  { value: 'Users', label: 'Groupe / Psychothérapie' },
  { value: 'HeartHandshake', label: 'Couple / Famille' },
  { value: 'Sparkles', label: 'Étoile / Autre' },
];

const GUIDE_THEMES: { value: GuideTheme; label: string }[] = [
  { value: 'parents', label: 'Parents et enfants' },
  { value: 'couple', label: 'Couple et famille' },
  { value: 'stress', label: 'Stress et émotions' },
  { value: 'handicap', label: 'Polyhandicap et famille' },
  { value: 'maladies', label: 'Maladies chroniques' },
  { value: 'entreprise', label: 'Entreprise et conflits' },
];

const GUIDE_TYPES: { value: GuideType; label: string }[] = [
  { value: 'Fiche PDF', label: 'Fiche PDF' },
  { value: 'Check-list', label: 'Check-list' },
  { value: 'Guide pratique', label: 'Guide pratique' },
];

export const PrestationsEditor: React.FC<EditorProps> = ({ content, onChange }) => {
  const { prestations, prestationsMeta } = content;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const setMeta = (patch: Partial<SiteContent['prestationsMeta']>) =>
    onChange((prev) => ({ ...prev, prestationsMeta: { ...prev.prestationsMeta, ...patch } }));

  const updateItem = (idx: number, patch: Partial<PrestationItem>) =>
    onChange((prev) => ({
      ...prev,
      prestations: prev.prestations.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    }));

  const addItem = () => {
    const num = String(prestations.length + 1).padStart(2, '0');
    const newItem: PrestationItem = {
      id: `prestation-${Date.now()}`,
      number: num,
      title: 'Nouvelle prestation',
      shortDescription: 'Courte description affichée sur la carte.',
      fullDescription: 'Description clinique détaillée affichée dans la fenêtre de lecture.',
      publicCible: 'Adultes, adolescents...',
      deroulement: 'Déroulement type d’une séance.',
      duree: '45 à 60 minutes',
      lieux: ['Cabinet Riviera 3'],
      iconName: 'Sparkles',
      tag: 'Nouveau',
      badgeColor: 'bg-emerald-50 text-emerald-800',
      image: prestations[0]?.image || '',
    };
    onChange((prev) => ({ ...prev, prestations: [...prev.prestations, newItem] }));
    setOpenIndex(prestations.length);
  };

  return (
    <div className="space-y-6">
      <SectionCard title="Textes généraux (section Prestations sur l'accueil)">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Badge" value={prestationsMeta.homeBadge} onChange={(v) => setMeta({ homeBadge: v })} />
          <TextInput label="Titre" value={prestationsMeta.homeTitle} onChange={(v) => setMeta({ homeTitle: v })} />
        </div>
        <TextArea label="Sous-titre" value={prestationsMeta.homeSubtitle} onChange={(v) => setMeta({ homeSubtitle: v })} rows={2} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Bouton vers la page Prestations" value={prestationsMeta.homeCtaLabel} onChange={(v) => setMeta({ homeCtaLabel: v })} />
          <TextInput label="Note de confidentialité (modale)" value={prestationsMeta.bookingNote} onChange={(v) => setMeta({ bookingNote: v })} />
        </div>
      </SectionCard>

      <BannerEditor
        title="Bandeau de la page Prestations"
        banner={prestationsMeta.pageBanner}
        onChange={(next) => setMeta({ pageBanner: next })}
      />

      <SectionCard
        title={`Liste des prestations (${prestations.length})`}
        description="Modifiez chaque fiche, changez l’ordre ou ajoutez une nouvelle prestation."
        action={
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter une prestation</span>
          </button>
        }
      >
        <div className="space-y-3">
          {prestations.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.id} className="rounded-2xl border border-emerald-200 bg-[#FAFDF9] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-emerald-50/70 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="px-2 py-0.5 rounded-lg bg-[#059669] text-white text-[11px] font-black shrink-0">
                      {item.number}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0D1B3E] truncate">{item.title}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{item.tag} • {item.duree}</p>
                    </div>
                  </div>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-[#059669] shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />}
                </button>

                {isOpen && (
                  <div className="p-4 bg-white border-t border-emerald-100 space-y-4">
                    <ItemToolbar
                      index={idx}
                      total={prestations.length}
                      label={`Prestation ${item.number}`}
                      onMoveUp={() => onChange((prev) => ({ ...prev, prestations: moveItem(prev.prestations, idx, idx - 1) }))}
                      onMoveDown={() => onChange((prev) => ({ ...prev, prestations: moveItem(prev.prestations, idx, idx + 1) }))}
                      onDelete={() => {
                        if (!window.confirm(`Supprimer « ${item.title} » ?`)) return;
                        onChange((prev) => ({ ...prev, prestations: prev.prestations.filter((_, i) => i !== idx) }));
                        setOpenIndex(null);
                      }}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <TextInput label="Numéro" value={item.number} onChange={(v) => updateItem(idx, { number: v })} />
                      <TextInput label="Étiquette (tag)" value={item.tag} onChange={(v) => updateItem(idx, { tag: v })} />
                      <SelectField label="Icône" value={item.iconName} onChange={(v) => updateItem(idx, { iconName: v })} options={PRESTATION_ICONS} />
                    </div>
                    <TextInput label="Titre" value={item.title} onChange={(v) => updateItem(idx, { title: v })} />
                    <TextArea label="Description courte (carte)" value={item.shortDescription} onChange={(v) => updateItem(idx, { shortDescription: v })} rows={2} />
                    <TextArea label="Description complète (modale)" value={item.fullDescription} onChange={(v) => updateItem(idx, { fullDescription: v })} rows={3} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <TextInput label="Public concerné" value={item.publicCible} onChange={(v) => updateItem(idx, { publicCible: v })} />
                      <TextInput label="Durée indicative" value={item.duree} onChange={(v) => updateItem(idx, { duree: v })} />
                    </div>
                    <TextArea label="Déroulement de la séance" value={item.deroulement} onChange={(v) => updateItem(idx, { deroulement: v })} rows={2} />
                    <StringListEditor
                      label="Lieux disponibles"
                      items={item.lieux}
                      onChange={(next) => updateItem(idx, { lieux: next })}
                      addLabel="Ajouter un lieu"
                      placeholder="Ex: Cabinet Riviera 3"
                    />
                    <ImageUrlField label="Image d’illustration" value={item.image} onChange={(v) => updateItem(idx, { image: v })} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
};

export const AstucesEditor: React.FC<EditorProps> = ({ content, onChange }) => {
  const { guides, astucesMeta } = content;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const setMeta = (patch: Partial<SiteContent['astucesMeta']>) =>
    onChange((prev) => ({ ...prev, astucesMeta: { ...prev.astucesMeta, ...patch } }));

  const updateGuide = (idx: number, patch: Partial<PracticalGuideItem>) =>
    onChange((prev) => ({
      ...prev,
      guides: prev.guides.map((g, i) => (i === idx ? { ...g, ...patch } : g)),
    }));

  const addGuide = () => {
    const newGuide: PracticalGuideItem = {
      id: `guide-${Date.now()}`,
      title: 'Nouvelle fiche pratique',
      theme: 'stress',
      themeLabel: 'Stress et émotions',
      readTime: '3 min de lecture',
      type: 'Guide pratique',
      summary: 'Résumé court du guide pratique.',
      points: ['Premier conseil concret.', 'Deuxième conseil concret.'],
      image: guides[0]?.image || '',
      downloadUrl: '',
    };
    onChange((prev) => ({ ...prev, guides: [...prev.guides, newGuide] }));
    setOpenIndex(guides.length);
  };

  return (
    <div className="space-y-6">
      <SectionCard title="Textes généraux (section Astuces sur l'accueil & bas de page)">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Badge" value={astucesMeta.homeBadge} onChange={(v) => setMeta({ homeBadge: v })} />
          <TextInput label="Titre" value={astucesMeta.homeTitle} onChange={(v) => setMeta({ homeTitle: v })} />
        </div>
        <TextArea label="Sous-titre" value={astucesMeta.homeSubtitle} onChange={(v) => setMeta({ homeSubtitle: v })} rows={2} />
        <TextInput label="Bouton vers la page Astuces" value={astucesMeta.homeCtaLabel} onChange={(v) => setMeta({ homeCtaLabel: v })} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <TextInput label="Encart bas de page — titre" value={astucesMeta.bottomCtaTitle} onChange={(v) => setMeta({ bottomCtaTitle: v })} />
          <TextInput label="Encart bas de page — texte" value={astucesMeta.bottomCtaDescription} onChange={(v) => setMeta({ bottomCtaDescription: v })} />
        </div>
      </SectionCard>

      <BannerEditor
        title="Bandeau de la page Astuces & Guides"
        banner={astucesMeta.pageBanner}
        onChange={(next) => setMeta({ pageBanner: next })}
      />

      <SectionCard
        title={`Fiches & guides pratiques (${guides.length})`}
        action={
          <button
            type="button"
            onClick={addGuide}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un guide</span>
          </button>
        }
      >
        <div className="space-y-3">
          {guides.map((guide, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={guide.id} className="rounded-2xl border border-emerald-200 bg-[#FAFDF9] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-emerald-50/70 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0D1B3E] truncate">{guide.title}</p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {guide.themeLabel} • {guide.type} • {guide.readTime}
                    </p>
                  </div>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-[#059669] shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />}
                </button>

                {isOpen && (
                  <div className="p-4 bg-white border-t border-emerald-100 space-y-4">
                    <ItemToolbar
                      index={idx}
                      total={guides.length}
                      label={`Guide ${idx + 1}`}
                      onMoveUp={() => onChange((prev) => ({ ...prev, guides: moveItem(prev.guides, idx, idx - 1) }))}
                      onMoveDown={() => onChange((prev) => ({ ...prev, guides: moveItem(prev.guides, idx, idx + 1) }))}
                      onDelete={() => {
                        if (!window.confirm(`Supprimer « ${guide.title} » ?`)) return;
                        onChange((prev) => ({ ...prev, guides: prev.guides.filter((_, i) => i !== idx) }));
                        setOpenIndex(null);
                      }}
                    />
                    <TextInput label="Titre du guide" value={guide.title} onChange={(v) => updateGuide(idx, { title: v })} />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <SelectField
                        label="Thème"
                        value={guide.theme}
                        onChange={(v) => {
                          const found = GUIDE_THEMES.find((t) => t.value === v);
                          updateGuide(idx, {
                            theme: v as GuideTheme,
                            themeLabel: found?.label || guide.themeLabel,
                          });
                        }}
                        options={GUIDE_THEMES}
                      />
                      <SelectField
                        label="Type"
                        value={guide.type}
                        onChange={(v) => updateGuide(idx, { type: v as GuideType })}
                        options={GUIDE_TYPES}
                      />
                      <TextInput label="Temps de lecture" value={guide.readTime} onChange={(v) => updateGuide(idx, { readTime: v })} />
                    </div>
                    <TextInput label="Libellé de thème affiché" value={guide.themeLabel} onChange={(v) => updateGuide(idx, { themeLabel: v })} />
                    <TextArea label="Résumé" value={guide.summary} onChange={(v) => updateGuide(idx, { summary: v })} rows={2} />
                    <StringListEditor
                      label="Conseils et points clés"
                      items={guide.points}
                      onChange={(next) => updateGuide(idx, { points: next })}
                      addLabel="Ajouter un point clé"
                      placeholder="Conseil..."
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <ImageUrlField label="Image d’illustration" value={guide.image} onChange={(v) => updateGuide(idx, { image: v })} />
                      <TextInput
                        label="Lien de téléchargement PDF (optionnel)"
                        value={guide.downloadUrl || ''}
                        onChange={(v) => updateGuide(idx, { downloadUrl: v })}
                        type="url"
                        placeholder="https://..."
                        hint="Si renseigné, le bouton télécharge ce PDF."
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
};

export const RendezVousEditor: React.FC<EditorProps> = ({ content, onChange }) => {
  const { rendezVous } = content;
  const setRDV = (patch: Partial<SiteContent['rendezVous']>) =>
    onChange((prev) => ({ ...prev, rendezVous: { ...prev.rendezVous, ...patch } }));

  return (
    <div className="space-y-6">
      <SectionCard title="Formulaire de rendez-vous en 4 étapes">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Badge" value={rendezVous.wizardBadge} onChange={(v) => setRDV({ wizardBadge: v })} />
          <TextInput label="Titre" value={rendezVous.wizardTitle} onChange={(v) => setRDV({ wizardTitle: v })} />
        </div>
        <TextArea label="Sous-titre" value={rendezVous.wizardSubtitle} onChange={(v) => setRDV({ wizardSubtitle: v })} rows={2} />
        <StringListEditor
          label="Créneaux horaires proposés"
          items={rendezVous.slots}
          onChange={(next) => setRDV({ slots: next })}
          addLabel="Ajouter un créneau"
          placeholder="Ex: Matin (08h00 – 12h00)"
        />
      </SectionCard>

      <SectionCard title="Lieux proposés à l’étape 2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2 p-3 rounded-2xl border border-emerald-200 bg-[#FAFDF9]">
            <TextInput label="Cabinet — titre" value={rendezVous.locations.cabinetTitle} onChange={(v) => setRDV({ locations: { ...rendezVous.locations, cabinetTitle: v } })} />
            <TextInput label="Cabinet — sous-titre" value={rendezVous.locations.cabinetDesc} onChange={(v) => setRDV({ locations: { ...rendezVous.locations, cabinetDesc: v } })} />
          </div>
          <div className="space-y-2 p-3 rounded-2xl border border-emerald-200 bg-[#FAFDF9]">
            <TextInput label="Entreprise — titre" value={rendezVous.locations.entrepriseTitle} onChange={(v) => setRDV({ locations: { ...rendezVous.locations, entrepriseTitle: v } })} />
            <TextInput label="Entreprise — sous-titre" value={rendezVous.locations.entrepriseDesc} onChange={(v) => setRDV({ locations: { ...rendezVous.locations, entrepriseDesc: v } })} />
          </div>
          <div className="space-y-2 p-3 rounded-2xl border border-emerald-200 bg-[#FAFDF9]">
            <TextInput label="Privé — titre" value={rendezVous.locations.priveTitle} onChange={(v) => setRDV({ locations: { ...rendezVous.locations, priveTitle: v } })} />
            <TextInput label="Privé — sous-titre" value={rendezVous.locations.priveDesc} onChange={(v) => setRDV({ locations: { ...rendezVous.locations, priveDesc: v } })} />
          </div>
        </div>
      </SectionCard>

      <BannerEditor
        title="Bandeau de la page Rendez-vous"
        banner={rendezVous.pageBanner}
        onChange={(next) => setRDV({ pageBanner: next })}
      />

      <SectionCard title="Cartes de réassurance (sous le formulaire)">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {rendezVous.reassuranceCards.map((card, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl border border-emerald-200 bg-[#FAFDF9] space-y-2">
              <TextInput
                label={`Carte ${idx + 1} — titre`}
                value={card.title}
                onChange={(v) =>
                  setRDV({
                    reassuranceCards: rendezVous.reassuranceCards.map((c, i) => (i === idx ? { ...c, title: v } : c)),
                  })
                }
              />
              <TextArea
                label="Description"
                value={card.description}
                rows={3}
                onChange={(v) =>
                  setRDV({
                    reassuranceCards: rendezVous.reassuranceCards.map((c, i) => (i === idx ? { ...c, description: v } : c)),
                  })
                }
              />
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Conseils pour la première séance">
        <TextInput label="Titre du bloc" value={rendezVous.tipsTitle} onChange={(v) => setRDV({ tipsTitle: v })} />
        <StringListEditor
          label="Liste des conseils"
          items={rendezVous.tips}
          onChange={(next) => setRDV({ tips: next })}
          addLabel="Ajouter un conseil"
        />
      </SectionCard>
    </div>
  );
};

export const BreathingEditor: React.FC<EditorProps> = ({ content, onChange }) => {
  const { breathing } = content;
  const setB = (patch: Partial<SiteContent['breathing']>) =>
    onChange((prev) => ({ ...prev, breathing: { ...prev.breathing, ...patch } }));

  return (
    <SectionCard title="Widget de cohérence cardiaque">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TextInput label="Badge" value={breathing.badge} onChange={(v) => setB({ badge: v })} />
        <TextInput label="Titre" value={breathing.title} onChange={(v) => setB({ title: v })} />
      </div>
      <TextArea label="Sous-titre" value={breathing.subtitle} onChange={(v) => setB({ subtitle: v })} rows={2} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <NumberInput label="Secondes inspiration" value={breathing.inspireSeconds} onChange={(v) => setB({ inspireSeconds: v })} min={2} max={15} />
        <NumberInput label="Secondes expiration" value={breathing.expireSeconds} onChange={(v) => setB({ expireSeconds: v })} min={2} max={15} />
        <TextInput label="Mot phase inspiration" value={breathing.inspireLabel} onChange={(v) => setB({ inspireLabel: v })} />
        <TextInput label="Mot phase expiration" value={breathing.expireLabel} onChange={(v) => setB({ expireLabel: v })} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TextInput label="Repère court inspiration" value={breathing.inspireCue} onChange={(v) => setB({ inspireCue: v })} />
        <TextInput label="Repère court expiration" value={breathing.expireCue} onChange={(v) => setB({ expireCue: v })} />
        <TextInput label="Instruction inspiration" value={breathing.inspireInstruction} onChange={(v) => setB({ inspireInstruction: v })} />
        <TextInput label="Instruction expiration" value={breathing.expireInstruction} onChange={(v) => setB({ expireInstruction: v })} />
        <TextInput label="Texte au repos" value={breathing.idleInstruction} onChange={(v) => setB({ idleInstruction: v })} />
        <TextInput label="Mention bienfait" value={breathing.benefitLabel} onChange={(v) => setB({ benefitLabel: v })} />
      </div>
    </SectionCard>
  );
};

export const ContactEditor: React.FC<EditorProps> = ({ content, onChange }) => {
  const { contactPage } = content;
  const setCP = (patch: Partial<SiteContent['contactPage']>) =>
    onChange((prev) => ({ ...prev, contactPage: { ...prev.contactPage, ...patch } }));

  return (
    <div className="space-y-6">
      <BannerEditor
        title="Bandeau de la page Contact"
        banner={contactPage.pageBanner}
        onChange={(next) => setCP({ pageBanner: next })}
      />
      <SectionCard title="Formulaire et carte">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextInput label="Titre du formulaire" value={contactPage.formTitle} onChange={(v) => setCP({ formTitle: v })} />
          <TextInput label="Sous-titre du formulaire" value={contactPage.formSubtitle} onChange={(v) => setCP({ formSubtitle: v })} />
          <TextInput label="Carte — titre" value={contactPage.mapTitle} onChange={(v) => setCP({ mapTitle: v })} />
          <TextInput label="Carte — sous-titre" value={contactPage.mapSubtitle} onChange={(v) => setCP({ mapSubtitle: v })} />
          <TextInput label="Bouton Google Maps" value={contactPage.mapButtonLabel} onChange={(v) => setCP({ mapButtonLabel: v })} />
          <ImageUrlField label="Image de fond de la carte" value={contactPage.mapBgImage} onChange={(v) => setCP({ mapBgImage: v })} />
        </div>
      </SectionCard>
    </div>
  );
};

export const PublishEditor: React.FC<{
  content: SiteContent;
  hasDraft: boolean;
  isPublishing: boolean;
  githubConfigured: boolean | null;
  lastPublishInfo: { commitUrl?: string; updatedAt: string } | null;
  onPublish: () => void;
  onImport: (data: SiteContent) => void;
  onReset: () => void;
}> = ({
  content,
  hasDraft,
  isPublishing,
  githubConfigured,
  lastPublishInfo,
  onPublish,
  onImport,
  onReset,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string>('');

  const handleExport = () => {
    const blob = new Blob([`${JSON.stringify(content, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'siteContent.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SiteContent;
      if (!parsed || !parsed.cabinet || !parsed.prestations || !parsed.guides) {
        setImportError('Ce fichier ne correspond pas au format siteContent.json attendu.');
        return;
      }
      onImport(parsed);
    } catch {
      setImportError('Impossible de lire ce fichier JSON.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Publication en ligne (Vercel + GitHub)"
        description="En cliquant sur Publier, les modifications sont enregistrées dans src/data/siteContent.json sur GitHub et Vercel redéploie automatiquement le site (~30 à 60 secondes)."
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-[#FAFDF9] border border-emerald-200">
            <span className="text-[#64748B] block">État du brouillon</span>
            <strong className={`text-sm ${hasDraft ? 'text-amber-700' : 'text-[#059669]'}`}>
              {hasDraft ? 'Modifications non publiées' : 'Synchronisé'}
            </strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FAFDF9] border border-emerald-200">
            <span className="text-[#64748B] block">Contenus gérés</span>
            <strong className="text-sm text-[#0D1B3E]">
              {content.heroSlides.length} slides • {content.prestations.length} prestations • {content.guides.length} guides
            </strong>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FAFDF9] border border-emerald-200">
            <span className="text-[#64748B] block">Dernière mise à jour</span>
            <strong className="text-sm text-[#0D1B3E]">
              {new Date(content.updatedAt).toLocaleString('fr-FR')}
            </strong>
          </div>
        </div>

        {githubConfigured === false && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <strong>Variables Vercel manquantes :</strong> ajoutez <code>GITHUB_TOKEN</code> et <code>GITHUB_REPO</code> dans les réglages Vercel pour activer la publication en un clic. En attendant, vous pouvez utiliser l’export JSON ci-dessous.
            </div>
          </div>
        )}

        {lastPublishInfo && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 text-[#059669]" />
              <span>Publication envoyée avec succès ! Le site en ligne se met à jour d’ici 30 à 60 secondes.</span>
            </div>
            {lastPublishInfo.commitUrl && (
              <a
                href={lastPublishInfo.commitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#059669] font-bold hover:underline"
              >
                <span>Voir le commit</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onPublish}
            disabled={isPublishing || githubConfigured === false}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white font-bold text-sm shadow-sm cursor-pointer transition-all"
          >
            <CloudUpload className="w-4 h-4" />
            <span>{isPublishing ? 'Publication en cours...' : 'Publier les modifications en ligne'}</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={!hasDraft}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-40 text-rose-700 border border-rose-200 font-bold text-xs cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Annuler le brouillon</span>
          </button>
        </div>
      </SectionCard>

      <SectionCard
        title="Sauvegarde & restauration manuelle (JSON)"
        description="Utile pour garder une copie de sauvegarde sur votre ordinateur ou restaurer une version précédente."
      >
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D1B3E] hover:bg-[#13284C] text-white font-bold text-xs cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#8EE061]" />
            <span>Télécharger siteContent.json</span>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#0D1B3E] border border-emerald-200 font-bold text-xs cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#059669]" />
            <span>Importer un fichier JSON</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
        {importError && (
          <p className="text-xs font-semibold text-rose-600">{importError}</p>
        )}
      </SectionCard>
    </div>
  );
};
