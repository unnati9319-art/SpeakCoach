export const TOPIC_CATEGORIES = [
  'Impromptu',
  'Interview',
  'Storytelling',
  'Opinion',
  'Explain Simply',
];

export const CURATED_TOPICS = [
  {
    topic: 'Describe a skill you would like to master and why it matters to you',
    category: 'Impromptu',
    tip: 'Use PREP: state the skill, why it matters, one concrete example, and wrap up.',
  },
  {
    topic: 'Talk about a habit that significantly improved your daily routine',
    category: 'Impromptu',
    tip: 'Compare life before and after adopting the habit.',
  },
  {
    topic: 'Describe your ideal weekend from morning to night',
    category: 'Impromptu',
    tip: 'Focus on 2-3 specific activities rather than listing everything.',
  },
  {
    topic: 'Discuss how you handle stress when everything feels urgent',
    category: 'Impromptu',
    tip: 'Share one practical technique and a quick situation where it worked.',
  },
  {
    topic: 'Describe a typical day in your life 10 years from now',
    category: 'Impromptu',
    tip: 'Paint a clear picture of your work, environment, and priorities.',
  },
  {
    topic: 'Tell me about a time you overcame a difficult challenge',
    category: 'Interview',
    tip: 'Follow STAR: Situation, Task, Action you took, and measurable Result.',
  },
  {
    topic: 'Describe a project you worked on successfully and your exact contribution',
    category: 'Interview',
    tip: 'Highlight your individual decisions and what the outcome achieved.',
  },
  {
    topic: 'Tell me about a mistake you made and what you learned from it',
    category: 'Interview',
    tip: 'Take ownership quickly, then spend most of your time on the fix and lesson.',
  },
  {
    topic: 'How do you handle tight deadlines when priorities conflict?',
    category: 'Interview',
    tip: 'Explain how you triage, communicate early, and execute.',
  },
  {
    topic: 'Talk about your career goals for the next three years',
    category: 'Interview',
    tip: 'Connect what you are building now to the impact you want to make next.',
  },
  {
    topic: 'Talk about a memorable trip that did not go as planned',
    category: 'Storytelling',
    tip: 'Set the scene quickly, build to the unexpected twist, and end with the takeaway.',
  },
  {
    topic: 'Describe a piece of advice that changed how you make decisions',
    category: 'Storytelling',
    tip: 'Share who gave it, when you tested it, and what changed.',
  },
  {
    topic: 'Talk about a person you admire and one moment that defines them',
    category: 'Storytelling',
    tip: 'Show their character through a short story instead of just adjectives.',
  },
  {
    topic: 'Share a favorite childhood memory and why it still sticks with you',
    category: 'Storytelling',
    tip: 'Include one vivid sensory detail to anchor the story.',
  },
  {
    topic: 'Discuss the role of technology in modern life: helper or distraction?',
    category: 'Opinion',
    tip: 'Take a clear stance upfront, acknowledge one counterpoint, and defend your view.',
  },
  {
    topic: 'Should remote work be the default for knowledge workers?',
    category: 'Opinion',
    tip: 'State your position in the first 10 seconds and give two crisp reasons.',
  },
  {
    topic: 'Is AI making people more creative or more dependent?',
    category: 'Opinion',
    tip: 'Give a grounded example from everyday work or learning.',
  },
  {
    topic: 'Discuss the impact of social media on real-world friendships',
    category: 'Opinion',
    tip: 'Avoid vague generalities—focus on one concrete shift you have noticed.',
  },
  {
    topic: 'Explain how the internet works to a curious 10-year-old',
    category: 'Explain Simply',
    tip: 'Use a simple everyday analogy like sending letters or packages.',
  },
  {
    topic: 'Explain why sleep is important for memory without using technical jargon',
    category: 'Explain Simply',
    tip: 'Use a relatable metaphor like organizing a messy desk overnight.',
  },
  {
    topic: 'Explain compound interest using a simple everyday example',
    category: 'Explain Simply',
    tip: 'Start with a small real number so the growth is easy to picture.',
  },
  {
    topic: 'Explain what cloud computing actually means to a non-technical parent',
    category: 'Explain Simply',
    tip: 'Contrast owning a generator vs. plugging into the power grid.',
  },
];

/**
 * Pick a curated fallback topic when AI generation is unavailable.
 */
export function pickFallbackTopic({ category = 'All', excludeTopics = [] } = {}) {
  const excluded = new Set(
    Array.isArray(excludeTopics)
      ? excludeTopics.map((t) => String(t).trim().toLowerCase())
      : []
  );

  const normalizedCategory =
    category && category !== 'All' && TOPIC_CATEGORIES.includes(category)
      ? category
      : null;

  const categoryPool = normalizedCategory
    ? CURATED_TOPICS.filter((item) => item.category === normalizedCategory)
    : CURATED_TOPICS;

  const freshPool = categoryPool.filter(
    (item) => !excluded.has(item.topic.toLowerCase())
  );
  const candidates = freshPool.length > 0 ? freshPool : categoryPool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    topic: chosen.topic,
    category: chosen.category,
    tip: chosen.tip,
    source: 'fallback',
  };
}
