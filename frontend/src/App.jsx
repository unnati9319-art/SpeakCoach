import React, { useState, useEffect, useCallback } from 'react';
import { History, LogOut, ArrowLeft, ArrowRight, Sun, Moon } from 'lucide-react';
import LandingScreen from './components/LandingScreen';
import TopicSelectionScreen from './components/TopicSelectionScreen';
import TopicBrowserScreen from './components/TopicBrowserScreen';
import PreparationScreen from './components/PreparationScreen';
import RecordingScreen from './components/RecordingScreen';
import FeedbackScreen from './components/FeedbackScreen';
import HistoryScreen from './components/HistoryScreen';
import AuthModal from './components/AuthModal';
import LandingShowcaseModal from './components/LandingShowcaseModal';
import BrandMark from './components/BrandMark';
import { clampSpeakSeconds } from './components/SpeakTimerPicker';
import { supabase, isSupabaseConfigured } from './config/supabase';
import { pickRandomLocalTopic } from './data/topics';

const FLOW_STEPS = [
  { id: 'topic', label: 'Home' },
  { id: 'prep', label: 'Prepare' },
  { id: 'recording', label: 'Speak' },
  { id: 'feedback', label: 'Feedback' },
];

const LANDING_LINKS = [
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'features', label: 'Features' },
  { id: 'about', label: 'About' },
];

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('speakcoach-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function App() {
  const [navState, setNavState] = useState({ stack: ['landing'], index: 0 });
  const currentScreen = navState.stack[navState.index];

  const [theme, setTheme] = useState(getInitialTheme);
  const [userName, setUserName] = useState('');
  const [session, setSession] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signup');
  const [showcaseTab, setShowcaseTab] = useState(null);

  const [spotlight, setSpotlight] = useState(() => pickRandomLocalTopic('All'));
  const [difficulty] = useState('Medium');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [topicMeta, setTopicMeta] = useState(null);
  const [prepTime, setPrepTime] = useState(60);
  const [speakTime, setSpeakTime] = useState(60);
  const [prepNotes, setPrepNotes] = useState('');
  const [recordingResult, setRecordingResult] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('speakcoach-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const goToScreen = useCallback((screen) => {
    setNavState((prev) => {
      if (prev.stack[prev.index] === screen) return prev;
      const truncated = prev.stack.slice(0, prev.index + 1);
      const nextStack = [...truncated, screen];
      return { stack: nextStack, index: nextStack.length - 1 };
    });
  }, []);

  const canGoBack = navState.index > 0;
  const canGoForward = navState.index < navState.stack.length - 1;

  const handleNavBack = () => {
    setNavState((prev) =>
      prev.index > 0 ? { ...prev, index: prev.index - 1 } : prev
    );
  };

  const handleNavForward = () => {
    setNavState((prev) =>
      prev.index < prev.stack.length - 1 ? { ...prev, index: prev.index + 1 } : prev
    );
  };

  const applySessionUser = useCallback((nextSession, overrideMeta) => {
    setSession(nextSession);
    if (nextSession?.user) {
      const metaName =
        overrideMeta?.name ||
        nextSession.user.user_metadata?.full_name ||
        nextSession.user.user_metadata?.name ||
        nextSession.user.email?.split('@')[0] ||
        '';
      if (metaName) setUserName(metaName);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) {
        applySessionUser(data.session);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      applySessionUser(nextSession);
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, [applySessionUser]);

  useEffect(() => {
    const currentUrl = recordingResult?.audioUrl;
    return () => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [recordingResult]);

  const openAuth = (mode = 'signup') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUserName('');
    setRecordingResult(null);
    setNavState({ stack: ['landing'], index: 0 });
  };

  const handleSpeakTimeChange = useCallback((nextSeconds) => {
    setSpeakTime(clampSpeakSeconds(nextSeconds));
  }, []);

  const handleSelectTopic = (topic, options) => {
    setSelectedTopic(topic);
    setTopicMeta(options?.meta || null);
    setPrepTime(options?.prepTime ?? prepTime);
    setSpeakTime(clampSpeakSeconds(options?.speakTime ?? speakTime));
    setPrepNotes('');
    setRecordingResult(null);
    goToScreen('prep');
  };

  const authUser = session?.user || null;
  const authToken = session?.access_token || '';
  const activeStepId = currentScreen === 'browse' ? 'topic' : currentScreen;
  const activeStepIndex = FLOW_STEPS.findIndex((step) => step.id === activeStepId);
  const showHistoryArrows = currentScreen !== 'landing' || canGoBack || canGoForward;

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF7] dark:bg-[#18121E] text-[#18121E] dark:text-[#FFF9F5] relative overflow-x-hidden transition-colors duration-300">
      {/* Shared Atmospheric Aurora Backdrop Across Post-Landing Pages */}
      {currentScreen !== 'landing' && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute inset-0 family-stage-aura" />
          <div className="absolute -top-28 inset-x-0 h-[440px] family-hero-beams opacity-35 dark:opacity-45" />
        </div>
      )}

      {/* Minimal, Uncluttered Top Navigation */}
      <header
        className={`sticky top-0 z-30 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#FFFBF7]/85 dark:bg-[#18121E]/85 backdrop-blur-xl shadow-[0_1px_0_rgba(24,18,30,0.05)] dark:shadow-[0_1px_0_rgba(255,249,245,0.06)]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-10 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-3.5 shrink-0">
            {showHistoryArrows && (
              <div className="flex items-center gap-1" aria-label="Page navigation">
                <button
                  type="button"
                  onClick={handleNavBack}
                  disabled={!canGoBack}
                  title="Previous page"
                  aria-label="Go to previous page"
                  className="btn-spring w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#18121E]/[0.045] dark:bg-white/[0.07] text-[#3D2F4C] dark:text-[#FFF9F5] hover:bg-[#8B5CF6]/15 flex items-center justify-center disabled:opacity-25 disabled:cursor-not-allowed disabled:transform-none"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={handleNavForward}
                  disabled={!canGoForward}
                  title="Next page"
                  aria-label="Go to next page"
                  className="hidden sm:flex btn-spring w-9 h-9 rounded-full bg-[#18121E]/[0.045] dark:bg-white/[0.07] text-[#3D2F4C] dark:text-[#FFF9F5] hover:bg-[#8B5CF6]/15 items-center justify-center disabled:opacity-25 disabled:cursor-not-allowed disabled:transform-none"
                >
                  <ArrowRight size={17} />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => goToScreen('landing')}
              className="flex items-center gap-2 sm:gap-2.5 text-left group btn-spring pl-0.5"
            >
              <BrandMark className="w-8 h-8 sm:w-9 sm:h-9 shadow-[0_8px_20px_rgba(139,92,246,0.22)] rounded-xl" />
              <span className="brand-wordmark font-extrabold text-xl sm:text-2xl text-[#18121E] dark:text-[#FFF9F5] hidden sm:inline pr-0.5">
                Sayable
              </span>
            </button>
          </div>

          {currentScreen === 'landing' && (
            <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
              {LANDING_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => setShowcaseTab(link.id)}
                  className="text-sm font-medium text-[#5E4D6E] dark:text-[#B8A9C9] hover:text-[#18121E] dark:hover:text-[#FFF9F5] transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          )}

          {currentScreen !== 'landing' && currentScreen !== 'history' && (
            <nav className="hidden md:flex items-center gap-7" aria-label="Session progress">
              {FLOW_STEPS.map((step, idx) => {
                const isActive = step.id === activeStepId;
                const isDone = activeStepIndex > idx;
                return (
                  <span
                    key={step.id}
                    className={`text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      isActive
                        ? 'text-[#E83F6F] dark:text-[#FFBF00] font-semibold'
                        : isDone
                          ? 'text-[#3D2F4C] dark:text-[#FFF9F5]/80'
                          : 'text-[#9886AA] dark:text-[#FFF9F5]/35'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isActive
                          ? 'bg-[#E83F6F] dark:bg-[#FFBF00]'
                          : isDone
                            ? 'bg-[#8B5CF6]'
                            : 'bg-current opacity-35'
                      }`}
                    />
                    {step.label}
                  </span>
                );
              })}
            </nav>
          )}

          {currentScreen === 'history' && (
            <span className="font-display text-sm sm:text-base font-semibold text-[#18121E] dark:text-[#FFF9F5] hidden md:inline">
              Practice History
            </span>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Compact Light / Dark Switcher */}
            <div
              className="inline-flex items-center gap-0.5 bg-[#18121E]/[0.05] dark:bg-white/[0.07] p-0.5 sm:p-1 rounded-full"
              role="group"
              aria-label="Color theme"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                title="Light theme"
                aria-label="Switch to light theme"
                className={`btn-spring p-1.5 sm:p-2 rounded-full ${
                  theme === 'light'
                    ? 'bg-[#FFBF00] text-[#18121E] shadow-sm'
                    : 'text-[#B8A9C9]/70 hover:text-[#FFF9F5]'
                }`}
              >
                <Sun size={15} />
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                title="Dark theme"
                aria-label="Switch to dark theme"
                className={`btn-spring p-1.5 sm:p-2 rounded-full ${
                  theme === 'dark'
                    ? 'bg-[#8B5CF6] text-[#FFF9F5] shadow-sm'
                    : 'text-[#6C5B7D] hover:text-[#18121E]'
                }`}
              >
                <Moon size={15} />
              </button>
            </div>

            {authUser ? (
              <>
                <button
                  type="button"
                  onClick={() => goToScreen(currentScreen === 'history' ? 'topic' : 'history')}
                  className="btn-soft px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm inline-flex items-center gap-2"
                >
                  <History size={16} />
                  <span className="hidden sm:inline">
                    {currentScreen === 'history' ? 'Coach Home' : 'History'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-soft p-2 sm:p-2.5 text-[#6C5B7D] dark:text-[#B8A9C9] hover:text-[#E83F6F] dark:hover:text-[#FB7185]"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuth('login')}
                  className="btn-spring px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-[#5E4D6E] dark:text-[#FFF9F5]/85 hover:text-[#18121E] dark:hover:text-[#FFF9F5] whitespace-nowrap"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => openAuth('signup')}
                  className="btn-dark px-3.5 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm whitespace-nowrap"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      {currentScreen === 'landing' ? (
        <main className="relative z-10 flex-grow flex flex-col">
          <LandingScreen
            userName={userName}
            setUserName={setUserName}
            authUser={authUser}
            onOpenHistory={() => goToScreen('history')}
            onOpenShowcase={setShowcaseTab}
            onNext={() => goToScreen('topic')}
          />
        </main>
      ) : currentScreen === 'topic' ? (
        <main className="relative z-10 flex-grow w-full flex flex-col">
          <TopicSelectionScreen
            userName={userName || 'Speaker'}
            prepTime={prepTime}
            speakTime={speakTime}
            onChangeSpeakTime={handleSpeakTimeChange}
            difficulty={difficulty}
            spotlight={spotlight}
            setSpotlight={setSpotlight}
            onSelect={handleSelectTopic}
            onOpenBrowser={() => goToScreen('browse')}
          />
        </main>
      ) : currentScreen === 'browse' ? (
        <main className="relative z-10 flex-grow w-full flex flex-col">
          <TopicBrowserScreen
            prepTime={prepTime}
            speakTime={speakTime}
            onSelect={handleSelectTopic}
          />
        </main>
      ) : currentScreen === 'feedback' ? (
        <main className="relative z-10 flex-grow w-full max-w-6xl mx-auto px-5 sm:px-10 flex flex-col py-4 sm:py-6">
          <FeedbackScreen
            recordingResult={recordingResult}
            topic={selectedTopic}
            topicCategory={topicMeta?.category}
            prepTime={prepTime}
            speakTime={speakTime}
            authToken={authToken}
            onOpenAuth={openAuth}
            onRetrySameTopic={() => {
              setRecordingResult(null);
              goToScreen('prep');
            }}
            onNewTopic={() => {
              setRecordingResult(null);
              goToScreen('topic');
            }}
          />
        </main>
      ) : (
        <main className="relative z-10 flex-grow w-full max-w-5xl mx-auto px-5 sm:px-8 flex flex-col py-6 sm:py-10">
          {currentScreen === 'prep' && (
            <PreparationScreen
              topic={selectedTopic}
              topicMeta={topicMeta}
              prepTime={prepTime}
              speakTime={speakTime}
              onChangeSpeakTime={handleSpeakTimeChange}
              prepNotes={prepNotes}
              setPrepNotes={setPrepNotes}
              onBack={handleNavBack}
              onComplete={() => goToScreen('recording')}
            />
          )}

          {currentScreen === 'recording' && (
            <RecordingScreen
              topic={selectedTopic}
              speakTime={speakTime}
              prepNotes={prepNotes}
              onBack={handleNavBack}
              onComplete={(result) => {
                setRecordingResult(result);
                goToScreen('feedback');
              }}
            />
          )}

          {currentScreen === 'history' && (
            <HistoryScreen
              authToken={authToken}
              onStartPractice={() => goToScreen('topic')}
            />
          )}
        </main>
      )}

      <LandingShowcaseModal
        activeTab={showcaseTab}
        onSelectTab={setShowcaseTab}
        onClose={() => setShowcaseTab(null)}
        onStartNow={() => {
          setShowcaseTab(null);
          if (authUser) {
            goToScreen('topic');
          } else {
            openAuth('signup');
          }
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(nextSession, meta) => {
          applySessionUser(nextSession, meta);
          if (currentScreen === 'landing') {
            goToScreen('topic');
          }
        }}
      />
    </div>
  );
}

export default App;
