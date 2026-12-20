export interface StickerDefinition {
  id: string;
  label: string;
  defaultWidth: number;
  defaultHeight: number;
  svg: string;
}

export const STICKERS: StickerDefinition[] = [
  {
    id: 'washi-blush',
    label: 'Blush Washi Tape',
    defaultWidth: 160,
    defaultHeight: 40,
    svg: `<svg viewBox="0 0 180 44" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
      <path d="M6 6L174 3L171 38L3 41L6 6Z" fill="#F4C7D2" fill-opacity="0.82"/>
      <path d="M22 6L16 40M48 5L42 40M74 5L68 39M100 4L94 39M126 4L120 38M152 3L146 38" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="4 4"/>
    </svg>`,
  },
  {
    id: 'washi-sage',
    label: 'Sage Washi Tape',
    defaultWidth: 160,
    defaultHeight: 40,
    svg: `<svg viewBox="0 0 180 44" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
      <path d="M4 5L176 7L173 39L7 37L4 5Z" fill="#BFD3BC" fill-opacity="0.85"/>
      <circle cx="30" cy="22" r="3" fill="#FFFFFF" fill-opacity="0.6"/>
      <circle cx="65" cy="18" r="2.5" fill="#FFFFFF" fill-opacity="0.6"/>
      <circle cx="102" cy="24" r="3" fill="#FFFFFF" fill-opacity="0.6"/>
      <circle cx="140" cy="19" r="2.5" fill="#FFFFFF" fill-opacity="0.6"/>
    </svg>`,
  },
  {
    id: 'wax-seal-rose',
    label: 'Rose Wax Seal',
    defaultWidth: 84,
    defaultHeight: 84,
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
      <path d="M50 8C60 6 70 12 78 19C86 27 94 38 92 50C90 62 84 74 74 82C64 90 52 94 40 90C28 86 15 79 11 66C7 53 8 38 16 26C24 14 39 10 50 8Z" fill="#D9839B"/>
      <circle cx="50" cy="50" r="29" fill="#E397AC" stroke="#C56D86" stroke-width="2"/>
      <path d="M50 32L53.5 44.5L66 48L53.5 51.5L50 64L46.5 51.5L34 48L46.5 44.5L50 32Z" fill="#FFF7F8" fill-opacity="0.9"/>
    </svg>`,
  },
  {
    id: 'stamp-1111',
    label: '11:11 Angel Stamp',
    defaultWidth: 112,
    defaultHeight: 112,
    svg: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
      <circle cx="60" cy="60" r="52" stroke="#8C6D9E" stroke-width="2.5" stroke-dasharray="6 4" fill="#F6F1FA" fill-opacity="0.88"/>
      <circle cx="60" cy="60" r="43" stroke="#8C6D9E" stroke-width="1"/>
      <text x="60" y="65" text-anchor="middle" fill="#6D4F80" font-family="Georgia, serif" font-size="25" font-weight="700" letter-spacing="2">11:11</text>
      <text x="60" y="83" text-anchor="middle" fill="#8C6D9E" font-family="sans-serif" font-size="8.5" font-weight="600" letter-spacing="2.2">ALIGNED</text>
      <path d="M60 24L62 30L68 32L62 34L60 40L58 34L52 32L58 30L60 24Z" fill="#AA8CE5"/>
    </svg>`,
  },
  {
    id: 'sparkles-gold',
    label: 'Golden Sparkles',
    defaultWidth: 96,
    defaultHeight: 96,
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
      <path d="M46 10L52 38L80 44L52 50L46 78L40 50L12 44L40 38L46 10Z" fill="#E8BE7A"/>
      <path d="M78 14L81 24L91 27L81 30L78 40L75 30L65 27L75 24L78 14Z" fill="#F2D399"/>
      <path d="M22 66L24.5 74L32.5 76.5L24.5 79L22 87L19.5 79L11.5 76.5L19.5 74L22 66Z" fill="#E39BB0"/>
    </svg>`,
  },
  {
    id: 'botanical-sprig',
    label: 'Botanical Sprig',
    defaultWidth: 100,
    defaultHeight: 130,
    svg: `<svg viewBox="0 0 100 130" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
      <path d="M48 122C47 88 50 56 54 14" stroke="#6C8468" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M51 34C38 30 30 22 28 12C40 14 48 22 51 34Z" fill="#A9C2A6"/>
      <path d="M52 46C65 40 73 32 76 21C64 23 55 33 52 46Z" fill="#90AF8C"/>
      <path d="M49 62C34 57 24 49 20 38C34 40 44 49 49 62Z" fill="#90AF8C"/>
      <path d="M50 76C66 71 77 61 81 49C67 52 56 62 50 76Z" fill="#A9C2A6"/>
      <path d="M48 94C34 90 25 82 22 72C34 74 43 82 48 94Z" fill="#B9CFB6"/>
    </svg>`,
  },
  {
    id: 'postage-dream',
    label: 'Dream Postage Stamp',
    defaultWidth: 110,
    defaultHeight: 130,
    svg: `<svg viewBox="0 0 110 130" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
      <rect x="6" y="6" width="98" height="118" rx="4" fill="#FFFDF9" stroke="#C9B39E" stroke-width="3" stroke-dasharray="6 5"/>
      <rect x="16" y="16" width="78" height="72" rx="4" fill="#F9E3EA"/>
      <circle cx="55" cy="48" r="18" fill="#F2B2C2"/>
      <path d="M16 74Q40 58 56 70T94 64V88H16V74Z" fill="#C7D7C4"/>
      <text x="55" y="106" text-anchor="middle" fill="#6E5649" font-family="Georgia, serif" font-size="11" letter-spacing="2">DREAM BIG</text>
      <text x="55" y="117" text-anchor="middle" fill="#9C8272" font-family="sans-serif" font-size="7" letter-spacing="1.8">AIR MAIL • 2027</text>
    </svg>`,
  },
  {
    id: 'heart-doodle',
    label: 'Blush Heart Doodle',
    defaultWidth: 82,
    defaultHeight: 82,
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
      <path d="M50 82C26 65 14 50 14 34C14 22 23 14 34 14C41 14 47 18 50 24C53 18 59 14 66 14C77 14 86 22 86 34C86 50 74 65 50 82Z" fill="#F2B2C2" fill-opacity="0.78" stroke="#D1748D" stroke-width="2.5"/>
    </svg>`,
  },
];

export const STICKER_MAP: Record<string, StickerDefinition> = STICKERS.reduce(
  (acc, st) => {
    acc[st.id] = st;
    return acc;
  },
  {} as Record<string, StickerDefinition>
);
