import React, { useState, useEffect } from 'react';
import LandingScreen from './components/LandingScreen';
import TopicSelectionScreen from './components/TopicSelectionScreen';
import PreparationScreen from './components/PreparationScreen';
import RecordingScreen from './components/RecordingScreen';
import FeedbackScreen from './components/FeedbackScreen';
import BrandMark from './components/BrandMark';

const FLOW_STEPS = [
  { id: 'topic', label: 'Topic' },
  { id: 'prep', label: 'Prep' },
  { id: 'recording', label: 'Speak' },
  { id: 'feedback', label: 'Feedback' },
];

function App() {
  const [currentScreen, setCurrentScreen] = useState('landing');
  const [userName, setUserName] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [topicMeta, setTopicMeta] = useState(null);
  const [prepTime, setPrepTime] = useState(60);
  const [speakTime, setSpeakTime] = useState(60);
  const [prepNotes, setPrepNotes] = useState('');
  const [recordingResult, setRecordingResult] = useState(null);

  const goToScreen = (screen) => setCurrentScreen(screen);

  // Revoke previous object URL when replaced or unmounted
  useEffect(() => {
    const currentUrl = recordingResult?.audioUrl;
    return () => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [recordingResult]);

  const activeStepIndex = FLOW_STEPS.findIndex((step) => step.id === currentScreen);

  return (
    <div className="min-h-screen flex flex-col bg-dark-900 text-raygrey-100 relative overflow-x-hidden">
      {/* Raycast-style floating glass top navigation bar */}
      <header className="sticky top-4 z-30 px-4 sm:px-6 w-full max-w-5xl mx-auto">
        <div className="glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setRecordingResult(null);
              goToScreen('landing');
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <BrandMark className="w-6 h-6 transition-transform duration-300 group-hover:scale-105" />
            <span className="text-sm font-semibold tracking-tight text-white">
              SpeakCoach
            </span>
          </button>

          {currentScreen === 'landing' ? (
            <span className="font-mono text-[11px] text-raygrey-300 hidden sm:inline tracking-wide">
              Impromptu · Interview · Clarity
            </span>
          ) : (
            <nav className="flex items-center gap-1 sm:gap-1.5" aria-label="Practice progress">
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

          <div className="flex items-center gap-2">
            {userName.trim() && currentScreen !== 'landing' ? (
              <span className="text-xs font-mono text-raygrey-200 bg-dark-800 border border-dark-border px-2.5 py-1 rounded-lg">
                {userName.trim()}
              </span>
            ) : (
              <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-primary-500/10 border border-primary-500/25 text-primary-400">
                AI Coach
              </span>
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
                  userName={userName}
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
                  prepTime={prepTime}
                  speakTime={speakTime}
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
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

export default App;
