import crypto from 'node:crypto';
import { Router } from 'express';
import { db } from './db';
import {
  type AuthedRequest,
  loginDemoUser,
  loginUser,
  registerUser,
  requireAuth,
} from './auth';
import {
  actionizeVagueDream,
  generateAffirmations,
  generateQuotes,
  generateThemeWithMeta,
  getAIProviderStatus,
  getDailyInspiration,
  recommendImages,
  suggestGoals,
} from './ai';
import { CURATED_IMAGES } from '../src/data/curatedImages';
import { TEMPLATE_MAP } from '../src/data/templates';
import type { BoardData, BoardElement, GoalCategoryId, GoalRecord } from '../src/types';

export const apiRouter = Router();

function rowToBoard(row: Record<string, unknown>): BoardData {
  let elements: BoardElement[] = [];
  try {
    elements = JSON.parse(String(row.elements_json || '[]')) as BoardElement[];
  } catch {
    elements = [];
  }
  return {
    id: String(row.id),
    userId: String(row.user_id),
    title: String(row.title),
    description: row.description ? String(row.description) : '',
    timeframe: (row.timeframe as BoardData['timeframe']) || 'yearly',
    periodLabel: String(row.period_label || '2027'),
    categoryFocus: (row.category_focus as GoalCategoryId | undefined) || undefined,
    templateId: row.template_id ? String(row.template_id) : undefined,
    backgroundColor: String(row.background_color || '#FAF5EE'),
    backgroundPattern: (row.background_pattern as BoardData['backgroundPattern']) || 'dots',
    aspectRatio: (row.aspect_ratio as BoardData['aspectRatio']) || 'landscape',
    elements,
    shareId: String(row.share_id),
    isPublic: Boolean(row.is_public),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function rowToGoal(row: Record<string, unknown>): GoalRecord {
  let actionSteps: string[] = [];
  try {
    actionSteps = JSON.parse(String(row.action_steps_json || '[]')) as string[];
  } catch {
    actionSteps = [];
  }
  return {
    id: String(row.id),
    userId: String(row.user_id),
    boardId: row.board_id ? String(row.board_id) : null,
    title: String(row.title),
    category: (row.category as GoalCategoryId) || 'personal-growth',
    completed: Boolean(row.completed),
    actionSteps,
    targetDate: row.target_date ? String(row.target_date) : undefined,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'lumina-vision-studio', time: new Date().toISOString() });
});

// --- Auth ---
apiRouter.post('/auth/register', (req, res) => {
  try {
    const { name, email, password } = req.body as {
      name?: string;
      email?: string;
      password?: string;
    };
    const result = registerUser(name || '', email || '', password || '');
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Registration failed.' });
  }
});

apiRouter.post('/auth/login', (req, res) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };
    const result = loginUser(email || '', password || '');
    res.json(result);
  } catch (err) {
    res.status(401).json({ error: err instanceof Error ? err.message : 'Login failed.' });
  }
});

apiRouter.post('/auth/demo', (_req, res) => {
  try {
    const result = loginDemoUser();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Demo login failed.' });
  }
});

apiRouter.get('/auth/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: req.user });
});

// --- Boards ---
apiRouter.get('/boards', requireAuth, (req: AuthedRequest, res) => {
  const rows = db
    .prepare('SELECT * FROM boards WHERE user_id = ? ORDER BY updated_at DESC')
    .all(req.user!.id) as Record<string, unknown>[];
  res.json({ boards: rows.map(rowToBoard) });
});

apiRouter.get('/boards/:id', requireAuth, (req: AuthedRequest, res) => {
  const boardId = String(req.params.id);
  const row = db
    .prepare('SELECT * FROM boards WHERE id = ? AND user_id = ?')
    .get(boardId, req.user!.id) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'Vision board not found.' });
    return;
  }
  res.json({ board: rowToBoard(row) });
});

apiRouter.post('/boards', requireAuth, (req: AuthedRequest, res) => {
  const body = req.body as Partial<BoardData> & { templateId?: string };
  const now = new Date().toISOString();
  const id = `brd_${crypto.randomUUID().slice(0, 12)}`;
  const shareId = `shr_${crypto.randomBytes(5).toString('hex')}`;

  const tpl = body.templateId ? TEMPLATE_MAP[body.templateId] : undefined;
  const elements: BoardElement[] = body.elements
    ? body.elements
    : tpl
      ? tpl.elements.map((el) => ({ ...el, id: `el_${crypto.randomUUID().slice(0, 10)}` }))
      : [];

  const title = (body.title || tpl?.name || 'Untitled Vision Board').trim();
  const description = body.description ?? tpl?.description ?? '';
  const timeframe = body.timeframe || 'yearly';
  const periodLabel = body.periodLabel || (timeframe === 'monthly' ? 'December 2026' : '2027');
  const categoryFocus = body.categoryFocus || tpl?.categoryFocus || 'personal-growth';
  const backgroundColor = body.backgroundColor || tpl?.backgroundColor || '#FAF5EE';
  const backgroundPattern = body.backgroundPattern || tpl?.backgroundPattern || 'dots';
  const aspectRatio = body.aspectRatio || 'landscape';

  db.prepare(`
    INSERT INTO boards (
      id, user_id, title, description, timeframe, period_label, category_focus,
      template_id, background_color, background_pattern, aspect_ratio,
      elements_json, share_id, is_public, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `).run(
    id,
    req.user!.id,
    title,
    description,
    timeframe,
    periodLabel,
    categoryFocus,
    tpl?.id ?? body.templateId ?? null,
    backgroundColor,
    backgroundPattern,
    aspectRatio,
    JSON.stringify(elements),
    shareId,
    now,
    now
  );

  // Sync any goal elements from template into the user's Goal Tracker
  const insertGoal = db.prepare(`
    INSERT INTO goals (
      id, user_id, board_id, title, category, completed, action_steps_json, target_date, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, '[]', NULL, ?, ?)
  `);
  for (const el of elements) {
    if (el.type === 'goal' && el.text?.trim()) {
      insertGoal.run(
        `gol_${crypto.randomUUID().slice(0, 10)}`,
        req.user!.id,
        id,
        el.text.trim(),
        el.category || categoryFocus,
        el.completed ? 1 : 0,
        now,
        now
      );
    }
  }

  const created = db.prepare('SELECT * FROM boards WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({ board: rowToBoard(created) });
});

apiRouter.put('/boards/:id', requireAuth, (req: AuthedRequest, res) => {
  const boardId = String(req.params.id);
  const existing = db
    .prepare('SELECT * FROM boards WHERE id = ? AND user_id = ?')
    .get(boardId, req.user!.id) as Record<string, unknown> | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Vision board not found.' });
    return;
  }

  const body = req.body as Partial<BoardData>;
  const now = new Date().toISOString();

  const updatedTitle = body.title !== undefined ? body.title.trim() || 'Untitled Vision Board' : String(existing.title);
  const updatedDescription = body.description !== undefined ? body.description : String(existing.description || '');
  const updatedTimeframe = body.timeframe ?? String(existing.timeframe);
  const updatedPeriod = body.periodLabel ?? String(existing.period_label);
  const updatedCategory = body.categoryFocus ?? (existing.category_focus ? String(existing.category_focus) : null);
  const updatedBg = body.backgroundColor ?? String(existing.background_color);
  const updatedPattern = body.backgroundPattern ?? String(existing.background_pattern);
  const updatedAspect = body.aspectRatio ?? String(existing.aspect_ratio);
  const updatedElements =
    body.elements !== undefined ? JSON.stringify(body.elements) : String(existing.elements_json);
  const updatedPublic = body.isPublic !== undefined ? (body.isPublic ? 1 : 0) : Number(existing.is_public);

  db.prepare(`
    UPDATE boards SET
      title = ?, description = ?, timeframe = ?, period_label = ?,
      category_focus = ?, background_color = ?, background_pattern = ?,
      aspect_ratio = ?, elements_json = ?, is_public = ?, updated_at = ?
    WHERE id = ? AND user_id = ?
  `).run(
    updatedTitle,
    updatedDescription,
    updatedTimeframe,
    updatedPeriod,
    updatedCategory,
    updatedBg,
    updatedPattern,
    updatedAspect,
    updatedElements,
    updatedPublic,
    now,
    boardId,
    req.user!.id
  );

  const updated = db.prepare('SELECT * FROM boards WHERE id = ?').get(boardId) as Record<string, unknown>;
  res.json({ board: rowToBoard(updated) });
});

apiRouter.post('/boards/:id/duplicate', requireAuth, (req: AuthedRequest, res) => {
  const boardId = String(req.params.id);
  const existing = db
    .prepare('SELECT * FROM boards WHERE id = ? AND user_id = ?')
    .get(boardId, req.user!.id) as Record<string, unknown> | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Vision board not found.' });
    return;
  }

  const now = new Date().toISOString();
  const newId = `brd_${crypto.randomUUID().slice(0, 12)}`;
  const shareId = `shr_${crypto.randomBytes(5).toString('hex')}`;

  db.prepare(`
    INSERT INTO boards (
      id, user_id, title, description, timeframe, period_label, category_focus,
      template_id, background_color, background_pattern, aspect_ratio,
      elements_json, share_id, is_public, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `).run(
    newId,
    req.user!.id,
    `${String(existing.title)} (Copy)`,
    String(existing.description || ''),
    String(existing.timeframe),
    String(existing.period_label),
    existing.category_focus ? String(existing.category_focus) : null,
    existing.template_id ? String(existing.template_id) : null,
    String(existing.background_color),
    String(existing.background_pattern),
    String(existing.aspect_ratio),
    String(existing.elements_json),
    shareId,
    now,
    now
  );

  const created = db.prepare('SELECT * FROM boards WHERE id = ?').get(newId) as Record<string, unknown>;
  res.status(201).json({ board: rowToBoard(created) });
});

apiRouter.delete('/boards/:id', requireAuth, (req: AuthedRequest, res) => {
  const boardId = String(req.params.id);
  const result = db
    .prepare('DELETE FROM boards WHERE id = ? AND user_id = ?')
    .run(boardId, req.user!.id);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Vision board not found.' });
    return;
  }
  res.json({ deleted: true, id: boardId });
});

// --- Public Sharing ---
apiRouter.get('/share/:shareId', (req, res) => {
  const shareId = String(req.params.shareId);
  const row = db
    .prepare('SELECT b.*, u.name as owner_name FROM boards b JOIN users u ON b.user_id = u.id WHERE b.share_id = ?')
    .get(shareId) as Record<string, unknown> | undefined;

  if (!row || !row.is_public) {
    res.status(404).json({ error: 'Shared vision board not found or private.' });
    return;
  }

  res.json({
    board: rowToBoard(row),
    ownerName: String(row.owner_name || 'Lumina Creator'),
  });
});

apiRouter.post('/share/:shareId/remix', requireAuth, (req: AuthedRequest, res) => {
  const shareParam = String(req.params.shareId);
  const row = db
    .prepare('SELECT * FROM boards WHERE share_id = ? AND is_public = 1')
    .get(shareParam) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Shared vision board not found.' });
    return;
  }

  const now = new Date().toISOString();
  const newId = `brd_${crypto.randomUUID().slice(0, 12)}`;
  const shareId = `shr_${crypto.randomBytes(5).toString('hex')}`;

  db.prepare(`
    INSERT INTO boards (
      id, user_id, title, description, timeframe, period_label, category_focus,
      template_id, background_color, background_pattern, aspect_ratio,
      elements_json, share_id, is_public, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `).run(
    newId,
    req.user!.id,
    `${String(row.title)} (Remix)`,
    String(row.description || ''),
    String(row.timeframe),
    String(row.period_label),
    row.category_focus ? String(row.category_focus) : null,
    row.template_id ? String(row.template_id) : null,
    String(row.background_color),
    String(row.background_pattern),
    String(row.aspect_ratio),
    String(row.elements_json),
    shareId,
    now,
    now
  );

  const created = db.prepare('SELECT * FROM boards WHERE id = ?').get(newId) as Record<string, unknown>;
  res.status(201).json({ board: rowToBoard(created) });
});

// --- Goals ---
apiRouter.get('/goals', requireAuth, (req: AuthedRequest, res) => {
  const rows = db
    .prepare('SELECT * FROM goals WHERE user_id = ? ORDER BY completed ASC, created_at DESC')
    .all(req.user!.id) as Record<string, unknown>[];
  res.json({ goals: rows.map(rowToGoal) });
});

apiRouter.post('/goals', requireAuth, (req: AuthedRequest, res) => {
  const body = req.body as Partial<GoalRecord>;
  if (!body.title?.trim()) {
    res.status(400).json({ error: 'Goal title is required.' });
    return;
  }
  const now = new Date().toISOString();
  const id = `gol_${crypto.randomUUID().slice(0, 10)}`;

  db.prepare(`
    INSERT INTO goals (
      id, user_id, board_id, title, category, completed, action_steps_json, target_date, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.user!.id,
    body.boardId || null,
    body.title.trim(),
    body.category || 'personal-growth',
    body.completed ? 1 : 0,
    JSON.stringify(body.actionSteps || []),
    body.targetDate || null,
    now,
    now
  );

  const created = db.prepare('SELECT * FROM goals WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({ goal: rowToGoal(created) });
});

apiRouter.patch('/goals/:id', requireAuth, (req: AuthedRequest, res) => {
  const goalId = String(req.params.id);
  const existing = db
    .prepare('SELECT * FROM goals WHERE id = ? AND user_id = ?')
    .get(goalId, req.user!.id) as Record<string, unknown> | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Goal not found.' });
    return;
  }

  const body = req.body as Partial<GoalRecord>;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE goals SET
      title = ?, category = ?, completed = ?, action_steps_json = ?, target_date = ?, updated_at = ?
    WHERE id = ? AND user_id = ?
  `).run(
    body.title !== undefined ? body.title.trim() : String(existing.title),
    body.category ?? String(existing.category),
    body.completed !== undefined ? (body.completed ? 1 : 0) : Number(existing.completed),
    body.actionSteps !== undefined ? JSON.stringify(body.actionSteps) : String(existing.action_steps_json),
    body.targetDate !== undefined ? body.targetDate : existing.target_date ? String(existing.target_date) : null,
    now,
    goalId,
    req.user!.id
  );

  const updated = db.prepare('SELECT * FROM goals WHERE id = ?').get(goalId) as Record<string, unknown>;
  res.json({ goal: rowToGoal(updated) });
});

apiRouter.delete('/goals/:id', requireAuth, (req: AuthedRequest, res) => {
  const goalId = String(req.params.id);
  const result = db
    .prepare('DELETE FROM goals WHERE id = ? AND user_id = ?')
    .run(goalId, req.user!.id);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Goal not found.' });
    return;
  }
  res.json({ deleted: true, id: goalId });
});

// --- Curated Image Search ---
apiRouter.get('/images/search', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim();

  let results = CURATED_IMAGES;
  if (category && category !== 'all') {
    results = results.filter((img) => img.category === category);
  }
  if (q) {
    results = results.filter(
      (img) =>
        img.title.toLowerCase().includes(q) ||
        img.tags.some((t) => t.toLowerCase().includes(q)) ||
        img.category.toLowerCase().includes(q)
    );
  }
  res.json({ images: results });
});

// --- CORS Image Proxy for external pasted URLs ---
apiRouter.get('/image-proxy', async (req, res) => {
  const targetUrl = String(req.query.url || '');
  try {
    const parsed = new URL(targetUrl);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      res.status(400).json({ error: 'Invalid protocol' });
      return;
    }
    const upstream = await fetch(parsed.toString(), { signal: AbortSignal.timeout(8000) });
    if (!upstream.ok) {
      res.status(502).json({ error: 'Could not fetch remote image' });
      return;
    }
    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) {
      res.status(400).json({ error: 'URL did not return an image' });
      return;
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', contentType);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(buf);
  } catch {
    res.status(502).json({ error: 'Failed to proxy image' });
  }
});

// --- AI Assistant Endpoints ---
apiRouter.post('/ai/affirmations', (req, res) => {
  const { prompt = '', category, count = 4 } = req.body as {
    prompt?: string;
    category?: GoalCategoryId;
    count?: number;
  };
  res.json({ affirmations: generateAffirmations(prompt, category, count) });
});

apiRouter.post('/ai/goals', (req, res) => {
  const { prompt = '', category } = req.body as {
    prompt?: string;
    category?: GoalCategoryId;
  };
  res.json({ goals: suggestGoals(prompt, category) });
});

apiRouter.post('/ai/images', (req, res) => {
  const { prompt = '', category, limit = 6 } = req.body as {
    prompt?: string;
    category?: GoalCategoryId;
    limit?: number;
  };
  res.json({ images: recommendImages(prompt, category, limit) });
});

apiRouter.post('/ai/quotes', (req, res) => {
  const { prompt = '', category, count = 3 } = req.body as {
    prompt?: string;
    category?: GoalCategoryId;
    count?: number;
  };
  res.json({ quotes: generateQuotes(prompt, category, count) });
});

apiRouter.post('/ai/actionize', (req, res) => {
  const { dream = '', category } = req.body as {
    dream?: string;
    category?: GoalCategoryId;
  };
  if (!dream.trim()) {
    res.status(400).json({ error: 'Please share a dream or wish to turn into actionable steps.' });
    return;
  }
  res.json(actionizeVagueDream(dream, category));
});

apiRouter.get('/ai/status', (_req, res) => {
  res.json(getAIProviderStatus());
});

apiRouter.post('/ai/theme', async (req, res) => {
  const { prompt = '', category } = req.body as {
    prompt?: string;
    category?: GoalCategoryId;
  };
  const result = await generateThemeWithMeta(prompt, category);
  res.json(result);
});

apiRouter.get('/ai/daily', (_req, res) => {
  res.json(getDailyInspiration());
});
