import type { GoalCategoryId } from '../types';

export interface GoalCategoryMeta {
  id: GoalCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  bgSoft: string;
  borderSoft: string;
  sampleAffirmation: string;
  sampleGoal: string;
}

export const GOAL_CATEGORIES: GoalCategoryMeta[] = [
  {
    id: 'career-business',
    label: 'Career & Business',
    shortLabel: 'Career',
    description: 'Creative leadership, meaningful work, and aligned opportunities.',
    color: '#7C5A46',
    bgSoft: '#F6ECE4',
    borderSoft: '#E3CDBD',
    sampleAffirmation: 'My creativity and leadership naturally attract aligned opportunities and impact.',
    sampleGoal: 'Launch a signature project that excites me and serves my ideal audience',
  },
  {
    id: 'money-freedom',
    label: 'Money & Freedom',
    shortLabel: 'Wealth',
    description: 'Abundance, calm savings rituals, and financial independence.',
    color: '#5C7659',
    bgSoft: '#EAF2E8',
    borderSoft: '#CBE0C7',
    sampleAffirmation: 'Money flows to me effortlessly and supports a peaceful, generous life.',
    sampleGoal: 'Build a $15,000 freedom fund through automated monthly transfers',
  },
  {
    id: 'health-fitness',
    label: 'Health & Wellness',
    shortLabel: 'Wellness',
    description: 'Mindful movement, glowing energy, nourishing food, and deep rest.',
    color: '#4F7A6D',
    bgSoft: '#E6F2EE',
    borderSoft: '#C2DDD4',
    sampleAffirmation: 'I honor my body with gentle strength, joyful movement, and restorative rest.',
    sampleGoal: 'Move my body with Pilates, walks, or strength training 4 times a week',
  },
  {
    id: 'love-relationships',
    label: 'Love & Relationships',
    shortLabel: 'Love',
    description: 'Warm friendships, deep connection, and supportive community.',
    color: '#B55D76',
    bgSoft: '#FCECEF',
    borderSoft: '#F0CBD5',
    sampleAffirmation: 'I am surrounded by reciprocal love, warmth, and honest connection.',
    sampleGoal: 'Host a cozy monthly dinner evening with the people I adore',
  },
  {
    id: 'travel-adventure',
    label: 'Travel & Adventure',
    shortLabel: 'Travel',
    description: 'Coastal escapes, slow mornings abroad, and unforgettable memories.',
    color: '#4B7497',
    bgSoft: '#E7F0F8',
    borderSoft: '#C4D9EC',
    sampleAffirmation: 'The world welcomes me with beauty, wonder, and effortless journeys.',
    sampleGoal: 'Plan a slow-travel coastal getaway with sunlit café mornings',
  },
  {
    id: 'dream-home',
    label: 'Dream Home',
    shortLabel: 'Home',
    description: 'Sunlit rooms, warm linen textures, fresh flowers, and serene corners.',
    color: '#8C6A50',
    bgSoft: '#F5EDE6',
    borderSoft: '#E0CFC0',
    sampleAffirmation: 'My home is a soft, inspiring sanctuary filled with light and calm.',
    sampleGoal: 'Refresh my reading nook with warm lighting, linen curtains, and greenery',
  },
  {
    id: 'personal-growth',
    label: 'Personal Growth',
    shortLabel: 'Growth',
    description: 'Quiet confidence, intentional habits, and becoming your favorite self.',
    color: '#7B5EA7',
    bgSoft: '#F1EBF9',
    borderSoft: '#D7C8EC',
    sampleAffirmation: 'I am evolving with grace, clarity, and deep trust in my own timing.',
    sampleGoal: 'Read 12 inspiring books and journal 10 minutes each morning',
  },
  {
    id: 'spirituality',
    label: 'Spirituality & Peace',
    shortLabel: 'Mindset',
    description: 'Gratitude rituals, 11:11 intentions, stillness, and inner alignment.',
    color: '#6E5A9E',
    bgSoft: '#EFEBF8',
    borderSoft: '#D3C9E8',
    sampleAffirmation: 'I trust the quiet wisdom guiding every chapter of my unfolding life.',
    sampleGoal: 'Practice a 10-minute morning gratitude and intention-setting ritual',
  },
  {
    id: 'education',
    label: 'Learning & Skills',
    shortLabel: 'Learning',
    description: 'Mastering crafts, staying curious, and expanding creative fluency.',
    color: '#526B8A',
    bgSoft: '#E9EFF6',
    borderSoft: '#C7D6E8',
    sampleAffirmation: 'Every day I grow wiser, sharper, and more confident in my craft.',
    sampleGoal: 'Complete a creative course and build one portfolio piece every quarter',
  },
  {
    id: 'lifestyle-luxury',
    label: 'Lifestyle & Luxury',
    shortLabel: 'Luxury',
    description: 'Elevated daily rituals, timeless style, and savoring small pleasures.',
    color: '#9A6372',
    bgSoft: '#F9ECEF',
    borderSoft: '#E6C9D1',
    sampleAffirmation: 'I deserve beauty, ease, and unhurried joy in my everyday rituals.',
    sampleGoal: 'Romanticize Sunday mornings with fresh flowers, matcha, and slow music',
  },
];

export const CATEGORY_MAP: Record<GoalCategoryId, GoalCategoryMeta> = GOAL_CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<GoalCategoryId, GoalCategoryMeta>
);
