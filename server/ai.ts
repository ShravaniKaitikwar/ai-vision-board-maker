import { GOAL_CATEGORIES, CATEGORY_MAP } from '../src/data/categories';
import { CURATED_IMAGES } from '../src/data/curatedImages';
import type { AIThemeResult, BoardBackgroundPattern, GoalCategoryId } from '../src/types';

interface CategoryKeywords {
  id: GoalCategoryId;
  keywords: string[];
  affirmations: string[];
  quotes: Array<{ text: string; author: string }>;
  goals: Array<{ title: string; steps: string[] }>;
  backgroundColor: string;
  pattern: BoardBackgroundPattern;
}

const DOMAIN_BANK: CategoryKeywords[] = [
  {
    id: 'career-business',
    keywords: ['career', 'business', 'ceo', 'founder', 'startup', 'job', 'work', 'brand', 'creative', 'studio', 'promote', 'promotion', 'company', 'freelance', 'client', 'podcast'],
    backgroundColor: '#F6F0E9',
    pattern: 'grid',
    affirmations: [
      'I lead with quiet confidence, creative clarity, and magnetic purpose.',
      'My unique gifts create undeniable value, and aligned opportunities seek me out.',
      'I build meaningful work that honors both my ambition and my peace.',
      'Every project I touch grows with grace, momentum, and excellence.',
    ],
    quotes: [
      { text: 'Build a life and career you do not need a vacation from.', author: 'Lumina Editorial' },
      { text: 'Your clarity of vision is your greatest competitive advantage.', author: 'Founder Notes' },
      { text: 'Great things are built one intentional day at a time.', author: 'Studio Archive' },
    ],
    goals: [
      {
        title: 'Define and launch my signature flagship offer or role',
        steps: [
          'Write a crisp 1-page vision brief outlining my ideal impact and clients',
          'Update my portfolio or showcase with 3 standout case studies',
          'Reach out to 5 aligned collaborators or mentors this month',
        ],
      },
      {
        title: 'Establish a calm, deeply focused 4-hour morning creative block',
        steps: [
          'Block deep-work hours on calendar before checking messages',
          'Set up an inspiring desk ritual with tea and a clear daily top-3 list',
          'Review weekly wins every Friday afternoon',
        ],
      },
    ],
  },
  {
    id: 'money-freedom',
    keywords: ['money', 'wealth', 'rich', 'financial', 'freedom', 'save', 'saving', 'invest', 'income', 'passive', 'abundance', 'debt', 'net worth', 'million'],
    backgroundColor: '#F8F3EA',
    pattern: 'linen',
    affirmations: [
      'Abundance flows to me consistently, ethically, and effortlessly.',
      'I am a wise, calm steward of wealth, and my freedom fund grows every week.',
      'I welcome financial overflow while living in deep gratitude for today.',
      'Money is a supportive tool that buys me time, beauty, and generosity.',
    ],
    quotes: [
      { text: 'Wealth is the ability to fully experience life with unhurried freedom.', author: 'Henry David Thoreau' },
      { text: 'Every dollar saved and invested is a quiet vote for your future freedom.', author: 'Abundance Journal' },
      { text: 'Do not chase money — build value and let abundance meet you there.', author: 'Lumina Notes' },
    ],
    goals: [
      {
        title: 'Build a 6-month freedom reserve and automate weekly investing',
        steps: [
          'Calculate my true monthly freedom number and target reserve',
          'Set up automatic recurring transfers on every payday',
          'Audit unused subscriptions and redirect those funds into savings',
        ],
      },
      {
        title: 'Create a second stream of aligned creative or passive income',
        steps: [
          'List 3 skills or digital assets people regularly ask me for',
          'Package one simple digital product or retainer offer in 30 days',
          'Track monthly revenue milestones visually on my vision board',
        ],
      },
    ],
  },
  {
    id: 'health-fitness',
    keywords: ['health', 'fitness', 'workout', 'pilates', 'yoga', 'run', 'gym', 'body', 'strong', 'wellness', 'matcha', 'sleep', 'eat', 'glow', 'that girl', 'skin'],
    backgroundColor: '#FCF4F6',
    pattern: 'dots',
    affirmations: [
      'My body is strong, radiant, and deeply nourished by how I care for it.',
      'Movement is a joyful celebration of my energy, never a punishment.',
      'I choose vitality, restorative sleep, and gentle consistency every day.',
      'Every healthy ritual I keep deepens my self-respect and glow.',
    ],
    quotes: [
      { text: 'Take care of your body; it is the sacred home you live in every day.', author: 'Wellness Studio' },
      { text: 'Discipline is simply remembering what you want most for yourself.', author: 'That Girl Notes' },
      { text: 'Small, loving habits practiced daily transform your entire energy.', author: 'Lumina Wellness' },
    ],
    goals: [
      {
        title: 'Complete 4 joyful Pilates, yoga, or strength sessions every week',
        steps: [
          'Pre-book or schedule 4 movement sessions every Sunday evening',
          'Pair workouts with an uplifting playlist and cute activewear',
          'Track streaks gently without all-or-nothing perfectionism',
        ],
      },
      {
        title: 'Establish a glowing 30-minute morning hydration & sunlight routine',
        steps: [
          'Drink 500ml water or warm lemon water before caffeine',
          'Step outside for 10 minutes of natural morning light',
          'Prepare a nourishing protein-rich breakfast or matcha bowl',
        ],
      },
    ],
  },
  {
    id: 'love-relationships',
    keywords: ['love', 'relationship', 'partner', 'marriage', 'romance', 'friends', 'friendship', 'family', 'soulmate', 'date', 'connection', 'heart'],
    backgroundColor: '#FDF1F4',
    pattern: 'dots',
    affirmations: [
      'I give and receive warm, loyal, emotionally safe love effortlessly.',
      'I am surrounded by people who celebrate my growth and feel like sunshine.',
      'My heart is open, grounded, and magnetic to genuine connection.',
      'I nurture meaningful relationships with presence, honesty, and tenderness.',
    ],
    quotes: [
      { text: 'Where there is love, patience, and presence, life blooms.', author: 'Poetry Archive' },
      { text: 'You attract the warmth and authenticity you embody.', author: 'Heart Notes' },
      { text: 'The best moments in life are the quiet ones shared with people you adore.', author: 'Lumina Studio' },
    ],
    goals: [
      {
        title: 'Host one phone-free dinner or coffee ritual with loved ones weekly',
        steps: [
          'Pick a standing evening or Sunday brunch ritual',
          'Create a cozy table setting with candles and a warm playlist',
          'Ask thoughtful questions that spark deeper conversation',
        ],
      },
      {
        title: 'Practice clear boundaries and heartfelt appreciation daily',
        steps: [
          'Send one genuine voice note or gratitude text every few days',
          'Communicate needs kindly and directly when they arise',
        ],
      },
    ],
  },
  {
    id: 'travel-adventure',
    keywords: ['travel', 'trip', 'vacation', 'paris', 'italy', 'amalfi', 'japan', 'kyoto', 'beach', 'ocean', 'europe', 'flight', 'passport', 'explore', 'retreat', 'adventure'],
    backgroundColor: '#F1F6FA',
    pattern: 'aurora',
    affirmations: [
      'The world welcomes me with breathtaking beauty, safety, and unforgettable adventures.',
      'I create space and resources for slow, soul-stirring journeys across the globe.',
      'Every journey expands my perspective, creativity, and sense of wonder.',
    ],
    quotes: [
      { text: 'Collect golden hours, ocean breezes, and stories — not clutter.', author: 'Wanderlust Journal' },
      { text: 'Travel makes one modest; you see what a luminous world awaits you.', author: 'Gustave Flaubert' },
      { text: 'Leave room in your calendar for wonder and unfamiliar horizons.', author: 'Lumina Travel' },
    ],
    goals: [
      {
        title: 'Plan and book my dream 2027 coastal or cultural escape',
        steps: [
          'Choose 1 dream destination and ideal travel window',
          'Open a dedicated Travel Jar and automate $250/month toward it',
          'Save 5 boutique stays, cafés, and sunrise spots to my itinerary',
        ],
      },
      {
        title: 'Take one restorative weekend micro-adventure every quarter',
        steps: [
          'Pick 4 nearby scenic towns, spas, or nature cabins for the year',
          'Block the dates on my calendar 2 months in advance',
        ],
      },
    ],
  },
  {
    id: 'dream-home',
    keywords: ['home', 'house', 'apartment', 'interior', 'room', 'decor', 'minimalist', 'space', 'sanctuary', 'kitchen', 'bedroom', 'studio', 'move'],
    backgroundColor: '#F8F2EA',
    pattern: 'linen',
    affirmations: [
      'My home is a sunlit sanctuary of calm, beauty, warmth, and inspiration.',
      'Every corner of my space reflects peace, intention, and who I am becoming.',
      'I welcome abundance into a serene, welcoming home I truly love.',
    ],
    quotes: [
      { text: 'Your home should tell the story of who you are and hold what you love.', author: 'Nate Berkus' },
      { text: 'Clear space creates a clear, unhurried mind.', author: 'Sanctuary Notes' },
    ],
    goals: [
      {
        title: 'Curate a serene, clutter-free studio & reading corner at home',
        steps: [
          'Declutter 1 drawer or shelf every weekend until only loved items remain',
          'Add soft warm lighting, linen textures, and fresh eucalyptus',
          'Create a cozy morning ritual spot with zero digital clutter',
        ],
      },
    ],
  },
  {
    id: 'personal-growth',
    keywords: ['growth', 'habit', 'confident', 'confidence', 'mindset', 'journal', 'discipline', 'better', 'dream', 'life', 'evolve', 'routine', 'calm', 'balance'],
    backgroundColor: '#F7F4FC',
    pattern: 'dots',
    affirmations: [
      'I am gently and courageously evolving into the most radiant version of myself.',
      'My confidence grows each time I keep a small promise to myself.',
      'I release comparison and honor my own sacred pace.',
    ],
    quotes: [
      { text: 'Become the person your future self will thank with a full heart.', author: 'Lumina Notes' },
      { text: 'Consistency in quiet moments creates effortless magic in public ones.', author: 'Studio Archive' },
    ],
    goals: [
      {
        title: 'Keep a 15-minute morning journaling & intention-setting ritual',
        steps: [
          'Place a favorite notebook and pen next to my morning beverage',
          'Write 3 gratitudes and 1 priority intention before checking feeds',
          'Reflect on monthly growth at the end of every month',
        ],
      },
    ],
  },
  {
    id: 'spirituality',
    keywords: ['spirit', 'spiritual', 'manifest', 'manifestation', '11:11', 'universe', 'moon', 'meditate', 'meditation', 'peace', 'intuition', 'gratitude', 'angel', 'crystal', 'align'],
    backgroundColor: '#F4EFFA',
    pattern: 'aurora',
    affirmations: [
      'I am deeply aligned with divine timing; what is meant for me cannot miss me.',
      'I trust my intuition, release control, and move through life in quiet grace.',
      'Gratitude magnifies every blessing already flowing into my life.',
    ],
    quotes: [
      { text: 'What you seek is already seeking you.', author: 'Rumi' },
      { text: 'When you align your energy with peace, miracles become ordinary.', author: '11:11 Journal' },
    ],
    goals: [
      {
        title: 'Practice 10 minutes of daily breathwork, stillness & gratitude',
        steps: [
          'Set a gentle morning or evening chime for 10 quiet minutes',
          'Visualize one dream already fulfilled with heartfelt gratitude',
        ],
      },
    ],
  },
  {
    id: 'education',
    keywords: ['learn', 'study', 'education', 'degree', 'book', 'read', 'reading', 'language', 'skill', 'course', 'master', 'certification', 'university', 'write'],
    backgroundColor: '#F2F4F8',
    pattern: 'grid',
    affirmations: [
      'My mind is curious, focused, and endlessly capable of mastering new skills.',
      'Every book I read and skill I practice expands my world and freedom.',
    ],
    quotes: [
      { text: 'Live as if you will learn forever; curiosity keeps the soul luminous.', author: 'Lumina Library' },
      { text: 'An investment in knowledge always pays the highest joy and interest.', author: 'Benjamin Franklin' },
    ],
    goals: [
      {
        title: 'Read 2 inspiring books a month and complete one signature course',
        steps: [
          'Read 15 pages every evening before sleep instead of scrolling',
          'Pick 1 skill or language and practice 20 minutes 4x a week',
          'Capture favorite takeaways inside a personal commonplace journal',
        ],
      },
    ],
  },
  {
    id: 'lifestyle-luxury',
    keywords: ['luxury', 'lifestyle', 'aesthetic', 'slow', 'silk', 'paris', 'champagne', 'elegant', 'elevate', 'soft life', 'vanity', 'wardrobe', 'spa'],
    backgroundColor: '#FAF4EC',
    pattern: 'editorial-stripes',
    affirmations: [
      'I welcome slow luxury, refined beauty, and effortless ease into my everyday life.',
      'I deserve beauty, rest, and celebration in both small moments and grand milestones.',
    ],
    quotes: [
      { text: 'Luxury is ease, beauty, time, and peace of mind.', author: 'Lumina Editorial' },
      { text: 'Make everyday rituals feel like a quiet celebration.', author: 'Slow Living' },
    ],
    goals: [
      {
        title: 'Curate an unhurried Sunday self-care, flower & creative reset ritual',
        steps: [
          'Pick up fresh seasonal blooms every Sunday morning',
          'Spend 1 hour on skincare, tea, and organizing the week gently',
        ],
      },
    ],
  },
];

export function detectCategoriesFromPrompt(prompt: string, fallbackCategory?: GoalCategoryId): GoalCategoryId[] {
  const lower = prompt.toLowerCase();
  const scored = DOMAIN_BANK.map((domain) => {
    let score = 0;
    for (const kw of domain.keywords) {
      if (lower.includes(kw)) score += kw.includes(' ') ? 3 : 2;
    }
    if (fallbackCategory && domain.id === fallbackCategory) score += 1;
    return { id: domain.id, score };
  })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return fallbackCategory ? [fallbackCategory, 'personal-growth'] : ['personal-growth', 'lifestyle-luxury'];
  }
  return scored.slice(0, 3).map((s) => s.id);
}

function personalizeSnippet(templateText: string, prompt: string): string {
  const cleaned = prompt.trim();
  if (!cleaned) return templateText;
  return templateText;
}

export function generateAffirmations(prompt: string, category?: GoalCategoryId, count = 4): string[] {
  const cats = detectCategoriesFromPrompt(prompt, category);
  const pool: string[] = [];
  for (const c of cats) {
    const domain = DOMAIN_BANK.find((d) => d.id === c);
    if (domain) pool.push(...domain.affirmations);
  }
  if (prompt.trim().length > 4) {
    const cleanDream = prompt.trim().replace(/^(i want to|my dream is to|help me|i wish to)\s+/i, '');
    pool.unshift(
      `I am worthy of and ready for ${cleanDream.charAt(0).toLowerCase() + cleanDream.slice(1).replace(/\.$/, '')}.`
    );
  }
  const unique = Array.from(new Set(pool));
  return unique.slice(0, count);
}

export function generateQuotes(prompt: string, category?: GoalCategoryId, count = 3) {
  const cats = detectCategoriesFromPrompt(prompt, category);
  const pool: Array<{ text: string; author: string }> = [];
  for (const c of cats) {
    const domain = DOMAIN_BANK.find((d) => d.id === c);
    if (domain) pool.push(...domain.quotes);
  }
  return pool.slice(0, count);
}

export function suggestGoals(prompt: string, category?: GoalCategoryId) {
  const cats = detectCategoriesFromPrompt(prompt, category);
  const results: Array<{ title: string; category: GoalCategoryId; steps: string[] }> = [];

  for (const c of cats) {
    const domain = DOMAIN_BANK.find((d) => d.id === c);
    if (domain) {
      for (const g of domain.goals) {
        results.push({ title: g.title, category: c, steps: g.steps });
      }
    }
  }
  return results.slice(0, 4);
}

export function recommendImages(prompt: string, category?: GoalCategoryId, limit = 6) {
  const lower = prompt.toLowerCase();
  const cats = detectCategoriesFromPrompt(prompt, category);

  const scored = CURATED_IMAGES.map((img) => {
    let score = 0;
    if (cats.includes(img.category)) score += 3;
    if (category && img.category === category) score += 2;
    for (const tag of img.tags) {
      if (lower.includes(tag)) score += 4;
    }
    if (lower && img.title.toLowerCase().includes(lower)) score += 3;
    return { img, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.img);

  return scored;
}

export function actionizeVagueDream(vagueDream: string, category?: GoalCategoryId) {
  const cleaned = vagueDream.trim().replace(/\.$/, '');
  const cats = detectCategoriesFromPrompt(cleaned, category);
  const primaryCat = cats[0] || 'personal-growth';
  const meta = CATEGORY_MAP[primaryCat];
  const domain = DOMAIN_BANK.find((d) => d.id === primaryCat);

  const focusPhrase = cleaned.replace(/^(i want to|i'd like to|i wish to|become|be|get|have)\s+/i, '');
  const smartGoalTitle = focusPhrase
    ? `Make measurable progress toward: ${focusPhrase.charAt(0).toUpperCase() + focusPhrase.slice(1)}`
    : domain?.goals[0]?.title || meta.sampleGoal;

  const specificSteps = [
    `Clarify your 90-day milestone for "${focusPhrase || meta.label}" and write why it matters`,
    domain?.goals[0]?.steps[0] || `Schedule two 30-minute focus blocks each week dedicated to ${meta.shortLabel.toLowerCase()}`,
    domain?.goals[0]?.steps[1] || `Track one small weekly win inside your Lumina Goal Checklist`,
    `Celebrate your 30-day momentum and refine your next milestone`,
  ];

  return {
    originalDream: vagueDream,
    category: primaryCat,
    categoryLabel: meta.label,
    smartGoal: smartGoalTitle,
    affirmation: domain?.affirmations[0] || meta.sampleAffirmation,
    actionSteps: specificSteps,
    timeframeSuggestion: '90-Day Focus Milestone',
  };
}

export function generateVisionBoardTheme(prompt: string, category?: GoalCategoryId): AIThemeResult {
  const cats = detectCategoriesFromPrompt(prompt, category);
  const primary = cats[0] || 'personal-growth';
  const primaryDomain = DOMAIN_BANK.find((d) => d.id === primary) || DOMAIN_BANK[0];
  const meta = CATEGORY_MAP[primary];

  const cleanTitle = prompt.trim()
    ? prompt
        .trim()
        .replace(/^(create a|make a|build a|i want a|vision board for)\s+/i, '')
        .slice(0, 44)
    : `${meta.shortLabel} Dream Vision`;

  const formattedTitle = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);
  const images = recommendImages(prompt, primary, 4);

  return {
    title: formattedTitle,
    description: `Curated AI moodboard blending ${cats.map((c) => CATEGORY_MAP[c].shortLabel).join(', ')} intentions.`,
    backgroundColor: primaryDomain.backgroundColor,
    backgroundPattern: primaryDomain.pattern,
    categoryFocus: primary,
    quotes: generateQuotes(prompt, primary, 2),
    affirmations: generateAffirmations(prompt, primary, 3),
    goals: suggestGoals(prompt, primary).slice(0, 3),
    imageIds: images.map((i) => i.id),
  };
}

export function getDailyInspiration() {
  const now = new Date();
  const dayIndex = Math.floor(now.getTime() / (1000 * 60 * 60 * 24));

  const allAffirmations = DOMAIN_BANK.flatMap((d) =>
    d.affirmations.map((text) => ({ text, category: d.id }))
  );
  const allQuotes = DOMAIN_BANK.flatMap((d) =>
    d.quotes.map((q) => ({ ...q, category: d.id }))
  );

  return {
    affirmation: allAffirmations[dayIndex % allAffirmations.length],
    quote: allQuotes[dayIndex % allQuotes.length],
    allAffirmations,
    allQuotes,
  };
}

export type AIProvider = 'openai' | 'gemini' | 'local';

export interface AIProviderStatus {
  provider: AIProvider;
  model: string | null;
  openaiConfigured: boolean;
  geminiConfigured: boolean;
}

const ALLOWED_BG_COLORS = new Set(['#FAF5EE', '#FFF7F8', '#F4EFFA', '#F1F6FA']);
const ALLOWED_PATTERNS = new Set<BoardBackgroundPattern>(['dots', 'grid', 'linen', 'aurora']);
const ALLOWED_CATEGORY_IDS = new Set<GoalCategoryId>(GOAL_CATEGORIES.map((c) => c.id));

export function getAIProviderStatus(): AIProviderStatus {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiModel = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';

  if (openaiKey) {
    return {
      provider: 'openai',
      model: openaiModel,
      openaiConfigured: true,
      geminiConfigured: Boolean(geminiKey),
    };
  }
  if (geminiKey) {
    return {
      provider: 'gemini',
      model: 'gemini-2.0-flash',
      openaiConfigured: false,
      geminiConfigured: true,
    };
  }
  return {
    provider: 'local',
    model: null,
    openaiConfigured: false,
    geminiConfigured: false,
  };
}

function sanitizeTheme(
  parsed: Partial<AIThemeResult>,
  fallback: AIThemeResult
): AIThemeResult {
  const categoryFocus =
    parsed.categoryFocus && ALLOWED_CATEGORY_IDS.has(parsed.categoryFocus)
      ? parsed.categoryFocus
      : fallback.categoryFocus;

  const backgroundColor =
    parsed.backgroundColor && ALLOWED_BG_COLORS.has(parsed.backgroundColor)
      ? parsed.backgroundColor
      : fallback.backgroundColor;

  const backgroundPattern =
    parsed.backgroundPattern && ALLOWED_PATTERNS.has(parsed.backgroundPattern)
      ? parsed.backgroundPattern
      : fallback.backgroundPattern;

  const quotes =
    Array.isArray(parsed.quotes) && parsed.quotes.length > 0
      ? parsed.quotes
          .filter((q) => q && typeof q.text === 'string' && q.text.trim())
          .slice(0, 3)
          .map((q) => ({
            text: q.text.trim(),
            author: typeof q.author === 'string' && q.author.trim() ? q.author.trim() : 'Lumina AI',
          }))
      : fallback.quotes;

  const affirmations =
    Array.isArray(parsed.affirmations) && parsed.affirmations.length > 0
      ? parsed.affirmations
          .filter((a): a is string => typeof a === 'string' && Boolean(a.trim()))
          .slice(0, 4)
          .map((a) => a.trim())
      : fallback.affirmations;

  const goals =
    Array.isArray(parsed.goals) && parsed.goals.length > 0
      ? parsed.goals
          .filter((g) => g && typeof g.title === 'string' && g.title.trim())
          .slice(0, 4)
          .map((g) => ({
            title: g.title.trim(),
            category:
              g.category && ALLOWED_CATEGORY_IDS.has(g.category) ? g.category : categoryFocus,
            steps: Array.isArray(g.steps)
              ? g.steps.filter((s): s is string => typeof s === 'string' && Boolean(s.trim())).slice(0, 4)
              : [],
          }))
      : fallback.goals;

  return {
    title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim().slice(0, 60) : fallback.title,
    description:
      typeof parsed.description === 'string' && parsed.description.trim()
        ? parsed.description.trim().slice(0, 180)
        : fallback.description,
    backgroundColor,
    backgroundPattern,
    categoryFocus,
    quotes: quotes.length > 0 ? quotes : fallback.quotes,
    affirmations: affirmations.length > 0 ? affirmations : fallback.affirmations,
    goals: goals.length > 0 ? goals : fallback.goals,
    imageIds: fallback.imageIds,
  };
}

function buildThemeSchemaPrompt(prompt: string, category?: GoalCategoryId): string {
  return `Generate an aesthetic vision board theme for: "${prompt}". Category hint: ${
    category || 'auto'
  }. Return ONLY valid JSON matching this exact schema:
{
  "title": "Short evocative board title (2-5 words)",
  "description": "One warm, inspiring sentence describing the moodboard",
  "backgroundColor": "#FAF5EE" | "#FFF7F8" | "#F4EFFA" | "#F1F6FA",
  "backgroundPattern": "dots" | "grid" | "linen" | "aurora",
  "categoryFocus": "${GOAL_CATEGORIES.map((c) => c.id).join('" | "')}",
  "quotes": [{ "text": "Short motivational quote", "author": "Author or Lumina" }],
  "affirmations": ["Present-tense personal affirmation 1", "Affirmation 2", "Affirmation 3"],
  "goals": [{ "title": "Specific inspiring goal", "category": "${GOAL_CATEGORIES.map((c) => c.id).join('" | "')}", "steps": ["Concrete step 1", "Concrete step 2"] }]
}`;
}

export async function generateThemeWithMeta(
  prompt: string,
  category?: GoalCategoryId
): Promise<{ theme: AIThemeResult; provider: AIProvider; model: string | null }> {
  const fallback = generateVisionBoardTheme(prompt, category);
  const schemaPrompt = buildThemeSchemaPrompt(prompt, category);

  // 1. OpenAI GPT integration (preferred when OPENAI_API_KEY is configured)
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const openaiModel = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
  if (openaiKey) {
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          model: openaiModel,
          temperature: 0.8,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'You are Lumina Studio, an aesthetic vision board curator and gentle life coach. Always respond with clean, valid JSON only.',
            },
            {
              role: 'user',
              content: schemaPrompt,
            },
          ],
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = data.choices?.[0]?.message?.content || '';
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]) as Partial<AIThemeResult>;
          return {
            theme: sanitizeTheme(parsed, fallback),
            provider: 'openai',
            model: openaiModel,
          };
        }
      } else {
        console.warn(`[AI] OpenAI request failed with HTTP ${resp.status}; falling back.`);
      }
    } catch (err) {
      console.warn('[AI] OpenAI request error; falling back:', err instanceof Error ? err.message : err);
    }
  }

  // 2. Optional Gemini API fallback if GEMINI_API_KEY is configured
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({
            contents: [{ parts: [{ text: schemaPrompt }] }],
          }),
        }
      );
      if (resp.ok) {
        const data = (await resp.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]) as Partial<AIThemeResult>;
          return {
            theme: sanitizeTheme(parsed, fallback),
            provider: 'gemini',
            model: 'gemini-2.0-flash',
          };
        }
      } else {
        console.warn(`[AI] Gemini request failed with HTTP ${resp.status}; falling back.`);
      }
    } catch (err) {
      console.warn('[AI] Gemini request error; falling back:', err instanceof Error ? err.message : err);
    }
  }

  return {
    theme: fallback,
    provider: 'local',
    model: null,
  };
}

export async function generateWithOptionalLLM(
  prompt: string,
  category?: GoalCategoryId
): Promise<AIThemeResult> {
  const { theme } = await generateThemeWithMeta(prompt, category);
  return theme;
}
