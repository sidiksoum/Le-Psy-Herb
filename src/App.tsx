import { useState, useEffect, lazy, Suspense } from 'react';
import { TopBar } from './components/TopBar';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { CabinetPage } from './pages/CabinetPage';
import { PrestationsPage } from './pages/PrestationsPage';
import { RendezVousPage } from './pages/RendezVousPage';
import { AstucesPage } from './pages/AstucesPage';
import { ContactPage } from './pages/ContactPage';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { Footer } from './components/Footer';
import { useSiteContent } from './context/ContentContext';
import { trackEvent, trackPageView } from './lib/analytics';
import { Eye, Settings, RotateCcw } from 'lucide-react';

const AdminPage = lazy(() => import('./pages/AdminPage'));

export function App() {
  const { hasDraft, resetDraft } = useSiteContent();

  const getPageFromHash = () => {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (['cabinet', 'prestations', 'rendez-vous', 'astuces', 'contact', 'admin'].includes(hash)) {
      return hash;
    }
    return 'home';
  };

  const [currentPage, setCurrentPage] = useState<string>(getPageFromHash());
  const [selectedPrestation, setSelectedPrestation] = useState<string>('');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const page = getPageFromHash();
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    trackPageView(currentPage);
  }, [currentPage]);

  const handleNavigate = (page: string) => {
    if (page === 'rendez-vous') {
      trackEvent('rdv_click', { page: currentPage, label: currentPage });
    }
    setCurrentPage(page);
    window.location.hash = page === 'home' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPrestation = (prestationTitle: string) => {
    setSelectedPrestation(prestationTitle);
  };

  if (currentPage === 'admin') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#F0FDF4] flex items-center justify-center p-6">
            <div className="text-center space-y-2">
              <div className="w-10 h-10 border-4 border-[#059669] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm font-bold text-[#0D1B3E]">Chargement du tableau de bord...</p>
            </div>
          </div>
        }
      >
        <AdminPage onExitToSite={(page = 'home') => handleNavigate(page)} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-psy-gradient text-[#1E293B] font-sans selection:bg-[#059669] selection:text-white">
      {/* Bandeau d'aperçu brouillon visible uniquement si l'admin a des modifications non publiées */}
      {hasDraft && (
        <div className="bg-[#0D1B3E] text-white px-4 py-2 text-xs border-b border-[#8EE061]/50 z-[60]">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold">
              <Eye className="w-4 h-4 text-[#8EE061]" />
              <span>Aperçu brouillon actif — ces modifications ne sont pas encore publiées en ligne.</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleNavigate('admin')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-bold cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Retour à l'admin</span>
              </button>
              <button
                onClick={resetDraft}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Annuler le brouillon</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 01. Barre supérieure informative */}
      <TopBar />

      {/* 02. Navigation principale avec indicateurs de page active */}
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
      />

      {/* 03. Rendu dynamique de la page sélectionnée */}
      <main className="flex-1 pb-20 lg:pb-0">
        {currentPage === 'home' && (
          <HomePage
            onNavigateTo={handleNavigate}
            onSelectPrestationForBooking={handleSelectPrestation}
            selectedPrestation={selectedPrestation}
          />
        )}

        {currentPage === 'cabinet' && (
          <CabinetPage onNavigateTo={handleNavigate} />
        )}

        {currentPage === 'prestations' && (
          <PrestationsPage
            onNavigateTo={handleNavigate}
            onSelectPrestationForBooking={handleSelectPrestation}
          />
        )}

        {currentPage === 'rendez-vous' && (
          <RendezVousPage
            onNavigateTo={handleNavigate}
            selectedPrestation={selectedPrestation}
          />
        )}

        {currentPage === 'astuces' && (
          <AstucesPage onNavigateTo={handleNavigate} />
        )}

        {currentPage === 'contact' && (
          <ContactPage onNavigateTo={handleNavigate} />
        )}
      </main>

      {/* 04. Pied de page institutionnel */}
      <Footer onNavigate={handleNavigate} />

      {/* 05. Barre de navigation mobile inférieure */}
      <MobileBottomNav
        currentPage={currentPage}
        onNavigate={handleNavigate}
      />

      {/* 06. Bouton Flottant WhatsApp */}
      <FloatingWhatsApp
        onOpenBooking={() => handleNavigate('rendez-vous')}
      />

      {/* 07. PWA Native Install Prompt */}
      <PWAInstallPrompt
        deferredPrompt={deferredPrompt}
        onInstall={() => {
          if (deferredPrompt) deferredPrompt.prompt();
        }}
        onDismiss={() => setDeferredPrompt(null)}
      />
    </div>
  );
}

export default App;
