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

function App() {
  const [navState, setNavState] = useState({ stack: ['landing'], index: 0 });
  const currentScreen = navState.stack[navState.index];

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('speakcoach-theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [userName, setUserName] = useState('');
  const [session, setSession] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signup');

  const [spotlight, setSpotlight] = useState(() => pickRandomLocalTopic('All'));
  const [difficulty, setDifficulty] = useState('Medium');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [topicMeta, setTopicMeta] = useState(null);
  const [prepTime, setPrepTime] = useState(60);
  const [speakTime, setSpeakTime] = useState(60);
  const [prepNotes, setPrepNotes] = useState('');
  const [recordingResult, setRecordingResult] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#18121E' : '#F8F4F9');
    try {
      localStorage.setItem('speakcoach-theme', theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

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

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F4F9] dark:bg-[#18121E] text-[#18121E] dark:text-[#F8F4F9] relative overflow-x-hidden transition-colors duration-300">
      {/* Shared Atmospheric Sunset Gold & Magenta Aura Across Post-Landing Pages */}
      {currentScreen !== 'landing' && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute inset-0 family-stage-aura" />
          <div className="absolute -top-28 inset-x-0 h-[440px] family-hero-beams opacity-40 dark:opacity-50" />
        </div>
      )}

      {/* Top Navigation with Back / Next Arrows + Theme Toggle */}
      <header
        className={`sticky top-0 z-30 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#F8F4F9]/80 dark:bg-[#18121E]/85 backdrop-blur-xl shadow-[0_1px_0_rgba(24,18,30,0.06)] dark:shadow-[0_1px_0_rgba(248,244,249,0.08)]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-10 h-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {/* Back & Next Page Arrows */}
            <div className="flex items-center gap-1.5" aria-label="Page navigation">
              <button
                type="button"
                onClick={handleNavBack}
                disabled={!canGoBack}
                title="Previous page"
                aria-label="Go to previous page"
                className="btn-spring w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/80 dark:bg-[#261C2E] text-[#3B2E46] dark:text-[#F8F4F9] hover:bg-white dark:hover:bg-[#32253C] border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed disabled:transform-none"
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                onClick={handleNavForward}
                disabled={!canGoForward}
                title="Next page"
                aria-label="Go to next page"
                className="btn-spring w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/80 dark:bg-[#261C2E] text-[#3B2E46] dark:text-[#F8F4F9] hover:bg-white dark:hover:bg-[#32253C] border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed disabled:transform-none"
              >
                <ArrowRight size={18} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => goToScreen('landing')}
              className="flex items-center gap-2.5 text-left group btn-spring pl-1"
            >
              <BrandMark className="w-8 h-8 sm:w-9 sm:h-9" />
              <span className="font-royal italic font-bold text-xl sm:text-2xl tracking-[0.015em] text-[#18121E] dark:text-[#F8F4F9] hidden sm:inline pr-0.5">
                Sayable
              </span>
            </button>
          </div>

          {currentScreen !== 'landing' && currentScreen !== 'history' && (
            <nav className="hidden md:flex items-center gap-8" aria-label="Session progress">
              {FLOW_STEPS.map((step, idx) => {
                const isActive = step.id === activeStepId;
                const isDone = activeStepIndex > idx;
                return (
                  <span
                    key={step.id}
                    className={`text-base font-medium transition-colors ${
                      isActive
                        ? 'text-[#E83F6F] dark:text-[#FFBF00] font-semibold'
                        : isDone
                          ? 'text-[#3B2E46] dark:text-[#F8F4F9]/75'
                          : 'text-[#9B8CA8] dark:text-[#F8F4F9]/40'
                    }`}
                  >
                    {step.label}
                  </span>
                );
              })}
            </nav>
          )}

          {currentScreen === 'history' && (
            <span className="text-base font-semibold text-[#18121E] dark:text-[#F8F4F9] hidden md:inline">
              Practice History
            </span>
          )}

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Light / Dark Theme Option */}
            <div
              className="inline-flex items-center gap-0.5 bg-white/80 dark:bg-[#261C2E] border border-[#18121E]/[0.06] dark:border-[#F8F4F9]/10 p-1 rounded-full"
              role="group"
              aria-label="Color theme"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                title="Light theme"
                aria-label="Switch to light theme"
                className={`btn-spring p-2 sm:p-2.5 rounded-full ${
                  theme === 'light'
                    ? 'bg-[#FFBF00] text-[#18121E] shadow-sm'
                    : 'text-[#F8F4F9]/55 hover:text-[#F8F4F9]'
                }`}
              >
                <Sun size={17} />
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                title="Dark theme"
                aria-label="Switch to dark theme"
                className={`btn-spring p-2 sm:p-2.5 rounded-full ${
                  theme === 'dark'
                    ? 'bg-[#E83F6F] text-[#F8F4F9] shadow-sm'
                    : 'text-[#6D5E79] hover:text-[#18121E]'
                }`}
              >
                <Moon size={17} />
              </button>
            </div>

            {authUser ? (
              <>
                <button
                  type="button"
                  onClick={() => goToScreen(currentScreen === 'history' ? 'topic' : 'history')}
                  className="btn-soft px-4 py-2 sm:px-5 sm:py-2.5 text-sm sm:text-base inline-flex items-center gap-2"
                >
                  <History size={17} />
                  <span className="hidden sm:inline">
                    {currentScreen === 'history' ? 'Home' : 'History'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-soft p-2.5 sm:p-3 text-ink-500 dark:text-zinc-400 hover:text-coral-500 dark:hover:text-coral-400"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuth('login')}
                  className="btn-soft px-4 py-2 sm:px-5 sm:py-2.5 text-sm sm:text-base"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => openAuth('signup')}
                  className="btn-dark px-4 py-2 sm:px-5 sm:py-2.5 text-sm sm:text-base"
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
            onOpenAuth={openAuth}
            onOpenHistory={() => goToScreen('history')}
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
        <main className="relative z-10 flex-grow w-full max-w-7xl mx-auto px-4 sm:px-10 flex flex-col py-3 sm:py-5">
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
        <main className="relative z-10 flex-grow w-full max-w-6xl mx-auto px-5 sm:px-8 flex flex-col py-6 sm:py-10">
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
