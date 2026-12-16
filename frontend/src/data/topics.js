export const TOPIC_CATEGORIES = [
  'All',
  'Impromptu',
  'Interview',
  'Storytelling',
  'Opinion',
  'Explain Simply',
];

export const DIFFICULTIES = ['Easy', 'Medium', 'Challenging'];

export const CURATED_TOPICS = [
  {
    topic: 'Describe your favorite hobby',
    category: 'Impromptu',
    tip: 'Explain how you got started, what you enjoy most, and one memorable moment.',
  },
  {
    topic: 'Describe your daily routine',
    category: 'Impromptu',
    tip: 'Highlight 2-3 key habits instead of listing every hour.',
  },
  {
    topic: 'Describe your hometown',
    category: 'Impromptu',
    tip: 'Describe the atmosphere, something unique about it, and how it shaped you.',
  },
  {
    topic: 'Describe your favorite food or cuisine',
    category: 'Impromptu',
    tip: 'Focus on flavors, memories attached to it, and why you recommend it.',
  },
  {
    topic: 'Describe a festival or celebration in your culture',
    category: 'Impromptu',
    tip: 'Paint a picture of what people do, eat, and feel during the celebration.',
  },
  {
    topic: 'Describe a skill you would like to master',
    category: 'Impromptu',
    tip: 'Use PREP: state the skill, why it matters, and how you would practice.',
  },
  {
    topic: 'Describe your ideal weekend',
    category: 'Impromptu',
    tip: 'Pick 2-3 concrete moments that balance rest and energy.',
  },
  {
    topic: 'Talk about a place you would love to visit',
    category: 'Impromptu',
    tip: 'Explain what draws you there and the first thing you would do.',
  },
  {
    topic: 'Describe your favorite season of the year',
    category: 'Impromptu',
    tip: 'Share sensory details and an activity you only do in that season.',
  },
  {
    topic: 'Talk about an animal you find interesting',
    category: 'Impromptu',
    tip: 'Mention one surprising behavior or trait and why it fascinates you.',
  },
  {
    topic: 'Talk about your favorite type of music',
    category: 'Impromptu',
    tip: 'Describe the mood it creates and when you listen to it most.',
  },
  {
    topic: 'Discuss how you handle stress',
    category: 'Impromptu',
    tip: 'Share one practical habit and a moment when it helped you reset.',
  },
  {
    topic: 'Describe a typical day in your life 10 years from now',
    category: 'Impromptu',
    tip: 'Cover your work, daily rhythm, and what matters most to you then.',
  },
  {
    topic: 'Talk about a sport or physical activity you enjoy',
    category: 'Impromptu',
    tip: 'Focus on how it makes you feel and what it taught you.',
  },
  {
    topic: 'Talk about your career goals',
    category: 'Interview',
    tip: 'Connect what you are building now to the impact you want next.',
  },
  {
    topic: 'Describe a time you overcame a challenge',
    category: 'Interview',
    tip: 'Use STAR: Situation, Task, Action you took, and the Result.',
  },
  {
    topic: 'Talk about your dream job',
    category: 'Interview',
    tip: 'Focus on the problems you want to solve and the environment you thrive in.',
  },
  {
    topic: 'Describe a project you worked on successfully',
    category: 'Interview',
    tip: 'Be clear about your exact role, a key obstacle, and the outcome.',
  },
  {
    topic: 'Talk about a memorable trip',
    category: 'Storytelling',
    tip: 'Set the scene quickly, share one unexpected moment, and end with the takeaway.',
  },
  {
    topic: 'Talk about a book or movie you liked',
    category: 'Storytelling',
    tip: 'Briefly summarize the premise without spoilers, then focus on why it stuck.',
  },
  {
    topic: 'Discuss a person you admire',
    category: 'Storytelling',
    tip: 'Show who they are through one concrete story rather than generic praise.',
  },
  {
    topic: 'Talk about an important lesson you learned',
    category: 'Storytelling',
    tip: 'Share what happened before the lesson, the turning point, and how you changed.',
  },
  {
    topic: 'Talk about your favorite childhood memory',
    category: 'Storytelling',
    tip: 'Include one vivid detail to help the listener picture the moment.',
  },
  {
    topic: 'Describe a piece of advice that changed your life',
    category: 'Storytelling',
    tip: 'Mention who said it, why you resisted or embraced it, and the result.',
  },
  {
    topic: 'Discuss the importance of learning English',
    category: 'Opinion',
    tip: 'State your main point early and back it up with two concrete examples.',
  },
  {
    topic: 'Discuss a recent news event that interested you',
    category: 'Opinion',
    tip: 'Summarize what happened in 1-2 sentences, then share why it matters.',
  },
  {
    topic: 'Discuss the role of technology in modern life',
    category: 'Opinion',
    tip: 'Take a balanced stance: highlight one clear benefit and one real tradeoff.',
  },
  {
    topic: 'Talk about a historical event you find fascinating',
    category: 'Opinion',
    tip: 'Explain why it still matters today rather than reciting dates.',
  },
  {
    topic: 'Discuss the benefits of reading books',
    category: 'Opinion',
    tip: 'Contrast deep reading with fast scrolling using a specific example.',
  },
  {
    topic: 'Discuss the impact of social media',
    category: 'Opinion',
    tip: 'Focus on one specific effect on attention, relationships, or learning.',
  },
  {
    topic: 'Explain how the internet works to a 10-year-old',
    category: 'Explain Simply',
    tip: 'Use an everyday analogy like sending letters or packages across roads.',
  },
  {
    topic: 'Explain why sleep matters for learning without using jargon',
    category: 'Explain Simply',
    tip: 'Compare sleep to organizing files or recharging a battery overnight.',
  },
];

/**
 * Pick a random topic locally from CURATED_TOPICS as a seamless offline fallback.
 */
export function pickRandomLocalTopic(category = 'All', excludeTopics = []) {
  const excluded = new Set(excludeTopics.map((t) => t.trim().toLowerCase()));
  const pool =
    category && category !== 'All'
      ? CURATED_TOPICS.filter((item) => item.category === category)
      : CURATED_TOPICS;

  const freshPool = pool.filter((item) => !excluded.has(item.topic.toLowerCase()));
  const candidates = freshPool.length > 0 ? freshPool : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    topic: chosen.topic,
    category: chosen.category,
    tip: chosen.tip,
    source: 'fallback',
  };
}
