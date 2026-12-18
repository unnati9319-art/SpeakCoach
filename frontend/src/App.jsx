import React, { useState, useEffect, useCallback } from 'react';
import { History, LogOut, LogIn } from 'lucide-react';
import LandingScreen from './components/LandingScreen';
import TopicSelectionScreen from './components/TopicSelectionScreen';
import PreparationScreen from './components/PreparationScreen';
import RecordingScreen from './components/RecordingScreen';
import FeedbackScreen from './components/FeedbackScreen';
import HistoryScreen from './components/HistoryScreen';
import AuthModal from './components/AuthModal';
import BrandMark from './components/BrandMark';
import { supabase, isSupabaseConfigured } from './config/supabase';

const FLOW_STEPS = [
  { id: 'topic', label: 'Topic' },
  { id: 'prep', label: 'Prep' },
  { id: 'recording', label: 'Speak' },
  { id: 'feedback', label: 'Feedback' },
];

function App() {
  const [currentScreen, setCurrentScreen] = useState('landing');
  const [userName, setUserName] = useState('');
  const [session, setSession] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signup');

  const [selectedTopic, setSelectedTopic] = useState('');
  const [topicMeta, setTopicMeta] = useState(null);
  const [prepTime, setPrepTime] = useState(60);
  const [speakTime, setSpeakTime] = useState(60);
  const [prepNotes, setPrepNotes] = useState('');
  const [recordingResult, setRecordingResult] = useState(null);

  const goToScreen = (screen) => setCurrentScreen(screen);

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

  // Revoke previous object URL when replaced or unmounted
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
    goToScreen('landing');
  };

  const authUser = session?.user || null;
  const authToken = session?.access_token || '';
  const activeStepIndex = FLOW_STEPS.findIndex((step) => step.id === currentScreen);

  return (
    <div className="min-h-screen flex flex-col bg-dark-900 text-raygrey-100 relative overflow-x-hidden">
      {/* Raycast-style floating glass top navigation bar */}
      <header className="sticky top-4 z-30 px-4 sm:px-6 w-full max-w-5xl mx-auto">
        <div className="glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setRecordingResult(null);
              goToScreen('landing');
            }}
            className="flex items-center gap-2.5 text-left group shrink-0"
          >
            <BrandMark className="w-6 h-6 transition-transform duration-300 group-hover:scale-105" />
            <span className="text-sm font-semibold tracking-tight text-white">
              SpeakCoach
            </span>
          </button>

          {currentScreen === 'landing' ? (
            <span className="font-mono text-[11px] text-raygrey-300 hidden md:inline tracking-wide">
              Impromptu · Interview · Clarity
            </span>
          ) : currentScreen === 'history' ? (
            <span className="font-mono text-xs text-primary-400">
              Practice History
            </span>
          ) : (
            <nav className="hidden sm:flex items-center gap-1" aria-label="Practice progress">
              {FLOW_STEPS.map((step, idx) => {
                const isActive = step.id === currentScreen;
                const isDone = activeStepIndex > idx;
                return (
                  <div
                    key={step.id}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-primary-500/15 text-primary-400 border border-primary-500/35'
                        : isDone
                          ? 'text-raygrey-100'
                          : 'text-raygrey-300'
                    }`}
                  >
                    {step.label}
                  </div>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {authUser ? (
              <>
                <button
                  type="button"
                  onClick={() => goToScreen(currentScreen === 'history' ? 'topic' : 'history')}
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-colors ${
                    currentScreen === 'history'
                      ? 'bg-primary-500/15 border-primary-500/35 text-primary-400'
                      : 'bg-dark-800 border-dark-border text-raygrey-100 hover:text-white'
                  }`}
                >
                  <History size={13} className="text-secondary-500" />
                  <span className="hidden sm:inline">
                    {currentScreen === 'history' ? 'Practice' : 'History'}
                  </span>
                </button>

                {userName.trim() && (
                  <span className="text-xs font-mono text-raygrey-200 bg-dark-800 border border-dark-border px-2.5 py-1.5 rounded-lg hidden sm:inline max-w-[130px] truncate">
                    {userName.trim()}
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-1.5 rounded-lg bg-dark-800 border border-dark-border text-raygrey-200 hover:text-primary-400 transition-colors"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut size={14} />
                </button>
              </>
            ) : (
              <>
                {userName.trim() && currentScreen !== 'landing' && (
                  <span className="text-xs font-mono text-raygrey-200 bg-dark-800 border border-dark-border px-2.5 py-1 rounded-lg hidden sm:inline">
                    {userName.trim()}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => openAuth('login')}
                  className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1.5 rounded-lg bg-primary-500/10 border border-primary-500/25 text-primary-400 hover:bg-primary-500/20 transition-colors"
                >
                  <LogIn size={12} />
                  <span>Log In</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      {currentScreen === 'landing' ? (
        <main className="flex-grow flex flex-col">
          <LandingScreen
            userName={userName}
            setUserName={setUserName}
            authUser={authUser}
            onOpenAuth={openAuth}
            onOpenHistory={() => goToScreen('history')}
            onNext={() => goToScreen('topic')}
          />
        </main>
      ) : (
        <main className="flex-grow flex items-center justify-center p-4 sm:p-8 relative">
          {/* Subtle ambient Raycast top coral glow for inner screens */}
          <div
            className="pointer-events-none absolute top-0 inset-x-0 h-80"
            style={{
              background:
                'radial-gradient(50% 60% at 50% 0%, rgba(255, 99, 99, 0.1) 0%, transparent 100%)',
            }}
          />

          <div className="w-full max-w-3xl glass-panel rounded-[1.5rem] p-6 sm:p-9 min-h-[540px] flex flex-col relative overflow-hidden">
            <div className="relative z-10 flex-grow flex flex-col">
              {currentScreen === 'topic' && (
                <TopicSelectionScreen
                  userName={userName || 'Speaker'}
                  defaultPrepTime={prepTime}
                  defaultSpeakTime={speakTime}
                  onSelect={(topic, options) => {
                    setSelectedTopic(topic);
                    setTopicMeta(options?.meta || null);
                    setPrepTime(options?.prepTime ?? 60);
                    setSpeakTime(options?.speakTime ?? 60);
                    setPrepNotes('');
                    setRecordingResult(null);
                    goToScreen('prep');
                  }}
                />
              )}

              {currentScreen === 'prep' && (
                <PreparationScreen
                  topic={selectedTopic}
                  topicMeta={topicMeta}
                  prepTime={prepTime}
                  prepNotes={prepNotes}
                  setPrepNotes={setPrepNotes}
                  onBack={() => goToScreen('topic')}
                  onComplete={() => goToScreen('recording')}
                />
              )}

              {currentScreen === 'recording' && (
                <RecordingScreen
                  topic={selectedTopic}
                  speakTime={speakTime}
                  prepNotes={prepNotes}
                  onBack={() => goToScreen('topic')}
                  onComplete={(result) => {
                    setRecordingResult(result);
                    goToScreen('feedback');
                  }}
                />
              )}

              {currentScreen === 'feedback' && (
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
              )}

              {currentScreen === 'history' && (
                <HistoryScreen
                  authToken={authToken}
                  onStartPractice={() => goToScreen('topic')}
                />
              )}
            </div>
          </div>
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
