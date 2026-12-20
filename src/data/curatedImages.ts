import type { CuratedImage, GoalCategoryId } from '../types';

function makeArtwork(
  c1: string,
  c2: string,
  c3: string,
  accent: string,
  label: string,
  motif: 'sun' | 'arch' | 'waves' | 'spark' | 'botanical' | 'rings' | 'horizon' | 'book'
): string {
  const motifs: Record<typeof motif, string> = {
    sun: `
      <circle cx="200" cy="145" r="78" fill="${c3}" fill-opacity="0.9"/>
      <circle cx="200" cy="145" r="108" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5" fill="none"/>
      <path d="M0 240 Q100 198 200 226 T400 218 V320 H0 Z" fill="${accent}" fill-opacity="0.28"/>
      <path d="M0 264 Q120 232 230 258 T400 246 V320 H0 Z" fill="${accent}" fill-opacity="0.48"/>
    `,
    arch: `
      <rect x="85" y="42" width="230" height="238" rx="115" fill="${c3}" fill-opacity="0.88"/>
      <rect x="115" y="72" width="170" height="208" rx="85" stroke="${accent}" stroke-opacity="0.45" stroke-width="2" fill="none"/>
      <circle cx="200" cy="148" r="34" fill="${accent}" fill-opacity="0.45"/>
      <path d="M85 232 H315 V280 H85 Z" fill="${accent}" fill-opacity="0.2"/>
    `,
    waves: `
      <circle cx="300" cy="86" r="42" fill="${c3}" fill-opacity="0.92"/>
      <path d="M0 185 Q90 140 180 182 T360 175 L400 188 V320 H0 Z" fill="${c3}" fill-opacity="0.55"/>
      <path d="M0 222 Q110 184 220 220 T400 210 V320 H0 Z" fill="${accent}" fill-opacity="0.36"/>
      <path d="M0 258 Q100 236 200 256 T400 248 V320 H0 Z" fill="${accent}" fill-opacity="0.58"/>
    `,
    spark: `
      <circle cx="200" cy="150" r="95" fill="${c3}" fill-opacity="0.55"/>
      <path d="M200 44 L216 126 L298 142 L216 158 L200 240 L184 158 L102 142 L184 126 Z" fill="${accent}" fill-opacity="0.72"/>
      <path d="M300 76 L306 98 L328 104 L306 110 L300 132 L294 110 L272 104 L294 98 Z" fill="#FFFFFF" fill-opacity="0.8"/>
      <path d="M108 188 L113 206 L131 211 L113 216 L108 234 L103 216 L85 211 L103 206 Z" fill="#FFFFFF" fill-opacity="0.75"/>
    `,
    botanical: `
      <circle cx="200" cy="152" r="102" fill="${c3}" fill-opacity="0.58"/>
      <path d="M196 266 C198 205 202 140 206 58" stroke="${accent}" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M203 110 C158 96 136 74 130 48 C166 56 190 78 203 110 Z" fill="${accent}" fill-opacity="0.62"/>
      <path d="M201 142 C248 124 274 96 282 68 C242 78 216 106 201 142 Z" fill="${accent}" fill-opacity="0.5"/>
      <path d="M199 186 C148 170 120 144 112 114 C154 124 182 150 199 186 Z" fill="${accent}" fill-opacity="0.52"/>
      <path d="M198 218 C246 202 274 176 282 146 C240 156 214 182 198 218 Z" fill="${accent}" fill-opacity="0.68"/>
    `,
    rings: `
      <circle cx="158" cy="154" r="78" fill="${c3}" fill-opacity="0.7"/>
      <circle cx="242" cy="154" r="78" stroke="${accent}" stroke-opacity="0.72" stroke-width="3" fill="${accent}" fill-opacity="0.18"/>
      <circle cx="200" cy="112" r="52" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2" fill="none"/>
    `,
    horizon: `
      <ellipse cx="200" cy="168" rx="135" ry="62" fill="${c3}" fill-opacity="0.65"/>
      <circle cx="200" cy="148" r="54" fill="#FFFFFF" fill-opacity="0.55"/>
      <line x1="40" y1="205" x2="360" y2="205" stroke="${accent}" stroke-opacity="0.6" stroke-width="2"/>
      <line x1="88" y1="224" x2="312" y2="224" stroke="${accent}" stroke-opacity="0.38" stroke-width="2"/>
      <line x1="132" y1="242" x2="268" y2="242" stroke="${accent}" stroke-opacity="0.25" stroke-width="2"/>
    `,
    book: `
      <rect x="86" y="72" width="114" height="168" rx="10" fill="${c3}" fill-opacity="0.92"/>
      <rect x="200" y="72" width="114" height="168" rx="10" fill="#FFFFFF" fill-opacity="0.82"/>
      <line x1="200" y1="72" x2="200" y2="240" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
      <line x1="110" y1="118" x2="176" y2="118" stroke="${accent}" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round"/>
      <line x1="110" y1="142" x2="168" y2="142" stroke="${accent}" stroke-opacity="0.3" stroke-width="3" stroke-linecap="round"/>
      <line x1="224" y1="118" x2="288" y2="118" stroke="${accent}" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round"/>
      <line x1="224" y1="142" x2="276" y2="142" stroke="${accent}" stroke-opacity="0.3" stroke-width="3" stroke-linecap="round"/>
    `,
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="320" fill="url(#bg)"/>
    ${motifs[motif]}
    <text x="200" y="294" text-anchor="middle" fill="#3D312C" fill-opacity="0.72" font-family="Georgia, serif" font-size="15" font-style="italic" letter-spacing="1.2">${label}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

interface RawImageSpec {
  id: string;
  title: string;
  category: GoalCategoryId;
  tags: string[];
  palette: [string, string, string, string];
  label: string;
  motif: 'sun' | 'arch' | 'waves' | 'spark' | 'botanical' | 'rings' | 'horizon' | 'book';
  aspect: 'portrait' | 'landscape' | 'square';
}

const RAW_IMAGES: RawImageSpec[] = [
  // Career & Business
  {
    id: 'img-career-studio',
    title: 'Sunlit Creative Studio',
    category: 'career-business',
    tags: ['studio', 'workspace', 'ceo', 'career', 'focus', 'creative'],
    palette: ['#F7ECE2', '#E8D1BE', '#FFF7EE', '#9A6F52'],
    label: 'dream studio',
    motif: 'arch',
    aspect: 'landscape',
  },
  {
    id: 'img-career-launch',
    title: 'Bold Launch Energy',
    category: 'career-business',
    tags: ['business', 'leadership', 'launch', 'brand', 'success'],
    palette: ['#F3E8DE', '#DFC7B6', '#F8DFD4', '#7C5A46'],
    label: 'lead with grace',
    motif: 'spark',
    aspect: 'square',
  },
  // Money & Freedom
  {
    id: 'img-money-abundance',
    title: 'Calm Abundance Horizon',
    category: 'money-freedom',
    tags: ['wealth', 'money', 'freedom', 'abundance', 'savings'],
    palette: ['#EBF2E8', '#CFE0CB', '#F7FBF5', '#5C7659'],
    label: 'financial peace',
    motif: 'horizon',
    aspect: 'landscape',
  },
  {
    id: 'img-money-freedom',
    title: 'Golden Freedom Reserve',
    category: 'money-freedom',
    tags: ['prosperity', 'investing', 'wealth', 'golden', 'ease'],
    palette: ['#F7F1E2', '#E9DBB8', '#FFFBF0', '#A4824E'],
    label: 'overflowing ease',
    motif: 'rings',
    aspect: 'square',
  },
  // Health & Wellness
  {
    id: 'img-wellness-pilates',
    title: 'Morning Matcha & Pilates',
    category: 'health-fitness',
    tags: ['pilates', 'wellness', 'matcha', 'morning', 'health', 'routine'],
    palette: ['#E9F2EC', '#C8DCCE', '#F8FCF8', '#5B7F69'],
    label: 'slow wellness',
    motif: 'botanical',
    aspect: 'portrait',
  },
  {
    id: 'img-wellness-glow',
    title: 'Radiant Rest & Vitality',
    category: 'health-fitness',
    tags: ['fitness', 'strength', 'glow', 'self-care', 'balance'],
    palette: ['#F1F5EC', '#D6E2CB', '#FCFDF8', '#6B8562'],
    label: 'strong & serene',
    motif: 'sun',
    aspect: 'square',
  },
  // Love & Relationships
  {
    id: 'img-love-warmth',
    title: 'Soft Romance & Warmth',
    category: 'love-relationships',
    tags: ['love', 'romance', 'warmth', 'connection', 'heart'],
    palette: ['#FCECEF', '#F2CBD5', '#FFF7F9', '#C06B84'],
    label: 'deep connection',
    motif: 'rings',
    aspect: 'square',
  },
  {
    id: 'img-love-dinner',
    title: 'Candlelit Friendships',
    category: 'love-relationships',
    tags: ['friends', 'community', 'kindness', 'joy', 'dinner'],
    palette: ['#FAECE6', '#F1CFD1', '#FFF8F4', '#B56E78'],
    label: 'chosen circle',
    motif: 'sun',
    aspect: 'landscape',
  },
  // Travel & Adventure
  {
    id: 'img-travel-amalfi',
    title: 'Amalfi Coastal Morning',
    category: 'travel-adventure',
    tags: ['travel', 'coast', 'amalfi', 'ocean', 'summer', 'vacation'],
    palette: ['#E8F1F8', '#C3DAEC', '#F9F2E1', '#4E7B9E'],
    label: 'coastal escape',
    motif: 'waves',
    aspect: 'landscape',
  },
  {
    id: 'img-travel-paris',
    title: 'Parisian Café Balcony',
    category: 'travel-adventure',
    tags: ['paris', 'europe', 'cafe', 'adventure', 'passport'],
    palette: ['#F2EDF6', '#D8CEE5', '#FFF7F2', '#7E6A99'],
    label: 'paris mornings',
    motif: 'arch',
    aspect: 'portrait',
  },
  // Dream Home
  {
    id: 'img-home-sanctuary',
    title: 'Linen & Sunlight Corner',
    category: 'dream-home',
    tags: ['home', 'interior', 'minimal', 'linen', 'sanctuary', 'cozy'],
    palette: ['#F6EFE7', '#E3D5C5', '#FFFDF8', '#8C6E58'],
    label: 'warm sanctuary',
    motif: 'arch',
    aspect: 'landscape',
  },
  {
    id: 'img-home-garden',
    title: 'Eucalyptus & Morning Light',
    category: 'dream-home',
    tags: ['plants', 'decor', 'calm', 'kitchen', 'flowers'],
    palette: ['#F2F0E8', '#DCE0D1', '#FDFAF4', '#728067'],
    label: 'quiet mornings',
    motif: 'botanical',
    aspect: 'portrait',
  },
  // Personal Growth
  {
    id: 'img-growth-journal',
    title: 'Linen Journal & Tea',
    category: 'personal-growth',
    tags: ['journal', 'reading', 'habits', 'growth', 'mindset', 'books'],
    palette: ['#F3EDF9', '#DCD0EC', '#FCF9FF', '#7B5EA7'],
    label: 'daily pages',
    motif: 'book',
    aspect: 'square',
  },
  {
    id: 'img-growth-becoming',
    title: 'Becoming Her',
    category: 'personal-growth',
    tags: ['confidence', 'growth', 'evolution', 'clarity', 'era'],
    palette: ['#F7EDF5', '#E6CCE0', '#FFF9FC', '#9A6388'],
    label: 'next chapter',
    motif: 'horizon',
    aspect: 'landscape',
  },
  // Spirituality & Peace
  {
    id: 'img-spirit-1111',
    title: '11:11 Celestial Calm',
    category: 'spirituality',
    tags: ['manifestation', '11:11', 'spirituality', 'alignment', 'stars', 'angel'],
    palette: ['#EFEBF8', '#D3C7EC', '#FAF7FF', '#7459A8'],
    label: 'divine timing',
    motif: 'spark',
    aspect: 'square',
  },
  {
    id: 'img-spirit-peace',
    title: 'Golden Stillness',
    category: 'spirituality',
    tags: ['meditation', 'peace', 'gratitude', 'calm', 'breathe'],
    palette: ['#F8F1E7', '#E7D4C9', '#FFFBF5', '#A17C6A'],
    label: 'inner stillness',
    motif: 'sun',
    aspect: 'landscape',
  },
  // Education & Learning
  {
    id: 'img-edu-library',
    title: 'Soft Study & Notes',
    category: 'education',
    tags: ['study', 'learning', 'books', 'course', 'education', 'library'],
    palette: ['#ECF1F7', '#CCD7E6', '#F8FAFD', '#536D8E'],
    label: 'curious mind',
    motif: 'book',
    aspect: 'landscape',
  },
  {
    id: 'img-edu-craft',
    title: 'Creative Mastery',
    category: 'education',
    tags: ['skills', 'art', 'mastery', 'writing', 'focus'],
    palette: ['#F1EFF6', '#D5D1E4', '#FAF9FD', '#645F8B'],
    label: 'lifelong learner',
    motif: 'spark',
    aspect: 'square',
  },
  // Lifestyle & Luxury
  {
    id: 'img-luxury-soft',
    title: 'Elevated Morning Ritual',
    category: 'lifestyle-luxury',
    tags: ['luxury', 'aesthetic', 'soft life', 'silk', 'perfume', 'champagne'],
    palette: ['#FAF0F2', '#EED3DA', '#FFF9FA', '#9E6676'],
    label: 'soft luxury',
    motif: 'arch',
    aspect: 'portrait',
  },
  {
    id: 'img-luxury-sunset',
    title: 'Golden Hour Terrace',
    category: 'lifestyle-luxury',
    tags: ['lifestyle', 'sunset', 'golden hour', 'elegance', 'style'],
    palette: ['#FBF0E4', '#EED0BA', '#FFF9F2', '#A87158'],
    label: 'golden hour',
    motif: 'horizon',
    aspect: 'landscape',
  },
];

export const CURATED_IMAGES: CuratedImage[] = RAW_IMAGES.map((item) => ({
  id: item.id,
  title: item.title,
  category: item.category,
  tags: item.tags,
  palette: item.palette,
  src: makeArtwork(
    item.palette[0],
    item.palette[1],
    item.palette[2],
    item.palette[3],
    item.label,
    item.motif
  ),
  aspect: item.aspect,
}));

export const CURATED_IMAGE_MAP: Record<string, CuratedImage> = CURATED_IMAGES.reduce(
  (acc, img) => {
    acc[img.id] = img;
    return acc;
  },
  {} as Record<string, CuratedImage>
);
