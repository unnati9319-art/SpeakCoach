import React, { useState, useEffect } from 'react';
import LandingScreen from './components/LandingScreen';
import TopicSelectionScreen from './components/TopicSelectionScreen';
import PreparationScreen from './components/PreparationScreen';
import RecordingScreen from './components/RecordingScreen';
import FeedbackScreen from './components/FeedbackScreen';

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

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-3xl glass-panel rounded-[2rem] p-6 sm:p-10 min-h-[540px] flex flex-col relative overflow-hidden transition-all duration-500 shadow-primary-500/10">
        {/* Glow ambient blobs */}
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary-500/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-secondary-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 flex-grow flex flex-col">
          {currentScreen === 'landing' && (
            <LandingScreen
              userName={userName}
              setUserName={setUserName}
              onNext={() => goToScreen('topic')}
            />
          )}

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
    </div>
  );
}

export default App;
