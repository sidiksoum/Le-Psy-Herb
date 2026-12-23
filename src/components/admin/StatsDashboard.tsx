import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Eye,
  MessageCircle,
  Calendar,
  Send,
  Phone,
  Mail,
  BookOpen,
  Play,
  Heart,
  RefreshCw,
  TrendingUp,
  Smartphone,
  Monitor,
  AlertCircle,
  BarChart3,
  Download,
  Share2,
} from 'lucide-react';
import { SectionCard } from './AdminFormControls';

type RangeKey = '7' | '30' | '90' | 'all';

interface DailyRow {
  date: string;
  visits: number;
  pageViews: number;
  whatsappClicks: number;
  rdvClicks: number;
  rdvSubmitted: number;
  phoneClicks: number;
  emailClicks: number;
  contactSubmitted: number;
  guideOpens: number;
  guideDownloads: number;
  videoPlays: number;
  breathingStarts: number;
}

interface StatsResponse {
  configured: boolean;
  range?: RangeKey;
  generatedAt?: string;
  totals?: Record<string, number>;
  totalsAll?: Record<string, number>;
  pages?: Record<string, number>;
  devices?: Record<string, number>;
  whatsappSources?: Record<string, number>;
  topPrestations?: { label: string; count: number }[];
  topGuides?: { label: string; count: number }[];
  daily?: DailyRow[];
  error?: string;
}

const PAGE_LABELS: Record<string, string> = {
  home: 'Accueil',
  cabinet: 'Le Cabinet',
  prestations: 'Prestations',
  'rendez-vous': 'Rendez-vous',
  astuces: 'Astuces & Guides',
  contact: 'Contact',
};

const RANGE_OPTIONS: { key: RangeKey; label: string }[] = [
  { key: '7', label: '7 jours' },
  { key: '30', label: '30 jours' },
  { key: '90', label: '90 jours' },
  { key: 'all', label: 'Tout' },
];

export const StatsDashboard: React.FC<{
  analyticsConfigured: boolean | null;
  apiAvailable: boolean;
}> = ({ analyticsConfigured, apiAvailable }) => {
  const [range, setRange] = useState<RangeKey>('30');
  const [data, setData] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [chartMetric, setChartMetric] = useState<'visits' | 'pageViews' | 'whatsappClicks' | 'rdvClicks'>('visits');

  const fetchStats = useCallback(async (selectedRange: RangeKey) => {
    if (!apiAvailable) {
      setError("L'API /api/stats n'est pas disponible en mode local. Utilisez vercel dev ou le déploiement Vercel.");
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/stats?range=${selectedRange}`, {
        method: 'GET',
        credentials: 'same-origin',
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setError("L'API /api/stats n'est pas disponible sur cet environnement.");
        setData(null);
        return;
      }
      const json = (await res.json()) as StatsResponse;
      if (!res.ok) {
        setError(json.error || 'Impossible de charger les statistiques.');
        setData(json);
        return;
      }
      setData(json);
    } catch {
      setError('Erreur réseau lors du chargement des statistiques.');
    } finally {
      setLoading(false);
    }
  }, [apiAvailable]);

  useEffect(() => {
    if (apiAvailable && analyticsConfigured !== false) {
      fetchStats(range);
    }
  }, [range, apiAvailable, analyticsConfigured, fetchStats]);

  if (!apiAvailable || analyticsConfigured === false || (data && data.configured === false)) {
    return (
      <div className="space-y-6">
        <SectionCard
          title="Suivi statistique temps réel non encore connecté"
          description="Les événements sont déjà branchés sur tout le site (visites, pages vues, clics WhatsApp, Prendre RDV, appels, e-mails, guides, vidéo, cohérence cardiaque). Il suffit de connecter une base Upstash Redis gratuite sur Vercel."
        >
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <div className="space-y-1.5">
                <p className="font-bold">Activation rapide sur Vercel (1 minute, gratuit) :</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Ouvrez votre projet sur <strong>Vercel → Storage → Create Database</strong>.</li>
                  <li>Choisissez <strong>Upstash Redis</strong> (plan gratuit) et connectez-la au projet.</li>
                  <li>Vercel ajoute automatiquement <code>UPSTASH_REDIS_REST_URL</code> et <code>UPSTASH_REDIS_REST_TOKEN</code>.</li>
                  <li>Lancez un <strong>Redeploy</strong> pour activer la collecte réelle.</li>
                </ol>
                {error && <p className="pt-1 text-rose-700 font-semibold">{error}</p>}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
            {[
              { label: 'Visites & sessions', icon: <Users className="w-4 h-4 text-[#059669]" /> },
              { label: 'Clics WhatsApp', icon: <MessageCircle className="w-4 h-4 text-[#059669]" /> },
              { label: 'Clics & envois RDV', icon: <Calendar className="w-4 h-4 text-[#059669]" /> },
              { label: 'Appels & e-mails', icon: <Phone className="w-4 h-4 text-[#059669]" /> },
              { label: 'Pages consultées', icon: <Eye className="w-4 h-4 text-[#059669]" /> },
              { label: 'Mobile vs Ordinateur', icon: <Smartphone className="w-4 h-4 text-[#059669]" /> },
              { label: 'Top prestations & guides', icon: <BookOpen className="w-4 h-4 text-[#059669]" /> },
              { label: 'Vidéo & respiration', icon: <Play className="w-4 h-4 text-[#059669]" /> },
            ].map((item) => (
              <div
                key={item.label}
                className="p-3 rounded-xl bg-[#FAFDF9] border border-emerald-200 flex items-center gap-2 font-semibold text-[#0D1B3E]"
              >
                {item.icon}
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#64748B]">
            Respect de la confidentialité : aucune donnée personnelle ni médicale n’est enregistrée — uniquement des compteurs anonymes agrégés par jour.
          </p>
        </SectionCard>
      </div>
    );
  }

  const totals = data?.totals ?? {};
  const visits = totals.visit_session || 0;
  const pageViews = totals.page_view || 0;
  const whatsappClicks = totals.whatsapp_click || 0;
  const rdvClicks = totals.rdv_click || 0;
  const rdvSubmitted = (totals.rdv_submit_whatsapp || 0) + (totals.rdv_submit_email || 0);
  const contactSubmitted = (totals.contact_submit_whatsapp || 0) + (totals.contact_submit_email || 0);
  const phoneClicks = totals.phone_click || 0;
  const emailClicks = totals.email_click || 0;
  const guideOpens = totals.guide_open || 0;
  const guideDownloads = totals.guide_download || 0;
  const guideShares = totals.guide_share || 0;
  const videoPlays = totals.video_play || 0;
  const videoUnmutes = totals.video_unmute || 0;
  const breathingStarts = totals.breathing_start || 0;

  const totalActions = whatsappClicks + rdvSubmitted + phoneClicks + emailClicks + contactSubmitted;
  const conversionRate = visits > 0 ? Math.min(100, Math.round((totalActions / visits) * 1000) / 10) : 0;

  const daily = data?.daily ?? [];
  const maxChartValue = Math.max(1, ...daily.map((d) => d[chartMetric]));

  const pageEntries = Object.entries(data?.pages ?? {}).sort((a, b) => b[1] - a[1]);
  const totalPagesCount = Math.max(1, pageEntries.reduce((s, [, v]) => s + v, 0));

  const mobileCount = data?.devices?.mobile || 0;
  const desktopCount = data?.devices?.desktop || 0;
  const totalDevices = mobileCount + desktopCount;
  const mobilePct = totalDevices > 0 ? Math.round((mobileCount / totalDevices) * 100) : 0;

  const whatsappSources = Object.entries(data?.whatsappSources ?? {}).sort((a, b) => b[1] - a[1]);
  const maxWaSource = Math.max(1, ...whatsappSources.map(([, v]) => v));

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-emerald-200/80 shadow-soft-sm p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setRange(opt.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                range === opt.key
                  ? 'bg-[#059669] text-white shadow-sm'
                  : 'bg-emerald-50 text-[#334155] hover:bg-emerald-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {data?.generatedAt && (
            <span className="text-[11px] text-[#64748B] hidden md:inline">
              Actualisé à {new Date(data.generatedAt).toLocaleTimeString('fr-FR')}
            </span>
          )}
          <button
            type="button"
            onClick={() => fetchStats(range)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D1B3E] hover:bg-[#13284C] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Visites (sessions)',
            value: visits,
            sub: `${pageViews} pages vues`,
            icon: <Users className="w-5 h-5 text-[#059669]" />,
            bg: 'bg-emerald-50',
          },
          {
            label: 'Clics WhatsApp',
            value: whatsappClicks,
            sub: 'Tous les boutons WhatsApp',
            icon: <MessageCircle className="w-5 h-5 text-[#128C7E]" />,
            bg: 'bg-[#E6FAF2]',
          },
          {
            label: 'Clics « Prendre RDV »',
            value: rdvClicks,
            sub: `${rdvSubmitted} demande(s) envoyée(s)`,
            icon: <Calendar className="w-5 h-5 text-[#0D1B3E]" />,
            bg: 'bg-slate-100',
          },
          {
            label: 'Taux d’action contact',
            value: `${conversionRate}%`,
            sub: `${totalActions} contact(s) direct(s)`,
            icon: <TrendingUp className="w-5 h-5 text-[#059669]" />,
            bg: 'bg-emerald-50',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-2xl border border-emerald-200/80 shadow-soft-sm p-4 sm:p-5 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#64748B]">{kpi.label}</span>
              <div className={`p-2 rounded-xl ${kpi.bg}`}>{kpi.icon}</div>
            </div>
            <div className="text-2xl sm:text-3xl font-black font-display text-[#0D1B3E]">
              {kpi.value}
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Secondary KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Appels tel:', value: phoneClicks, icon: <Phone className="w-3.5 h-3.5 text-[#059669]" /> },
          { label: 'Clics e-mail', value: emailClicks, icon: <Mail className="w-3.5 h-3.5 text-[#0D1B3E]" /> },
          { label: 'Messages contact', value: contactSubmitted, icon: <Send className="w-3.5 h-3.5 text-[#059669]" /> },
          { label: 'Guides ouverts', value: guideOpens, icon: <BookOpen className="w-3.5 h-3.5 text-[#059669]" /> },
          { label: 'PDF / Partages', value: guideDownloads + guideShares, icon: <Download className="w-3.5 h-3.5 text-[#0D1B3E]" /> },
          { label: 'Respiration lancée', value: breathingStarts, icon: <Heart className="w-3.5 h-3.5 text-rose-500" /> },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-2xl border border-emerald-200/70 p-3.5 flex flex-col gap-1"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#64748B]">
              {item.icon}
              <span className="truncate">{item.label}</span>
            </div>
            <span className="text-xl font-black text-[#0D1B3E]">{item.value}</span>
          </div>
        ))}
      </div>

      {/* Daily Trend Bar Chart */}
      <SectionCard
        title="Évolution quotidienne"
        description={
          range === 'all'
            ? '30 derniers jours affichés sur le graphique (les compteurs en haut incluent tout l’historique).'
            : `Activité enregistrée sur les ${range} derniers jours.`
        }
        action={
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'visits', label: 'Visites' },
              { id: 'pageViews', label: 'Pages vues' },
              { id: 'whatsappClicks', label: 'WhatsApp' },
              { id: 'rdvClicks', label: 'RDV' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setChartMetric(m.id as typeof chartMetric)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                  chartMetric === m.id
                    ? 'bg-[#0D1B3E] text-white'
                    : 'bg-emerald-50 text-[#334155] hover:bg-emerald-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        }
      >
        {daily.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#64748B] flex flex-col items-center gap-2">
            <BarChart3 className="w-8 h-8 text-emerald-300" />
            <span>Aucune donnée enregistrée pour le moment.</span>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="h-44 flex items-end gap-1 sm:gap-1.5 px-1 pt-4 border-b border-emerald-100 overflow-x-auto">
              {daily.map((row) => {
                const value = row[chartMetric];
                const heightPct = Math.max(value > 0 ? 6 : 2, (value / maxChartValue) * 100);
                const shortDate = row.date.slice(5); // MM-DD
                return (
                  <div
                    key={row.date}
                    className="flex-1 min-w-[8px] flex flex-col items-center justify-end h-full group relative"
                    title={`${row.date} : ${value}`}
                  >
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        value > 0
                          ? 'bg-gradient-to-t from-[#059669] to-[#8EE061] group-hover:from-[#047857]'
                          : 'bg-emerald-100'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="hidden xl:block text-[8px] text-[#94A3B8] mt-1 -rotate-45 origin-top-left">
                      {shortDate}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#64748B]">
              <span>{daily[0]?.date}</span>
              <span>Maximum : <strong>{Math.max(...daily.map((d) => d[chartMetric]))}</strong></span>
              <span>{daily[daily.length - 1]?.date}</span>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Pages & Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <SectionCard title="Pages les plus consultées" description="Cumul global depuis l’activation.">
            {pageEntries.length === 0 ? (
              <p className="text-xs text-[#64748B]">En attente des premières visites...</p>
            ) : (
              <div className="space-y-3">
                {pageEntries.map(([pageKey, count]) => {
                  const pct = Math.round((count / totalPagesCount) * 100);
                  return (
                    <div key={pageKey} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#0D1B3E]">
                        <span>{PAGE_LABELS[pageKey] || pageKey}</span>
                        <span className="text-[#059669]">
                          {count} <span className="text-[#94A3B8] font-normal">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-emerald-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#059669] to-[#8EE061]"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>

        <div className="lg:col-span-5">
          <SectionCard title="Appareils & engagement vidéo">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#FAFDF9] border border-emerald-200 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#64748B]">
                    <Smartphone className="w-4 h-4 text-[#059669]" />
                    <span>Mobile</span>
                  </div>
                  <div className="text-2xl font-black text-[#0D1B3E]">{mobileCount}</div>
                  <div className="text-[11px] font-semibold text-[#059669]">{mobilePct}% des visites</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#FAFDF9] border border-emerald-200 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#64748B]">
                    <Monitor className="w-4 h-4 text-[#0D1B3E]" />
                    <span>Ordinateur</span>
                  </div>
                  <div className="text-2xl font-black text-[#0D1B3E]">{desktopCount}</div>
                  <div className="text-[11px] font-semibold text-[#64748B]">
                    {totalDevices > 0 ? 100 - mobilePct : 0}% des visites
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2 text-xs">
                <div className="font-bold text-[#0D1B3E] flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Vidéo de présentation</span>
                </div>
                <div className="flex items-center justify-between text-[#334155]">
                  <span>Lectures relancées</span>
                  <strong className="text-[#0D1B3E]">{videoPlays}</strong>
                </div>
                <div className="flex items-center justify-between text-[#334155]">
                  <span>Activation du son</span>
                  <strong className="text-[#0D1B3E]">{videoUnmutes}</strong>
                </div>
                <div className="flex items-center justify-between text-[#334155]">
                  <span className="inline-flex items-center gap-1">
                    <Share2 className="w-3 h-3 text-[#059669]" /> Partages de guides
                  </span>
                  <strong className="text-[#0D1B3E]">{guideShares}</strong>
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Breakdown: WhatsApp sources, Top Prestations, Top Guides */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SectionCard title="Origine des clics WhatsApp">
          {whatsappSources.length === 0 ? (
            <p className="text-xs text-[#64748B]">Aucun clic WhatsApp enregistré.</p>
          ) : (
            <div className="space-y-2.5">
              {whatsappSources.map(([src, count]) => (
                <div key={src} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0D1B3E] truncate">{src}</span>
                    <span className="font-bold text-[#059669] ml-2">{count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-emerald-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#25D366]"
                      style={{ width: `${Math.max(5, Math.round((count / maxWaSource) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Top prestations consultées">
          {!data?.topPrestations || data.topPrestations.length === 0 ? (
            <p className="text-xs text-[#64748B]">Aucune fiche prestation ouverte.</p>
          ) : (
            <div className="space-y-2">
              {data.topPrestations.map((item, idx) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-emerald-50 last:border-0"
                >
                  <span className="text-[#0D1B3E] font-medium truncate">
                    <strong className="text-[#059669] mr-1.5">{idx + 1}.</strong>
                    {item.label}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] font-bold shrink-0">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Top guides & fiches PDF">
          {!data?.topGuides || data.topGuides.length === 0 ? (
            <p className="text-xs text-[#64748B]">Aucun guide consulté.</p>
          ) : (
            <div className="space-y-2">
              {data.topGuides.map((item, idx) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-emerald-50 last:border-0"
                >
                  <span className="text-[#0D1B3E] font-medium truncate">
                    <strong className="text-[#059669] mr-1.5">{idx + 1}.</strong>
                    {item.label}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] font-bold shrink-0">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
};
