export type GoalCategoryId =
  | 'career-business'
  | 'money-freedom'
  | 'health-fitness'
  | 'love-relationships'
  | 'travel-adventure'
  | 'dream-home'
  | 'personal-growth'
  | 'spirituality'
  | 'education'
  | 'lifestyle-luxury';

export type ElementType = 'image' | 'quote' | 'affirmation' | 'goal' | 'sticker' | 'text';

export type CardStyle = 'none' | 'polaroid' | 'soft-card' | 'glass' | 'taped' | 'editorial';

export type FontFamily = 'serif' | 'sans' | 'script';

export type BoardBackgroundPattern =
  | 'none'
  | 'dots'
  | 'grid'
  | 'linen'
  | 'aurora'
  | 'terrazzo'
  | 'editorial-stripes';

export type BoardTimeframe = 'monthly' | 'yearly' | 'custom';

export interface BoardElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  opacity?: number;
  locked?: boolean;
  // Content fields
  src?: string;
  caption?: string;
  text?: string;
  author?: string;
  category?: GoalCategoryId;
  completed?: boolean;
  stickerId?: string;
  // Style fields
  backgroundColor?: string;
  textColor?: string;
  fontFamily?: FontFamily;
  fontSize?: number;
  textAlign?: 'left' | 'center' | 'right';
  cardStyle?: CardStyle;
  borderRadius?: number;
}

export interface BoardData {
  id: string;
  userId: string;
  title: string;
  description?: string;
  timeframe: BoardTimeframe;
  periodLabel: string; // e.g., "December 2026" or "2027"
  categoryFocus?: GoalCategoryId;
  templateId?: string;
  backgroundColor: string;
  backgroundPattern: BoardBackgroundPattern;
  aspectRatio: 'landscape' | 'portrait' | 'square';
  elements: BoardElement[];
  shareId: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GoalRecord {
  id: string;
  userId: string;
  boardId?: string | null;
  title: string;
  category: GoalCategoryId;
  completed: boolean;
  actionSteps: string[];
  targetDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  isGuest?: boolean;
  createdAt: string;
}

export interface CuratedImage {
  id: string;
  title: string;
  category: GoalCategoryId;
  tags: string[];
  palette: string[];
  src: string;
  aspect: 'portrait' | 'landscape' | 'square';
}

export interface TemplateDefinition {
  id: string;
  name: string;
  tagline: string;
  description: string;
  categoryFocus: GoalCategoryId;
  backgroundColor: string;
  backgroundPattern: BoardBackgroundPattern;
  accentColor: string;
  previewBadge: string;
  elements: Omit<BoardElement, 'id'>[];
}

export interface AIThemeResult {
  title: string;
  description: string;
  backgroundColor: string;
  backgroundPattern: BoardBackgroundPattern;
  categoryFocus: GoalCategoryId;
  quotes: Array<{ text: string; author: string }>;
  affirmations: string[];
  goals: Array<{ title: string; category: GoalCategoryId; steps: string[] }>;
  imageIds: string[];
}
