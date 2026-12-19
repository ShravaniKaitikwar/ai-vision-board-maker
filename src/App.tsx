import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react';
import { AppProvider, useApp, type AppView } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { AuthModal } from './components/AuthModal';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { TemplatesGallery } from './components/TemplatesGallery';
import { GoalTracker } from './components/GoalTracker';
import { VisionBoardEditor } from './components/VisionBoardEditor';
import { SharedBoardView } from './components/SharedBoardView';

function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-float border text-xs font-medium backdrop-blur-md ${
            t.type === 'error'
              ? 'bg-blush-100/95 border-blush-300 text-espresso-900'
              : t.type === 'info'
                ? 'bg-lavender-50/95 border-lavender-200 text-espresso-900'
                : 'bg-white/95 dark:bg-espresso-900/95 border-cream-300 dark:border-white/15 text-espresso-900 dark:text-cream-50'
          }`}
        >
          {t.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-blush-400 shrink-0" />
          ) : t.type === 'info' ? (
            <Info className="w-4 h-4 text-lavender-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#6C8468] shrink-0" />
          )}
          <span className="flex-1">{t.message}</span>
          <button onClick={() => dismissToast(t.id)} className="opacity-60 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

function StudioShell() {
  const { user, setAuthModalOpen } = useApp();
  const [view, setView] = useState<AppView>('landing');
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [pendingTemplateId, setPendingTemplateId] = useState<string | null>(null);
  const [shareId, setShareId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('share');
  });

  useEffect(() => {
    if (shareId) {
      setView('share');
    }
  }, [shareId]);

  const handleOpenBoard = (boardId: string) => {
    setActiveBoardId(boardId);
    setView('editor');
  };

  const handleStartCreating = (templateId?: string) => {
    if (templateId) {
      setPendingTemplateId(templateId);
    }
    setView('dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 dark:bg-espresso-950 text-espresso-900 dark:text-cream-50 transition-colors">
      <Navbar
        activeView={view}
        onNavigate={(next) => {
          if (next !== 'share' && shareId) {
            setShareId(null);
            window.history.replaceState({}, '', window.location.pathname);
          }
          setView(next);
        }}
      />

      <main className="flex-1">
        {view === 'landing' && (
          <LandingPage
            onStartCreating={handleStartCreating}
            onExploreTemplates={() => setView('templates')}
          />
        )}

        {view === 'templates' && (
          <TemplatesGallery
            onUseTemplate={(tplId) => {
              setPendingTemplateId(tplId);
              setView('dashboard');
            }}
          />
        )}

        {view === 'dashboard' &&
          (user ? (
            <Dashboard
              onOpenBoard={handleOpenBoard}
              onOpenGoalTracker={() => setView('goals')}
              initialTemplateId={pendingTemplateId}
              onClearInitialTemplate={() => setPendingTemplateId(null)}
            />
          ) : (
            <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
              <h2 className="font-serif text-3xl font-semibold">Sign in to access your studio</h2>
              <p className="text-sm text-espresso-700/80 dark:text-cream-200/75">
                Save unlimited vision boards, track goals, and access your moodboards anytime.
              </p>
              <button
                onClick={() => setAuthModalOpen(true)}
                className="px-6 py-3 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-sm font-semibold"
              >
                Open Sign In / Demo Studio
              </button>
            </div>
          ))}

        {view === 'goals' &&
          (user ? (
            <GoalTracker />
          ) : (
            <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
              <h2 className="font-serif text-3xl font-semibold">Track Your Dream Milestones</h2>
              <button
                onClick={() => setAuthModalOpen(true)}
                className="px-6 py-3 rounded-full bg-espresso-900 text-cream-50 text-sm font-semibold"
              >
                Sign In to Continue
              </button>
            </div>
          ))}

        {view === 'editor' && activeBoardId && (
          <VisionBoardEditor boardId={activeBoardId} onBack={() => setView('dashboard')} />
        )}

        {view === 'share' && shareId && (
          <SharedBoardView
            shareId={shareId}
            onBackHome={() => {
              setShareId(null);
              window.history.replaceState({}, '', window.location.pathname);
              setView('landing');
            }}
            onOpenedRemixedBoard={(newId) => {
              setShareId(null);
              window.history.replaceState({}, '', window.location.pathname);
              handleOpenBoard(newId);
            }}
          />
        )}
      </main>

      <AuthModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <StudioShell />
    </AppProvider>
  );
}
