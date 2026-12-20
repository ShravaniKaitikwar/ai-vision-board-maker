import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Copy,
  Edit3,
  Loader2,
  Plus,
  Quote,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  Target,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import type { AIThemeResult, BoardData, BoardTimeframe, GoalCategoryId } from '../types';
import { GOAL_CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { TEMPLATES } from '../data/templates';
import { CURATED_IMAGE_MAP } from '../data/curatedImages';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../utils/api';
import { ScaledBoardPreview } from './ScaledBoardPreview';

interface DashboardProps {
  onOpenBoard: (boardId: string) => void;
  onOpenGoalTracker: () => void;
  initialTemplateId?: string | null;
  onClearInitialTemplate?: () => void;
}

export function Dashboard({
  onOpenBoard,
  onOpenGoalTracker,
  initialTemplateId,
  onClearInitialTemplate,
}: DashboardProps) {
  const { user, boards, boardsLoading, refreshBoards, goals, refreshGoals, notify } = useApp();
  const [filterTimeframe, setFilterTimeframe] = useState<'all' | BoardTimeframe>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Daily Inspiration State
  const [dailyList, setDailyList] = useState<{
    affirmations: Array<{ text: string; category: string }>;
    quotes: Array<{ text: string; author: string; category: string }>;
  }>({ affirmations: [], quotes: [] });
  const [affIdx, setAffIdx] = useState(0);
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Create Board Form State
  const [newTitle, setNewTitle] = useState('');
  const [newTimeframe, setNewTimeframe] = useState<BoardTimeframe>('yearly');
  const [newPeriod, setNewPeriod] = useState('2027');
  const [newCategory, setNewCategory] = useState<GoalCategoryId>('personal-growth');
  const [createMode, setCreateMode] = useState<'template' | 'ai' | 'blank'>('template');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(TEMPLATES[0].id);
  const [aiDreamPrompt, setAiDreamPrompt] = useState('');
  const [aiStatus, setAiStatus] = useState<{
    provider: 'openai' | 'gemini' | 'local';
    model: string | null;
  } | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!createOpen) return;
    apiRequest<{ provider: 'openai' | 'gemini' | 'local'; model: string | null }>('/api/ai/status')
      .then((res) => setAiStatus(res))
      .catch(() => {});
  }, [createOpen]);

  useEffect(() => {
    apiRequest<{
      affirmation: { text: string; category: string };
      quote: { text: string; author: string; category: string };
      allAffirmations: Array<{ text: string; category: string }>;
      allQuotes: Array<{ text: string; author: string; category: string }>;
    }>('/api/ai/daily')
      .then((res) => {
        setDailyList({
          affirmations: res.allAffirmations || [res.affirmation],
          quotes: res.allQuotes || [res.quote],
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialTemplateId) {
      setCreateMode('template');
      setSelectedTemplateId(initialTemplateId);
      const tpl = TEMPLATES.find((t) => t.id === initialTemplateId);
      if (tpl) {
        setNewTitle(tpl.name);
        setNewCategory(tpl.categoryFocus);
      }
      setCreateOpen(true);
      onClearInitialTemplate?.();
    }
  }, [initialTemplateId, onClearInitialTemplate]);

  const filteredBoards = useMemo(() => {
    return boards.filter((b) => {
      if (filterTimeframe !== 'all' && b.timeframe !== filterTimeframe) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.title.toLowerCase().includes(q) ||
          b.periodLabel.toLowerCase().includes(q) ||
          (b.description || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [boards, filterTimeframe, searchQuery]);

  const completedGoals = goals.filter((g) => g.completed).length;
  const goalProgressPct = goals.length > 0 ? Math.round((completedGoals / goals.length) * 100) : 0;

  const currentAffirmation =
    dailyList.affirmations[affIdx]?.text ||
    'I trust my timing, honor my habits, and design a life filled with joy.';
  const currentQuote = dailyList.quotes[quoteIdx] || {
    text: 'Become the person your future self will thank with a full heart.',
    author: 'Lumina Studio',
  };

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      let payload: Record<string, unknown> = {
        title: newTitle.trim() || 'My Dream Vision Board',
        timeframe: newTimeframe,
        periodLabel: newPeriod.trim() || (newTimeframe === 'monthly' ? 'December 2026' : '2027'),
        categoryFocus: newCategory,
      };

      let createdNotice = 'Vision board created!';
      if (createMode === 'template') {
        payload.templateId = selectedTemplateId;
      } else if (createMode === 'ai') {
        const aiRes = await apiRequest<{
          theme: AIThemeResult;
          provider?: 'openai' | 'gemini' | 'local';
          model?: string | null;
        }>('/api/ai/theme', {
          method: 'POST',
          body: JSON.stringify({
            prompt: aiDreamPrompt.trim() || `Dream ${CATEGORY_MAP[newCategory].label} vision`,
            category: newCategory,
          }),
        });
        if (aiRes.provider === 'openai') {
          createdNotice = `Vision board created with GPT (${aiRes.model || 'gpt-4o-mini'})!`;
        } else if (aiRes.provider === 'gemini') {
          createdNotice = `Vision board created with Gemini (${aiRes.model || 'gemini-2.0-flash'})!`;
        }
        const t = aiRes.theme;
        const elements: Array<Record<string, unknown>> = [];

        // Title header
        elements.push({
          id: `el_title_${Date.now()}`,
          type: 'text',
          text: newTitle.trim() || t.title,
          x: 60,
          y: 44,
          width: 460,
          height: 92,
          rotation: 0,
          zIndex: 4,
          fontFamily: 'serif',
          fontSize: 34,
          textAlign: 'left',
          textColor: '#3D312C',
          cardStyle: 'none',
        });

        // AI-recommended images
        t.imageIds.slice(0, 3).forEach((imgId, idx) => {
          const imgObj = CURATED_IMAGE_MAP[imgId];
          if (!imgObj) return;
          const positions = [
            { x: 58, y: 156, w: 250, h: 310, r: -2 },
            { x: 350, y: 156, w: 255, h: 310, r: 1.5 },
            { x: 745, y: 50, w: 250, h: 300, r: -1.5 },
          ];
          const p = positions[idx];
          elements.push({
            id: `el_img_${idx}_${Date.now()}`,
            type: 'image',
            src: imgObj.src,
            caption: imgObj.title,
            x: p.x,
            y: p.y,
            width: p.w,
            height: p.h,
            rotation: p.r,
            zIndex: 2,
            cardStyle: idx === 1 ? 'taped' : 'polaroid',
            borderRadius: 8,
          });
        });

        // AI Affirmation
        if (t.affirmations[0]) {
          elements.push({
            id: `el_aff_${Date.now()}`,
            type: 'affirmation',
            text: t.affirmations[0],
            x: 642,
            y: 384,
            width: 354,
            height: 155,
            rotation: 1,
            zIndex: 4,
            backgroundColor: '#FFF5F6',
            textColor: '#5A3A44',
            fontFamily: 'serif',
            fontSize: 18,
            textAlign: 'center',
            cardStyle: 'soft-card',
            borderRadius: 20,
          });
        }

        // AI Quote
        if (t.quotes[0]) {
          elements.push({
            id: `el_qt_${Date.now()}`,
            type: 'quote',
            text: t.quotes[0].text,
            author: t.quotes[0].author,
            x: 58,
            y: 495,
            width: 280,
            height: 148,
            rotation: -1,
            zIndex: 4,
            backgroundColor: '#F8F6FE',
            textColor: '#4E3F6B',
            fontFamily: 'serif',
            fontSize: 17,
            textAlign: 'center',
            cardStyle: 'glass',
            borderRadius: 20,
          });
        }

        // AI Goal
        if (t.goals[0]) {
          elements.push({
            id: `el_gol_${Date.now()}`,
            type: 'goal',
            text: t.goals[0].title,
            category: t.goals[0].category,
            completed: false,
            x: 364,
            y: 498,
            width: 256,
            height: 138,
            rotation: 0.5,
            zIndex: 5,
            backgroundColor: '#FFFFFF',
            textColor: '#3D312C',
            fontFamily: 'sans',
            fontSize: 15,
            cardStyle: 'soft-card',
            borderRadius: 18,
          });
        }

        payload = {
          ...payload,
          title: newTitle.trim() || t.title,
          description: t.description,
          backgroundColor: t.backgroundColor,
          backgroundPattern: t.backgroundPattern,
          categoryFocus: t.categoryFocus,
          elements,
        };
      }

      const res = await apiRequest<{ board: BoardData }>('/api/boards', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await Promise.all([refreshBoards(), refreshGoals()]);
      setCreateOpen(false);
      setNewTitle('');
      setAiDreamPrompt('');
      notify(createdNotice);
      onOpenBoard(res.board.id);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create vision board', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDuplicate = async (boardId: string) => {
    try {
      await apiRequest(`/api/boards/${boardId}/duplicate`, { method: 'POST' });
      await refreshBoards();
      notify('Board duplicated to your studio');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not duplicate board', 'error');
    }
  };

  const handleDelete = async (boardId: string) => {
    try {
      await apiRequest(`/api/boards/${boardId}`, { method: 'DELETE' });
      setDeleteConfirmId(null);
      await refreshBoards();
      notify('Vision board deleted', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete board', 'error');
    }
  };

  const handleCopyShare = (shareId: string) => {
    const url = `${window.location.origin}/?share=${shareId}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    notify('Shareable board link copied to clipboard!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Studio Welcome & Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] font-semibold text-blush-400">
            Personal Vision Studio
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900 dark:text-cream-50 mt-1">
            Welcome back, {user?.name.split(' ')[0] || 'Creator'}
          </h1>
          <p className="text-sm text-espresso-700/80 dark:text-cream-200/75 mt-1">
            You have {boards.length} saved vision {boards.length === 1 ? 'board' : 'boards'} and{' '}
            {completedGoals}/{goals.length} goals achieved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onOpenGoalTracker}
            className="px-4 py-2.5 rounded-full bg-white dark:bg-white/10 border border-cream-300 dark:border-white/15 text-sm font-medium text-espresso-900 dark:text-cream-100 flex items-center gap-2 hover:shadow-soft transition-all"
          >
            <Target className="w-4 h-4 text-[#6C8468]" />
            <span>Goal Checklist ({goalProgressPct}%)</span>
          </button>

          <button
            onClick={() => {
              setCreateMode('template');
              setNewTitle('');
              setCreateOpen(true);
            }}
            className="px-5 py-2.5 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-sm font-semibold flex items-center gap-2 shadow-card hover:scale-[1.02] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Vision Board</span>
          </button>
        </div>
      </div>

      {/* Daily Inspiration + Progress Row */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Daily Affirmation Generator */}
        <div className="rounded-3xl p-6 bg-gradient-to-br from-blush-50 via-white to-cream-50 dark:from-blush-400/10 dark:via-espresso-900 dark:to-espresso-900 border border-blush-200/80 dark:border-white/10 shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-blush-400">
                <Sparkles className="w-3.5 h-3.5" /> Daily Affirmation
              </span>
              <button
                onClick={() =>
                  setAffIdx((i) => (dailyList.affirmations.length ? (i + 1) % dailyList.affirmations.length : 0))
                }
                className="p-1.5 rounded-full bg-white/80 dark:bg-white/10 hover:scale-105 transition-transform"
                title="Generate another affirmation"
              >
                <RefreshCw className="w-3.5 h-3.5 text-espresso-700 dark:text-cream-100" />
              </button>
            </div>
            <p className="font-serif italic text-lg text-espresso-900 dark:text-cream-50 leading-relaxed">
              “{currentAffirmation}”
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-espresso-700/70 dark:text-cream-200/60">
            <span>Repeat 3x slowly</span>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(currentAffirmation).catch(() => {});
                notify('Affirmation copied!');
              }}
              className="font-semibold text-espresso-900 dark:text-cream-100 hover:underline"
            >
              Copy
            </button>
          </div>
        </div>

        {/* Daily Quote */}
        <div className="rounded-3xl p-6 bg-gradient-to-br from-lavender-50 via-white to-cream-50 dark:from-lavender-400/10 dark:via-espresso-900 dark:to-espresso-900 border border-lavender-200/80 dark:border-white/10 shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-lavender-400">
                <Quote className="w-3.5 h-3.5" /> Daily Quote
              </span>
              <button
                onClick={() =>
                  setQuoteIdx((i) => (dailyList.quotes.length ? (i + 1) % dailyList.quotes.length : 0))
                }
                className="p-1.5 rounded-full bg-white/80 dark:bg-white/10 hover:scale-105 transition-transform"
                title="Next quote"
              >
                <RefreshCw className="w-3.5 h-3.5 text-espresso-700 dark:text-cream-100" />
              </button>
            </div>
            <p className="font-serif text-lg text-espresso-900 dark:text-cream-50 leading-relaxed">
              “{currentQuote.text}”
            </p>
          </div>
          <div className="mt-4 text-xs font-medium text-espresso-700/70 dark:text-cream-200/60">
            — {currentQuote.author}
          </div>
        </div>

        {/* Progress Tracker Card */}
        <div className="rounded-3xl p-6 bg-white/90 dark:bg-white/5 border border-cream-300/80 dark:border-white/10 shadow-soft flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#6C8468]">
                Goal Momentum
              </span>
              <div className="font-serif text-3xl font-semibold text-espresso-900 dark:text-cream-50 mt-1">
                {goalProgressPct}% Achieved
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-sage-50 dark:bg-sage-300/15 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-[#6C8468]" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full h-2.5 rounded-full bg-cream-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blush-300 via-lavender-300 to-[#8FB38A] transition-all duration-500"
                style={{ width: `${goalProgressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-3 text-xs text-espresso-700/75 dark:text-cream-200/70">
              <span>
                {completedGoals} of {goals.length} milestones complete
              </span>
              <button
                onClick={onOpenGoalTracker}
                className="font-semibold text-espresso-900 dark:text-cream-100 underline"
              >
                Open Tracker
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-1.5 bg-cream-100 dark:bg-white/5 p-1 rounded-full border border-cream-300/70 dark:border-white/10 self-start">
          {(['all', 'yearly', 'monthly', 'custom'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setFilterTimeframe(tf)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
                filterTimeframe === tf
                  ? 'bg-white dark:bg-espresso-800 text-espresso-900 dark:text-cream-50 shadow-sm'
                  : 'text-espresso-700/80 dark:text-cream-200/70'
              }`}
            >
              {tf === 'all' ? 'All Boards' : `${tf} Boards`}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-espresso-700/50 dark:text-cream-200/50" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search boards by title or year..."
            className="w-full pl-9 pr-4 py-2 rounded-full bg-white dark:bg-white/5 border border-cream-300/80 dark:border-white/15 text-sm outline-none focus:ring-2 focus:ring-blush-200"
          />
        </div>
      </div>

      {/* Boards Grid */}
      {boardsLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 rounded-3xl bg-cream-100 dark:bg-white/5 animate-pulse border border-cream-200 dark:border-white/10"
            />
          ))}
        </div>
      ) : filteredBoards.length === 0 ? (
        <div className="rounded-3xl p-12 text-center bg-white/80 dark:bg-white/5 border border-dashed border-cream-300 dark:border-white/15">
          <div className="w-14 h-14 rounded-2xl bg-blush-100 dark:bg-blush-400/20 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6 text-blush-400" />
          </div>
          <h3 className="font-serif text-2xl font-semibold text-espresso-900 dark:text-cream-50">
            {searchQuery || filterTimeframe !== 'all'
              ? 'No matching boards found'
              : 'Your studio canvas awaits'}
          </h3>
          <p className="text-sm text-espresso-700/75 dark:text-cream-200/70 max-w-md mx-auto mt-2">
            Start from a curated Pinterest-inspired template or let AI craft a personalized moodboard from your dreams.
          </p>
          <button
            onClick={() => setCreateOpen(true)}
            className="mt-5 px-6 py-3 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-sm font-semibold inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Your First Vision Board</span>
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBoards.map((board) => {
            const cat = board.categoryFocus ? CATEGORY_MAP[board.categoryFocus] : undefined;
            return (
              <div
                key={board.id}
                className="group rounded-3xl overflow-hidden bg-white dark:bg-espresso-900 border border-cream-300/80 dark:border-white/10 shadow-soft hover:shadow-card transition-all flex flex-col"
              >
                {/* Live Scaled Thumbnail */}
                <button
                  type="button"
                  onClick={() => onOpenBoard(board.id)}
                  className="relative w-full aspect-[11/7] overflow-hidden border-b border-cream-200 dark:border-white/10 text-left cursor-pointer"
                >
                  <ScaledBoardPreview
                    backgroundColor={board.backgroundColor}
                    backgroundPattern={board.backgroundPattern}
                    elements={board.elements}
                    idPrefix={board.id}
                  />

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-espresso-950/0 group-hover:bg-espresso-950/20 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 rounded-full bg-white/95 text-espresso-900 text-xs font-semibold shadow-card flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5" /> Open in Editor
                    </span>
                  </div>

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-semibold text-espresso-900 shadow-sm flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-blush-400" />
                      {board.periodLabel}
                    </span>
                    {cat && (
                      <span
                        className="px-2.5 py-1 rounded-full text-[10px] font-semibold shadow-sm"
                        style={{ backgroundColor: cat.bgSoft, color: cat.color }}
                      >
                        {cat.shortLabel}
                      </span>
                    )}
                  </div>
                </button>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-espresso-900 dark:text-cream-50 truncate">
                      {board.title}
                    </h3>
                    <p className="text-xs text-espresso-700/75 dark:text-cream-200/70 mt-1 line-clamp-2">
                      {board.description || `${board.elements.length} visual elements`}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-cream-200/80 dark:border-white/10 flex items-center justify-between">
                    <button
                      onClick={() => onOpenBoard(board.id)}
                      className="text-xs font-semibold text-espresso-900 dark:text-cream-100 hover:underline"
                    >
                      Edit Board
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDuplicate(board.id)}
                        className="p-2 rounded-xl hover:bg-cream-100 dark:hover:bg-white/10 text-espresso-700 dark:text-cream-200 transition-colors"
                        title="Duplicate board"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleCopyShare(board.shareId)}
                        className="p-2 rounded-xl hover:bg-cream-100 dark:hover:bg-white/10 text-espresso-700 dark:text-cream-200 transition-colors"
                        title="Copy share link"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      {deleteConfirmId === board.id ? (
                        <div className="flex items-center gap-1 ml-1">
                          <button
                            onClick={() => handleDelete(board.id)}
                            className="px-2.5 py-1 rounded-lg bg-blush-400 text-white text-[11px] font-semibold"
                          >
                            Delete
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-1 rounded-lg bg-cream-200 dark:bg-white/10 text-[11px]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(board.id)}
                          className="p-2 rounded-xl hover:bg-blush-50 dark:hover:bg-blush-400/15 text-espresso-700 dark:text-cream-200 hover:text-blush-400 transition-colors"
                          title="Delete board"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create New Board Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-950/45 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-cream-50 dark:bg-espresso-900 border border-cream-300 dark:border-white/10 shadow-float p-6 sm:p-8 relative">
            <button
              onClick={() => setCreateOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-cream-200/70 dark:bg-white/10 flex items-center justify-center"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-espresso-900 dark:text-cream-50">
              Create a New Vision Board
            </h2>
            <p className="text-xs text-espresso-700/75 dark:text-cream-200/70 mt-1">
              Choose a pre-designed template, generate a board with AI, or begin on a blank pastel canvas.
            </p>

            <form onSubmit={handleCreateBoard} className="mt-6 space-y-5">
              {/* Mode Switcher */}
              <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-cream-200/60 dark:bg-white/5">
                {[
                  { id: 'template', label: 'Use Template' },
                  { id: 'ai', label: 'AI Dream Builder' },
                  { id: 'blank', label: 'Blank Canvas' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCreateMode(m.id as 'template' | 'ai' | 'blank')}
                    className={`py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      createMode === m.id
                        ? 'bg-white dark:bg-espresso-800 text-espresso-900 dark:text-cream-50 shadow-sm'
                        : 'text-espresso-700/80 dark:text-cream-200/70'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Board Name</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. 2027 Soft Glow Era"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-sm outline-none focus:ring-2 focus:ring-blush-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Primary Life Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as GoalCategoryId)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-sm outline-none"
                  >
                    {GOAL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Timeframe</label>
                  <select
                    value={newTimeframe}
                    onChange={(e) => {
                      const tf = e.target.value as BoardTimeframe;
                      setNewTimeframe(tf);
                      setNewPeriod(tf === 'monthly' ? 'January 2027' : tf === 'yearly' ? '2027' : 'Q1 2027');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-sm outline-none"
                  >
                    <option value="yearly">Yearly Vision Board</option>
                    <option value="monthly">Monthly Vision Board</option>
                    <option value="custom">Custom Chapter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Period Label</label>
                  <input
                    type="text"
                    value={newPeriod}
                    onChange={(e) => setNewPeriod(e.target.value)}
                    placeholder="e.g. 2027 or December 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-sm outline-none"
                  />
                </div>
              </div>

              {createMode === 'template' && (
                <div>
                  <label className="block text-xs font-medium mb-2">Choose Aesthetic Template</label>
                  <div className="grid sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                    {TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setSelectedTemplateId(tpl.id);
                          if (!newTitle.trim()) setNewTitle(tpl.name);
                          setNewCategory(tpl.categoryFocus);
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          selectedTemplateId === tpl.id
                            ? 'border-blush-400 bg-blush-50/70 dark:bg-blush-400/15 shadow-sm'
                            : 'border-cream-300/70 dark:border-white/10 bg-white/70 dark:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif font-semibold text-sm text-espresso-900 dark:text-cream-50">
                            {tpl.name}
                          </span>
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                            style={{ backgroundColor: tpl.backgroundColor }}
                          />
                        </div>
                        <p className="text-[11px] text-espresso-700/75 dark:text-cream-200/70 mt-0.5 line-clamp-1">
                          {tpl.tagline}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {createMode === 'ai' && (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-blush-50 to-lavender-50 dark:from-blush-400/10 dark:to-lavender-400/10 border border-blush-200/80 dark:border-white/15">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-espresso-900 dark:text-cream-50">
                      <Wand2 className="w-4 h-4 text-blush-400" />
                      Describe your dream life, mood, or goals
                    </label>
                    {aiStatus && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          aiStatus.provider === 'openai'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-200'
                            : aiStatus.provider === 'gemini'
                            ? 'bg-lavender-100 text-lavender-700 dark:bg-lavender-400/20 dark:text-lavender-200'
                            : 'bg-white/80 text-espresso-700/80 dark:bg-white/10 dark:text-cream-200/80'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" />
                        {aiStatus.provider === 'openai'
                          ? `GPT Active · ${aiStatus.model || 'gpt-4o-mini'}`
                          : aiStatus.provider === 'gemini'
                          ? `Gemini Active · ${aiStatus.model || 'gemini-2.0-flash'}`
                          : 'Local fallback · Add OPENAI_API_KEY in .env'}
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={aiDreamPrompt}
                    onChange={(e) => setAiDreamPrompt(e.target.value)}
                    placeholder="e.g. I want to build my creative business, feel energized with Pilates & matcha mornings, save $15k, and travel to Italy..."
                    className="w-full p-3 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-sm outline-none focus:ring-2 focus:ring-lavender-300"
                  />
                  <p className="text-[11px] text-espresso-700/70 dark:text-cream-200/65 mt-1.5">
                    {aiStatus?.provider === 'openai'
                      ? 'OpenAI GPT will craft your theme palette, matching imagery, affirmations, quote, and starter goal card.'
                      : 'AI will craft your theme palette, matching imagery, affirmations, quote, and starter goal card. Set OPENAI_API_KEY in .env to power this with GPT.'}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-cream-300 dark:border-white/15 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-6 py-2.5 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-sm font-semibold flex items-center gap-2 disabled:opacity-60"
                >
                  {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Create & Open Studio</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
