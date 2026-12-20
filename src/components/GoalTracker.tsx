import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Wand2,
} from 'lucide-react';
import type { GoalCategoryId, GoalRecord } from '../types';
import { CATEGORY_MAP, GOAL_CATEGORIES } from '../data/categories';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../utils/api';

export function GoalTracker() {
  const { goals, goalsLoading, refreshGoals, boards, notify } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'all' | GoalCategoryId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);

  // Add Goal Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GoalCategoryId>('personal-growth');
  const [boardId, setBoardId] = useState<string>('');
  const [adding, setAdding] = useState(false);

  // AI Actionizer
  const [vagueDream, setVagueDream] = useState('');
  const [actionizing, setActionizing] = useState(false);
  const [aiPlan, setAiPlan] = useState<{
    smartGoal: string;
    category: GoalCategoryId;
    affirmation: string;
    actionSteps: string[];
  } | null>(null);

  const filteredGoals = useMemo(() => {
    return goals.filter((g) => {
      if (selectedCategory !== 'all' && g.category !== selectedCategory) return false;
      if (statusFilter === 'active' && g.completed) return false;
      if (statusFilter === 'completed' && !g.completed) return false;
      return true;
    });
  }, [goals, selectedCategory, statusFilter]);

  const completedCount = goals.filter((g) => g.completed).length;
  const overallPct = goals.length ? Math.round((completedCount / goals.length) * 100) : 0;

  const categoryBreakdown = useMemo(() => {
    return GOAL_CATEGORIES.map((c) => {
      const list = goals.filter((g) => g.category === c.id);
      const done = list.filter((g) => g.completed).length;
      return { ...c, total: list.length, done };
    }).filter((c) => c.total > 0);
  }, [goals]);

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setAdding(true);
    try {
      await apiRequest('/api/goals', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          category,
          boardId: boardId || null,
          actionSteps: [],
        }),
      });
      setTitle('');
      await refreshGoals();
      notify('Goal added to your checklist!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add goal', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleToggleGoal = async (goal: GoalRecord) => {
    try {
      await apiRequest(`/api/goals/${goal.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !goal.completed }),
      });
      await refreshGoals();
      if (!goal.completed) notify('Milestone completed! Celebrate your progress');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update goal', 'error');
    }
  };

  const handleDeleteGoal = async (id: string) => {
    try {
      await apiRequest(`/api/goals/${id}`, { method: 'DELETE' });
      await refreshGoals();
      notify('Goal removed', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete goal', 'error');
    }
  };

  const handleActionize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vagueDream.trim()) return;
    setActionizing(true);
    try {
      const res = await apiRequest<{
        smartGoal: string;
        category: GoalCategoryId;
        affirmation: string;
        actionSteps: string[];
      }>('/api/ai/actionize', {
        method: 'POST',
        body: JSON.stringify({ dream: vagueDream }),
      });
      setAiPlan(res);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not analyze dream', 'error');
    } finally {
      setActionizing(false);
    }
  };

  const saveAiPlanAsGoal = async () => {
    if (!aiPlan) return;
    try {
      await apiRequest('/api/goals', {
        method: 'POST',
        body: JSON.stringify({
          title: aiPlan.smartGoal,
          category: aiPlan.category,
          actionSteps: aiPlan.actionSteps,
        }),
      });
      await refreshGoals();
      setAiPlan(null);
      setVagueDream('');
      notify('Actionable goal & steps saved to your tracker!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save goal', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header & Progress Overview */}
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl p-6 sm:p-8 bg-white/90 dark:bg-white/5 border border-cream-300/80 dark:border-white/10 shadow-soft flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] font-semibold text-[#6C8468]">
              <Target className="w-3.5 h-3.5" /> Goal-Tracking Checklist
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900 dark:text-cream-50 mt-1.5">
              Turn Your Vision Into Reality
            </h1>
            <p className="text-sm text-espresso-700/80 dark:text-cream-200/75 mt-1">
              Track milestones across all 10 life categories and celebrate every step forward.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>Overall Progress</span>
              <span>
                {completedCount} / {goals.length} ({overallPct}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-cream-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blush-300 via-lavender-300 to-[#8CB487] transition-all duration-500"
                style={{ width: `${overallPct}%` }}
              />
            </div>

            {categoryBreakdown.length > 0 && (
              <div className="pt-3 flex flex-wrap gap-2">
                {categoryBreakdown.map((c) => (
                  <span
                    key={c.id}
                    className="px-3 py-1 rounded-full text-xs font-medium border"
                    style={{
                      backgroundColor: c.bgSoft,
                      color: c.color,
                      borderColor: c.borderSoft,
                    }}
                  >
                    {c.shortLabel}: {c.done}/{c.total}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AI Dream-to-Action Helper */}
        <div className="lg:col-span-5 rounded-3xl p-6 bg-gradient-to-br from-blush-50 via-lavender-50 to-cream-50 dark:from-blush-400/10 dark:via-lavender-400/10 dark:to-espresso-900 border border-blush-200/80 dark:border-white/15 shadow-soft">
          <div className="flex items-center gap-2 mb-2">
            <Wand2 className="w-4 h-4 text-blush-400" />
            <h2 className="font-serif text-xl font-semibold text-espresso-900 dark:text-cream-50">
              AI Dream Actionizer
            </h2>
          </div>
          <p className="text-xs text-espresso-700/80 dark:text-cream-200/75 mb-3">
            Have a vague dream? Describe it and AI will turn it into a concrete milestone with step-by-step actions.
          </p>

          <form onSubmit={handleActionize} className="space-y-2.5">
            <input
              type="text"
              value={vagueDream}
              onChange={(e) => setVagueDream(e.target.value)}
              placeholder='e.g. "I want to feel healthier and travel to Europe"'
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={actionizing || !vagueDream.trim()}
              className="w-full py-2.5 rounded-xl bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {actionizing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Turn Into Actionable Steps</span>
            </button>
          </form>

          {aiPlan && (
            <div className="mt-4 p-4 rounded-2xl bg-white/90 dark:bg-espresso-950/70 border border-lavender-200 dark:border-white/15 space-y-2">
              <div className="text-[10px] uppercase tracking-wider font-semibold text-lavender-400">
                {CATEGORY_MAP[aiPlan.category]?.label}
              </div>
              <div className="text-sm font-semibold text-espresso-900 dark:text-cream-50">
                {aiPlan.smartGoal}
              </div>
              <ul className="space-y-1 text-xs text-espresso-700 dark:text-cream-200/80 list-disc pl-4">
                {aiPlan.actionSteps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
              <button
                onClick={saveAiPlanAsGoal}
                className="w-full mt-2 py-2 rounded-xl bg-blush-200/80 hover:bg-blush-200 text-espresso-900 text-xs font-semibold transition-colors"
              >
                + Add to My Goal Checklist
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Add Goal Bar */}
      <form
        onSubmit={handleAddGoal}
        className="rounded-3xl p-4 sm:p-5 bg-white/90 dark:bg-white/5 border border-cream-300/80 dark:border-white/10 shadow-soft grid sm:grid-cols-12 gap-3 items-center"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new personal goal (e.g. Save $500/month, Run 5K, Read 12 books)..."
          className="sm:col-span-5 px-4 py-2.5 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300/70 dark:border-white/15 text-sm outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as GoalCategoryId)}
          className="sm:col-span-3 px-3 py-2.5 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300/70 dark:border-white/15 text-sm outline-none"
        >
          {GOAL_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select
          value={boardId}
          onChange={(e) => setBoardId(e.target.value)}
          className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300/70 dark:border-white/15 text-sm outline-none"
        >
          <option value="">Any Board</option>
          {boards.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={adding || !title.trim()}
          className="sm:col-span-2 py-2.5 px-4 rounded-xl bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          <span>Add Goal</span>
        </button>
      </form>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
              selectedCategory === 'all'
                ? 'bg-espresso-900 text-cream-50 border-espresso-900 dark:bg-cream-100 dark:text-espresso-900'
                : 'bg-white/80 dark:bg-white/5 border-cream-300 dark:border-white/10'
            }`}
          >
            All Categories
          </button>
          {GOAL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                selectedCategory === cat.id
                  ? 'bg-espresso-900 text-cream-50 border-espresso-900 dark:bg-cream-100 dark:text-espresso-900'
                  : 'bg-white/80 dark:bg-white/5 border-cream-300 dark:border-white/10'
              }`}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-cream-100 dark:bg-white/5 p-1 rounded-full border border-cream-300/70 dark:border-white/10 self-start">
          {(['all', 'active', 'completed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                statusFilter === st
                  ? 'bg-white dark:bg-espresso-800 text-espresso-900 dark:text-cream-50 shadow-sm'
                  : 'text-espresso-700/70 dark:text-cream-200/70'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Checklist Items */}
      {goalsLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-cream-100 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : filteredGoals.length === 0 ? (
        <div className="rounded-3xl p-10 text-center bg-white/80 dark:bg-white/5 border border-dashed border-cream-300 dark:border-white/15">
          <p className="font-serif text-xl text-espresso-900 dark:text-cream-50">
            No goals in this view yet
          </p>
          <p className="text-xs text-espresso-700/75 dark:text-cream-200/70 mt-1">
            Add a goal above or use the AI Dream Actionizer to turn any dream into clear steps.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredGoals.map((goal) => {
            const cat = CATEGORY_MAP[goal.category] || GOAL_CATEGORIES[0];
            const linkedBoard = boards.find((b) => b.id === goal.boardId);
            const expanded = expandedGoalId === goal.id;
            return (
              <div
                key={goal.id}
                className="rounded-2xl p-4 sm:p-5 bg-white/90 dark:bg-white/5 border border-cream-300/75 dark:border-white/10 shadow-sm transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <button
                      onClick={() => handleToggleGoal(goal)}
                      className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                        goal.completed
                          ? 'bg-[#6C8468] border-[#6C8468] text-white'
                          : 'border-espresso-700/35 hover:border-espresso-700'
                      }`}
                      aria-label="Toggle goal completion"
                    >
                      {goal.completed && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <div>
                      <p
                        className={`text-sm sm:text-base font-medium ${
                          goal.completed
                            ? 'line-through text-espresso-700/50 dark:text-cream-200/45'
                            : 'text-espresso-900 dark:text-cream-50'
                        }`}
                      >
                        {goal.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                          style={{ backgroundColor: cat.bgSoft, color: cat.color }}
                        >
                          {cat.label}
                        </span>
                        {linkedBoard && (
                          <span className="text-[11px] text-espresso-700/65 dark:text-cream-200/60">
                            Board: {linkedBoard.title}
                          </span>
                        )}
                        {goal.actionSteps.length > 0 && (
                          <button
                            onClick={() => setExpandedGoalId(expanded ? null : goal.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-lavender-400 hover:underline"
                          >
                            <span>{goal.actionSteps.length} action steps</span>
                            {expanded ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteGoal(goal.id)}
                    className="p-2 rounded-xl text-espresso-700/50 hover:text-blush-400 hover:bg-blush-50 dark:hover:bg-blush-400/15 transition-colors"
                    title="Delete goal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {expanded && goal.actionSteps.length > 0 && (
                  <div className="mt-3 pl-9 pt-3 border-t border-cream-200/80 dark:border-white/10 space-y-1.5">
                    {goal.actionSteps.map((step, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-espresso-700 dark:text-cream-200/80">
                        <span className="w-4 h-4 rounded-full bg-cream-200 dark:bg-white/10 text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
