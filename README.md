# Sayable

Sayable is an AI speaking coach built to improve spoken English fluency. Pick or generate a topic, prepare with a quick scratchpad under a timer, speak naturally, and receive objective delivery metrics plus structured AI coaching.

### 🚀 Live App
**[Open Sayable Live → https://unnati9319-art.github.io/SpeakCoach/](https://unnati9319-art.github.io/SpeakCoach/)**

*(Works in Chrome, Brave, Edge, Firefox, and mobile browsers. Note: the backend runs on Render's free tier, so the very first request after ~15 minutes of inactivity may take 30–50 seconds to wake up.)*

---

## ✨ Key Features

- **AI Random Topic Generator:** Generate fresh prompts by category (*Impromptu*, *Interview*, *Storytelling*, *Opinion*, *Explain Simply*) and difficulty (*Easy*, *Medium*, *Challenging*), or pick from the curated library.
- **Prep & Speaking Timers + Cue Notes:** Customize both preparation and speaking durations, jot quick bullet notes during prep, and reference them while speaking.
- **Real Audio Capture & Pause Detection:** Records directly via `MediaRecorder` with a live audio visualizer and Web Audio API silence detection (`0.6s+` pauses and `1.5s+` long pauses).
- **Verbatim Transcription & Measured Metrics:** Preserves filler words (`um`, `uh`, `you know`, `basically`, etc.) and computes exact **WPM**, **pause counts**, and **filler rate** deterministically in code.
- **Actionable Coaching & Playback:** Listen back to your recording and review **Fluency** & **Message Clarity** scores, **Top Fixes**, a **Stronger Rewrite**, **Grammar Highlights**, **Vocabulary Upgrades**, and **Retry This Topic**.

---

## 🛠️ Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons (deployed on GitHub Pages via [.github/workflows/deploy.yml](.github/workflows/deploy.yml))
- **Audio & Pause Detection:** Browser `MediaRecorder` + Web Audio API (`AnalyserNode`)
- **Backend:** Node.js & Express (`@google/genai`)
- **AI Models:** Google Gemini (`gemini-3.5-transcribe` with fallback for verbatim transcription; `gemini-3.5-flash-lite` with fallback models for topic generation and coaching)

---

## 💻 Local Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher, with `npm`)
- A Google Gemini API Key ([Google AI Studio](https://aistudio.google.com/))

### 1. Environment Setup
Copy `.env.example` to `.env` in the root directory and add your API key:
```bash
cp .env.example .env
```
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
```

*(Optionally copy `frontend/.env.example` to `frontend/.env` if your backend runs on a non-default URL; in local Vite dev mode, requests automatically default to `http://localhost:5000`.)*

### 2. Run the Backend
```bash
cd backend
npm install
npm start
```
The Express server starts on `http://localhost:5000`.

### 3. Run the Frontend
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173/SpeakCoach/`** in your browser and allow microphone access to begin practicing.
