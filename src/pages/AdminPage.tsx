import React, { useState, useEffect } from 'react';
import {
  Building2,
  Compass,
  Image as ImageIcon,
  Video,
  Award,
  Sparkles,
  BookOpen,
  Calendar,
  Heart,
  MapPin,
  CloudUpload,
  Eye,
  LogOut,
  Lock,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  BarChart3,
} from 'lucide-react';
import { useSiteContent } from '../context/ContentContext';
import { SiteContent } from '../types/siteContent';
import { StatsDashboard } from '../components/admin/StatsDashboard';
import {
  GeneralEditor,
  NavigationEditor,
  HeroEditor,
  VideoEditor,
  CabinetEditor,
} from '../components/admin/CoreEditors';
import {
  PrestationsEditor,
  AstucesEditor,
  RendezVousEditor,
  BreathingEditor,
  ContactEditor,
  PublishEditor,
} from '../components/admin/ContentEditors';

type AdminTab =
  | 'stats'
  | 'general'
  | 'navigation'
  | 'hero'
  | 'video'
  | 'cabinet'
  | 'prestations'
  | 'astuces'
  | 'rendez-vous'
  | 'breathing'
  | 'contact'
  | 'publish';

interface AdminPageProps {
  onExitToSite: (page?: string) => void;
}

const MENU_ITEMS: { id: AdminTab; label: string; group: string; icon: React.ReactNode; previewPage: string }[] = [
  { id: 'stats', label: 'Statistiques & Trafic', group: 'Tableau de bord', icon: <BarChart3 className="w-4 h-4" />, previewPage: 'home' },
  { id: 'general', label: 'Général & Coordonnées', group: 'Configuration', icon: <Building2 className="w-4 h-4" />, previewPage: 'home' },
  { id: 'navigation', label: 'Menu & Pied de page', group: 'Configuration', icon: <Compass className="w-4 h-4" />, previewPage: 'home' },
  { id: 'hero', label: 'Carrousel Hero', group: 'Page d’accueil', icon: <ImageIcon className="w-4 h-4" />, previewPage: 'home' },
  { id: 'video', label: 'Section Vidéo mobile', group: 'Page d’accueil', icon: <Video className="w-4 h-4" />, previewPage: 'home' },
  { id: 'breathing', label: 'Cohérence cardiaque', group: 'Page d’accueil', icon: <Heart className="w-4 h-4" />, previewPage: 'home' },
  { id: 'cabinet', label: 'Le Cabinet & FAQ', group: 'Pages & Contenus', icon: <Award className="w-4 h-4" />, previewPage: 'cabinet' },
  { id: 'prestations', label: 'Prestations', group: 'Pages & Contenus', icon: <Sparkles className="w-4 h-4" />, previewPage: 'prestations' },
  { id: 'astuces', label: 'Astuces & Guides', group: 'Pages & Contenus', icon: <BookOpen className="w-4 h-4" />, previewPage: 'astuces' },
  { id: 'rendez-vous', label: 'Rendez-vous', group: 'Pages & Contenus', icon: <Calendar className="w-4 h-4" />, previewPage: 'rendez-vous' },
  { id: 'contact', label: 'Contact & Accès', group: 'Pages & Contenus', icon: <MapPin className="w-4 h-4" />, previewPage: 'contact' },
  { id: 'publish', label: 'Publication & Sauvegarde', group: 'Mise en ligne', icon: <CloudUpload className="w-4 h-4" />, previewPage: 'home' },
];

export const AdminPage: React.FC<AdminPageProps> = ({ onExitToSite }) => {
  const { content, hasDraft, updateContent, resetDraft, replaceDraft, markPublished } = useSiteContent();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [authConfigured, setAuthConfigured] = useState<boolean | null>(null);
  const [githubConfigured, setGithubConfigured] = useState<boolean | null>(null);
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState<boolean | null>(null);
  const [analyticsConfigured, setAnalyticsConfigured] = useState<boolean | null>(null);
  const [apiAvailable, setApiAvailable] = useState(true);

  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('stats');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [isPublishing, setIsPublishing] = useState(false);
  const [lastPublishInfo, setLastPublishInfo] = useState<{ commitUrl?: string; updatedAt: string } | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    let cancelled = false;
    async function checkSession() {
      try {
        const res = await fetch('/api/auth', { method: 'GET', credentials: 'same-origin' });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          if (!cancelled) {
            setApiAvailable(false);
            setCheckingAuth(false);
          }
          return;
        }
        const data = (await res.json()) as {
          authenticated?: boolean;
          authConfigured?: boolean;
          githubConfigured?: boolean;
          cloudinaryConfigured?: boolean;
          analyticsConfigured?: boolean;
        };
        if (!cancelled) {
          setAuthenticated(Boolean(data.authenticated));
          setAuthConfigured(Boolean(data.authConfigured));
          setGithubConfigured(Boolean(data.githubConfigured));
          setCloudinaryConfigured(Boolean(data.cloudinaryConfigured));
          setAnalyticsConfigured(Boolean(data.analyticsConfigured));
          setCheckingAuth(false);
        }
      } catch {
        if (!cancelled) {
          setApiAvailable(false);
          setCheckingAuth(false);
        }
      }
    }
    checkSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean;
        githubConfigured?: boolean;
        cloudinaryConfigured?: boolean;
        analyticsConfigured?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setLoginError(data.error || 'Connexion refusée.');
        return;
      }
      setAuthenticated(true);
      setGithubConfigured(Boolean(data.githubConfigured));
      setCloudinaryConfigured(Boolean(data.cloudinaryConfigured));
      setAnalyticsConfigured(Boolean(data.analyticsConfigured));
      setPassword('');
    } catch {
      setLoginError("Impossible de joindre le serveur d'authentification.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth', { method: 'DELETE', credentials: 'same-origin' });
    } catch {
      // ignore
    }
    setAuthenticated(false);
  };

  const handlePublish = async () => {
    if (!apiAvailable) {
      showToast('error', "La publication en ligne nécessite Vercel (/api/publish). Utilisez l'export JSON en local.");
      return;
    }
    setIsPublishing(true);
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        updatedAt?: string;
        commitUrl?: string;
      };
      if (res.status === 401) {
        setAuthenticated(false);
        setLoginError('Votre session a expiré. Veuillez vous reconnecter.');
        return;
      }
      if (!res.ok || !data.ok) {
        showToast('error', data.error || 'Échec de la publication.');
        return;
      }
      const savedContent: SiteContent = {
        ...content,
        updatedAt: data.updatedAt || new Date().toISOString(),
      };
      markPublished(savedContent);
      setLastPublishInfo({
        commitUrl: data.commitUrl,
        updatedAt: savedContent.updatedAt,
      });
      showToast('success', 'Modifications publiées ! Déploiement Vercel en cours (~30–60 s).');
    } catch {
      showToast('error', 'Erreur réseau lors de la publication.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleReset = () => {
    if (!window.confirm('Annuler toutes les modifications locales non publiées ?')) return;
    resetDraft();
    showToast('success', 'Brouillon réinitialisé aux valeurs publiées.');
  };

  const handleImport = (data: SiteContent) => {
    replaceDraft(data);
    showToast('success', 'Fichier JSON importé dans le brouillon. Pensez à publier.');
  };

  const activeItem = MENU_ITEMS.find((m) => m.id === activeTab) ?? MENU_ITEMS[0];
  const groups = Array.from(new Set(MENU_ITEMS.map((m) => m.group)));

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F0FDF4] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-[#059669] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-[#0D1B3E]">Vérification de la session...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-psy-gradient flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white/95 backdrop-blur-md rounded-3xl border border-white/80 shadow-soft-lg p-7 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#0D1B3E] text-[#8EE061] flex items-center justify-center mx-auto shadow-sm">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black font-display text-[#0D1B3E]">
              Espace Administration
            </h1>
            <p className="text-xs text-[#64748B]">
              Tableau de bord CMS — {content.cabinet.name}
            </p>
          </div>

          {!apiAvailable ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                <p className="font-bold">API serveur non détectée (/api/auth).</p>
                <p>
                  Sur Vercel, les fonctions serverless répondent automatiquement. En local, lancez <code>vercel dev</code> pour tester l’authentification et la publication GitHub.
                </p>
              </div>
              {import.meta.env.DEV && (
                <button
                  type="button"
                  onClick={() => setAuthenticated(true)}
                  className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-sm cursor-pointer"
                >
                  Ouvrir en aperçu local (DEV uniquement)
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              {authConfigured === false && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong>Configuration requise :</strong> définissez la variable <code>ADMIN_PASSWORD</code> sur Vercel.
                </div>
              )}

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#0D1B3E]">Mot de passe administrateur</span>
                <input
                  type="password"
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-emerald-200 bg-[#FAFDF9] text-sm text-[#0D1B3E] focus:outline-none focus:bg-white focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20"
                />
              </label>

              {loginError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn || authConfigured === false}
                className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white font-bold text-sm shadow-sm cursor-pointer transition-all"
              >
                {loggingIn ? 'Connexion...' : 'Se connecter au tableau de bord'}
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-emerald-100 text-center">
            <button
              type="button"
              onClick={() => onExitToSite('home')}
              className="text-xs font-bold text-[#059669] hover:underline cursor-pointer"
            >
              ← Retourner sur le site public
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F2] flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col w-72 bg-[#0D1B3E] text-white shrink-0 border-r border-emerald-900/40 sticky top-0 h-screen overflow-y-auto">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <img
            src={content.cabinet.logoUrl}
            alt={content.cabinet.name}
            className="w-10 h-10 rounded-xl bg-white object-cover border border-emerald-400"
          />
          <div className="min-w-0">
            <div className="font-black font-display text-base truncate">
              {content.cabinet.brandPrefix} <span className="text-[#8EE061]">{content.cabinet.brandAccent}</span>
            </div>
            <div className="text-[11px] text-emerald-300 font-semibold">Dashboard CMS</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-5">
          {groups.map((group) => (
            <div key={group} className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                {group}
              </div>
              {MENU_ITEMS.filter((m) => m.group === group).map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-left ${
                      isActive
                        ? 'bg-[#059669] text-white shadow-sm'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => onExitToSite(activeItem.previewPage)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#8EE061]" />
            <span>Voir l’aperçu du site</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-rose-500/20 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-[#0D1B3E] text-white flex flex-col h-full shadow-2xl overflow-y-auto">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <span className="font-black text-base">Dashboard CMS</span>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-4">
              {groups.map((group) => (
                <div key={group} className="space-y-1">
                  <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {group}
                  </div>
                  {MENU_ITEMS.filter((m) => m.group === group).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-left ${
                        activeTab === item.id ? 'bg-[#059669] text-white' : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              ))}
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2">
              <button
                type="button"
                onClick={() => onExitToSite(activeItem.previewPage)}
                className="w-full py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4 text-[#8EE061]" />
                <span>Voir l’aperçu</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2 rounded-xl text-slate-300 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-emerald-200 shadow-sm px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-emerald-50 text-[#0D1B3E] border border-emerald-200"
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black font-display text-[#0D1B3E] truncate">
                {activeItem.label}
              </h1>
              <div className="flex items-center gap-2 text-[11px]">
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    hasDraft ? 'text-amber-700' : 'text-[#059669]'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      hasDraft ? 'bg-amber-500 animate-pulse' : 'bg-[#059669]'
                    }`}
                  />
                  {hasDraft ? 'Brouillon non publié (enregistré localement)' : 'À jour avec le site publié'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasDraft && (
              <button
                type="button"
                onClick={handleReset}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                title="Annuler les modifications locales"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Annuler</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onExitToSite(activeItem.previewPage)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#0D1B3E] border border-emerald-200 text-xs font-bold cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#059669]" />
              <span>Aperçu</span>
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={isPublishing || (!apiAvailable && !import.meta.env.DEV)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white text-xs font-bold shadow-sm cursor-pointer transition-all"
            >
              <CloudUpload className="w-4 h-4" />
              <span>{isPublishing ? 'Publication...' : 'Publier'}</span>
            </button>
          </div>
        </header>

        {/* Feedback Toast */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 max-w-sm">
            <div
              className={`px-4 py-3 rounded-2xl shadow-soft-lg border text-xs font-bold flex items-center gap-2 ${
                toast.type === 'success'
                  ? 'bg-[#059669] text-white border-emerald-400'
                  : 'bg-rose-600 text-white border-rose-400'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}

        {/* Active Section Form */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl w-full mx-auto">
          {cloudinaryConfigured === false && activeTab !== 'stats' && activeTab !== 'publish' && (
            <div className="mb-5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                <strong>Upload Cloudinary non configuré :</strong> ajoutez <code>CLOUDINARY_CLOUD_NAME</code>, <code>CLOUDINARY_API_KEY</code> et <code>CLOUDINARY_API_SECRET</code> dans Vercel pour activer l’envoi direct d’images et de vidéos.
              </span>
            </div>
          )}
          {activeTab === 'stats' && (
            <StatsDashboard
              analyticsConfigured={analyticsConfigured}
              apiAvailable={apiAvailable}
            />
          )}
          {activeTab === 'general' && <GeneralEditor content={content} onChange={updateContent} />}
          {activeTab === 'navigation' && <NavigationEditor content={content} onChange={updateContent} />}
          {activeTab === 'hero' && <HeroEditor content={content} onChange={updateContent} />}
          {activeTab === 'video' && <VideoEditor content={content} onChange={updateContent} />}
          {activeTab === 'cabinet' && <CabinetEditor content={content} onChange={updateContent} />}
          {activeTab === 'prestations' && <PrestationsEditor content={content} onChange={updateContent} />}
          {activeTab === 'astuces' && <AstucesEditor content={content} onChange={updateContent} />}
          {activeTab === 'rendez-vous' && <RendezVousEditor content={content} onChange={updateContent} />}
          {activeTab === 'breathing' && <BreathingEditor content={content} onChange={updateContent} />}
          {activeTab === 'contact' && <ContactEditor content={content} onChange={updateContent} />}
          {activeTab === 'publish' && (
            <PublishEditor
              content={content}
              hasDraft={hasDraft}
              isPublishing={isPublishing}
              githubConfigured={githubConfigured}
              lastPublishInfo={lastPublishInfo}
              onPublish={handlePublish}
              onImport={handleImport}
              onReset={handleReset}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminPage;
