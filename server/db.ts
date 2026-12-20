import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { TEMPLATES } from '../src/data/templates';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'lumina.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    avatar_color TEXT NOT NULL DEFAULT '#E38BA2',
    is_guest INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS boards (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    timeframe TEXT NOT NULL DEFAULT 'yearly',
    period_label TEXT NOT NULL DEFAULT '2027',
    category_focus TEXT,
    template_id TEXT,
    background_color TEXT NOT NULL DEFAULT '#FAF5EE',
    background_pattern TEXT NOT NULL DEFAULT 'dots',
    aspect_ratio TEXT NOT NULL DEFAULT 'landscape',
    elements_json TEXT NOT NULL DEFAULT '[]',
    share_id TEXT UNIQUE NOT NULL,
    is_public INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS goals (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    board_id TEXT,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'personal-growth',
    completed INTEGER NOT NULL DEFAULT 0,
    action_steps_json TEXT NOT NULL DEFAULT '[]',
    target_date TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE SET NULL
  );
`);

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function seedInitialDataForUser(userId: string) {
  const now = new Date().toISOString();
  const existingBoards = db
    .prepare('SELECT COUNT(*) as cnt FROM boards WHERE user_id = ?')
    .get(userId) as { cnt: number };

  if (existingBoards.cnt > 0) return;

  const dreamTemplate = TEMPLATES[0];
  const wellnessTemplate = TEMPLATES[1];

  const board1Id = `brd_${crypto.randomUUID().slice(0, 12)}`;
  const board2Id = `brd_${crypto.randomUUID().slice(0, 12)}`;

  const insertBoard = db.prepare(`
    INSERT INTO boards (
      id, user_id, title, description, timeframe, period_label, category_focus,
      template_id, background_color, background_pattern, aspect_ratio,
      elements_json, share_id, is_public, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);

  const addIds = (elements: typeof dreamTemplate.elements) =>
    elements.map((el) => ({ ...el, id: `el_${crypto.randomUUID().slice(0, 10)}` }));

  insertBoard.run(
    board1Id,
    userId,
    '2027 Dream Life Vision',
    'A balanced, sun-drenched vision for abundance, travel, and calm creativity.',
    'yearly',
    '2027',
    dreamTemplate.categoryFocus,
    dreamTemplate.id,
    dreamTemplate.backgroundColor,
    dreamTemplate.backgroundPattern,
    'landscape',
    JSON.stringify(addIds(dreamTemplate.elements)),
    `shr_${crypto.randomBytes(5).toString('hex')}`,
    now,
    now
  );

  insertBoard.run(
    board2Id,
    userId,
    'December Glow & Rituals',
    'Monthly habits, Pilates mornings, matcha rituals, and quiet winter calm.',
    'monthly',
    'December 2026',
    wellnessTemplate.categoryFocus,
    wellnessTemplate.id,
    wellnessTemplate.backgroundColor,
    wellnessTemplate.backgroundPattern,
    'landscape',
    JSON.stringify(addIds(wellnessTemplate.elements)),
    `shr_${crypto.randomBytes(5).toString('hex')}`,
    now,
    now
  );

  const insertGoal = db.prepare(`
    INSERT INTO goals (
      id, user_id, board_id, title, category, completed, action_steps_json, target_date, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const starterGoals = [
    {
      boardId: board1Id,
      title: 'Build a $15,000 freedom & travel reserve',
      category: 'money-freedom',
      completed: 0,
      steps: [
        'Open a dedicated high-yield savings bucket named Freedom Fund',
        'Automate a $625 transfer every payday',
        'Review monthly subscriptions and redirect $150/mo',
      ],
      targetDate: '2027-08-01',
    },
    {
      boardId: board1Id,
      title: 'Plan a 10-day Amalfi Coast & Paris creative retreat',
      category: 'travel-adventure',
      completed: 0,
      steps: [
        'Research boutique coastal stays for September',
        'Book flights using accumulated travel rewards',
        'Build a slow-travel itinerary with morning café walks',
      ],
      targetDate: '2027-09-15',
    },
    {
      boardId: board2Id,
      title: 'Complete 4 mindful Pilates or strength sessions weekly',
      category: 'health-fitness',
      completed: 1,
      steps: [
        'Schedule Mon/Wed/Fri morning movement blocks on calendar',
        'Prepare workout outfit the night before',
      ],
      targetDate: '2026-12-31',
    },
    {
      boardId: board1Id,
      title: 'Curate a sunlit minimalist home office & reading nook',
      category: 'dream-home',
      completed: 1,
      steps: [
        'Declutter desk and add warm linen curtains',
        'Bring in eucalyptus vase and soft ambient lamp',
      ],
      targetDate: '2027-02-01',
    },
    {
      boardId: board1Id,
      title: 'Launch flagship creative studio offer with 5 dream clients',
      category: 'career-business',
      completed: 0,
      steps: [
        'Outline signature offer & pricing tiers',
        'Publish 3 portfolio case studies',
        'Reach out to 10 aligned brands with tailored proposals',
      ],
      targetDate: '2027-05-01',
    },
    {
      boardId: board2Id,
      title: 'Journal 3 gratitudes & 11:11 intention every morning',
      category: 'spirituality',
      completed: 0,
      steps: [
        'Keep linen notebook beside morning tea/matcha station',
        'Spend 10 quiet minutes before opening phone notifications',
      ],
      targetDate: '2026-12-31',
    },
  ];

  for (const g of starterGoals) {
    insertGoal.run(
      `gol_${crypto.randomUUID().slice(0, 10)}`,
      userId,
      g.boardId,
      g.title,
      g.category,
      g.completed,
      JSON.stringify(g.steps),
      g.targetDate,
      now,
      now
    );
  }
}

// Seed default demo account if it does not exist
const demoEmail = 'demo@luminastudio.app';
const existingDemo = db.prepare('SELECT id FROM users WHERE email = ?').get(demoEmail) as
  | { id: string }
  | undefined;

if (!existingDemo) {
  const demoId = 'usr_demo_lumina';
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, avatar_color, is_guest, created_at)
    VALUES (?, ?, ?, ?, ?, 0, ?)
  `).run(demoId, 'Aria Vance', demoEmail, hashPassword('lumina2027'), '#E38BA2', now);
  seedInitialDataForUser(demoId);
}
