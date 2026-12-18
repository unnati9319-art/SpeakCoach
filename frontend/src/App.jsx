import React, { useState, useEffect, useCallback } from 'react';
import { History, LogOut } from 'lucide-react';
import LandingScreen from './components/LandingScreen';
import TopicSelectionScreen from './components/TopicSelectionScreen';
import TopicBrowserScreen from './components/TopicBrowserScreen';
import PreparationScreen from './components/PreparationScreen';
import RecordingScreen from './components/RecordingScreen';
import FeedbackScreen from './components/FeedbackScreen';
import HistoryScreen from './components/HistoryScreen';
import AuthModal from './components/AuthModal';
import BrandMark from './components/BrandMark';
import { supabase, isSupabaseConfigured } from './config/supabase';
import { pickRandomLocalTopic } from './data/topics';

const FLOW_STEPS = [
  { id: 'topic', label: 'Home' },
  { id: 'prep', label: 'Prepare' },
  { id: 'recording', label: 'Speak' },
  { id: 'feedback', label: 'Feedback' },
];

function App() {
  const [currentScreen, setCurrentScreen] = useState('landing');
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

  const handleSelectTopic = (topic, options) => {
    setSelectedTopic(topic);
    setTopicMeta(options?.meta || null);
    setPrepTime(options?.prepTime ?? prepTime);
    setSpeakTime(options?.speakTime ?? speakTime);
    setPrepNotes('');
    setRecordingResult(null);
    goToScreen('prep');
  };

  const authUser = session?.user || null;
  const authToken = session?.access_token || '';
  const activeStepId = currentScreen === 'browse' ? 'topic' : currentScreen;
  const activeStepIndex = FLOW_STEPS.findIndex((step) => step.id === activeStepId);

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink-900 relative overflow-x-hidden">
      {/* Clean Family-style Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setRecordingResult(null);
              goToScreen('landing');
            }}
            className="flex items-center gap-2.5 text-left group btn-spring"
          >
            <BrandMark className="w-7 h-7" />
            <span className="font-display text-base font-bold tracking-tight text-ink-900">
              SpeakCoach
            </span>
          </button>

          {currentScreen !== 'landing' && currentScreen !== 'history' && (
            <nav className="hidden md:flex items-center gap-6" aria-label="Session progress">
              {FLOW_STEPS.map((step, idx) => {
                const isActive = step.id === activeStepId;
                const isDone = activeStepIndex > idx;
                return (
                  <span
                    key={step.id}
                    className={`text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-ink-900 font-semibold'
                        : isDone
                          ? 'text-ink-500'
                          : 'text-ink-400'
                    }`}
                  >
                    {step.label}
                  </span>
                );
              })}
            </nav>
          )}

          {currentScreen === 'history' && (
            <span className="text-sm font-semibold text-ink-900 hidden md:inline">
              Practice History
            </span>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            {authUser ? (
              <>
                <button
                  type="button"
                  onClick={() => goToScreen(currentScreen === 'history' ? 'topic' : 'history')}
                  className="btn-soft px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
                >
                  <History size={14} />
                  <span>{currentScreen === 'history' ? 'Home' : 'History'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-soft p-2 text-ink-500 hover:text-coral-500"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut size={15} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuth('login')}
                  className="btn-soft px-4 py-2 text-xs sm:text-sm"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => openAuth('signup')}
                  className="btn-dark px-4 py-2 text-xs sm:text-sm"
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
        <main
          className={`flex-grow w-full max-w-6xl mx-auto px-5 sm:px-8 flex flex-col ${
            currentScreen === 'topic' ? 'py-0' : 'py-6 sm:py-10'
          }`}
        >
          {currentScreen === 'topic' && (
            <TopicSelectionScreen
              userName={userName || 'Speaker'}
              prepTime={prepTime}
              speakTime={speakTime}
              difficulty={difficulty}
              spotlight={spotlight}
              setSpotlight={setSpotlight}
              onSelect={handleSelectTopic}
              onOpenBrowser={() => goToScreen('browse')}
            />
          )}

          {currentScreen === 'browse' && (
            <TopicBrowserScreen
              prepTime={prepTime}
              setPrepTime={setPrepTime}
              speakTime={speakTime}
              setSpeakTime={setSpeakTime}
              difficulty={difficulty}
              setDifficulty={setDifficulty}
              onSelect={handleSelectTopic}
              onBack={() => goToScreen('topic')}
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
