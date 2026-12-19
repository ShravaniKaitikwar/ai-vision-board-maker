import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Layers,
  Quote,
  RefreshCw,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react';
import { GOAL_CATEGORIES } from '../data/categories';
import { TEMPLATES } from '../data/templates';
import { BoardElementRenderer } from './BoardElementRenderer';
import { ScaledBoardPreview } from './ScaledBoardPreview';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../utils/api';

interface LandingPageProps {
  onStartCreating: (templateId?: string) => void;
  onExploreTemplates: () => void;
}

const FEATURE_HIGHLIGHTS = [
  {
    icon: <Wand2 className="w-5 h-5 text-blush-400" />,
    title: 'AI Vision Assistant',
    description:
      'Describe your dream life in plain words and generate cohesive palettes, affirmations, quotes, imagery, and SMART steps.',
    bg: 'bg-blush-50 dark:bg-blush-400/10',
  },
  {
    icon: <Layers className="w-5 h-5 text-lavender-400" />,
    title: 'Drag-and-Drop Collage Studio',
    description:
      'Upload your own photos, search aesthetic galleries, add polaroid frames, washi tape, stickers, and auto-arrange collages.',
    bg: 'bg-lavender-50 dark:bg-lavender-400/10',
  },
  {
    icon: <Target className="w-5 h-5 text-[#6C8468]" />,
    title: 'Goal Tracker & Progress',
    description:
      'Organize dreams across 10 life categories, break vague wishes into actionable steps, and watch your completion ring grow.',
    bg: 'bg-sage-50 dark:bg-sage-300/10',
  },
  {
    icon: <Download className="w-5 h-5 text-[#9C6B53]" />,
    title: 'Wallpaper, PNG & PDF Export',
    description:
      'Download crisp PNG, JPG, or print-ready PDFs, frame your board as a Desktop or Phone wallpaper, or share a live link.',
    bg: 'bg-cream-100 dark:bg-white/5',
  },
];

const HERO_QUOTES = [
  {
    text: 'Your vision becomes clear when you give your dreams a place you can see every morning.',
    author: 'Lumina Studio',
  },
  {
    text: 'She designed her days with intention, and slowly her whole life began to bloom.',
    author: 'Morning Pages',
  },
  {
    text: 'What you visualize with clarity and emotion becomes the blueprint for your choices.',
    author: 'Manifestation Journal',
  },
];

export function LandingPage({ onStartCreating, onExploreTemplates }: LandingPageProps) {
  const { user, loginDemo } = useApp();
  const previewTemplate = TEMPLATES[0];
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [dailyAffirmation, setDailyAffirmation] = useState(
    'I am gently and courageously stepping into the life I have been visualizing.'
  );

  useEffect(() => {
    apiRequest<{ affirmation?: { text: string } }>('/api/ai/daily')
      .then((res) => {
        if (res.affirmation?.text) setDailyAffirmation(res.affirmation.text);
      })
      .catch(() => {});
  }, []);

  const handlePrimaryCTA = async () => {
    if (!user) {
      await loginDemo();
    }
    onStartCreating();
  };

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-10 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6">
        <div
          className="absolute inset-0 pointer-events-none opacity-75 dark:opacity-25"
          style={{
            background:
              'radial-gradient(circle at 15% 15%, #FDE8EC 0%, transparent 38%), radial-gradient(circle at 85% 18%, #EFEAFB 0%, transparent 40%), radial-gradient(circle at 50% 80%, #F2E9DD 0%, transparent 45%)',
          }}
        />

        <div className="max-w-7xl mx-auto relative grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-5 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 dark:bg-white/10 border border-blush-200 dark:border-white/15 shadow-sm text-xs font-medium text-espresso-800 dark:text-cream-100">
              <Sparkles className="w-3.5 h-3.5 text-blush-400" />
              <span>AI-Powered Digital Vision Board Studio</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-espresso-900 dark:text-cream-50 leading-[1.08]">
              Design Your Dream Life.
            </h1>

            <p className="text-base sm:text-lg text-espresso-700/85 dark:text-cream-200/80 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Turn your dreams into a vision you can see every day. Curate Pinterest-inspired collages, generate personalized AI affirmations, and track real progress toward every milestone.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              <button
                onClick={handlePrimaryCTA}
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 font-semibold text-sm flex items-center justify-center gap-2 shadow-card hover:scale-[1.02] transition-all"
              >
                <span>Create My Vision Board</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreTemplates}
                className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/85 dark:bg-white/10 border border-cream-300 dark:border-white/15 text-espresso-900 dark:text-cream-100 font-medium text-sm hover:bg-white dark:hover:bg-white/15 transition-all"
              >
                Browse 8 Aesthetic Templates
              </button>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-espresso-700/75 dark:text-cream-200/70">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#6C8468]" /> Auto-save to cloud
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#6C8468]" /> PNG, JPG, PDF & Wallpapers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#6C8468]" /> 10 Life Categories
              </span>
            </div>
          </div>

          {/* Right Interactive Vision Board Preview */}
          <div className="lg:col-span-7 relative">
            <div className="rounded-[28px] p-3 sm:p-4 bg-white/75 dark:bg-white/5 border border-cream-300/80 dark:border-white/15 shadow-float backdrop-blur-md">
              <div className="flex items-center justify-between px-2 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blush-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-lavender-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-sage-300" />
                </div>
                <span className="text-[11px] font-medium text-espresso-700/70 dark:text-cream-200/70">
                  Live Preview • {previewTemplate.name}
                </span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-blush-100 text-espresso-900 font-semibold">
                  2027 Vision
                </span>
              </div>

              {/* Scaled 1100x700 preview canvas */}
              <div className="relative w-full aspect-[11/7] rounded-2xl overflow-hidden border border-cream-200 dark:border-white/10">
                <ScaledBoardPreview
                  backgroundColor={previewTemplate.backgroundColor}
                  backgroundPattern={previewTemplate.backgroundPattern}
                  elements={previewTemplate.elements}
                  idPrefix="hero-prev"
                />
              </div>
            </div>

            {/* Floating Daily Affirmation Pill */}
            <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -left-4 max-w-sm p-3.5 rounded-2xl bg-white/95 dark:bg-espresso-900/95 border border-blush-200 dark:border-white/15 shadow-card animate-float-slow">
              <div className="w-9 h-9 rounded-xl bg-blush-100 dark:bg-blush-400/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-blush-400" />
              </div>
              <div className="text-left">
                <div className="text-[10px] uppercase tracking-widest font-semibold text-blush-400">
                  Today’s Affirmation
                </div>
                <p className="text-xs font-serif italic text-espresso-900 dark:text-cream-100 line-clamp-2">
                  “{dailyAffirmation}”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-[0.22em] font-semibold text-blush-400">
            Designed For Clarity
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-2 text-espresso-900 dark:text-cream-50">
            Everything you need in one serene studio
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURE_HIGHLIGHTS.map((feat) => (
            <div
              key={feat.title}
              className="rounded-3xl p-6 bg-white/80 dark:bg-white/5 border border-cream-300/70 dark:border-white/10 shadow-soft hover:-translate-y-1 transition-all"
            >
              <div className={`w-11 h-11 rounded-2xl ${feat.bg} flex items-center justify-center mb-4`}>
                {feat.icon}
              </div>
              <h3 className="font-serif text-xl font-semibold text-espresso-900 dark:text-cream-50 mb-2">
                {feat.title}
              </h3>
              <p className="text-sm text-espresso-700/80 dark:text-cream-200/75 leading-relaxed">
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Template Showcase */}
      <section className="py-16 px-4 sm:px-6 bg-cream-100/70 dark:bg-white/[0.02] border-y border-cream-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs uppercase tracking-[0.22em] font-semibold text-lavender-400">
                Curated Templates
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1.5 text-espresso-900 dark:text-cream-50">
                Start with an aesthetic foundation
              </h2>
            </div>
            <button
              onClick={onExploreTemplates}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-espresso-900 dark:text-cream-100 hover:opacity-75"
            >
              <span>View all 8 templates</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TEMPLATES.slice(0, 4).map((tpl) => (
              <div
                key={tpl.id}
                className="group rounded-3xl overflow-hidden bg-white dark:bg-espresso-900 border border-cream-300/70 dark:border-white/10 shadow-soft hover:shadow-card transition-all flex flex-col"
              >
                <div
                  className={`h-44 p-4 relative overflow-hidden board-pattern-${tpl.backgroundPattern}`}
                  style={{ backgroundColor: tpl.backgroundColor }}
                >
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/85 text-espresso-900 shadow-sm relative z-10">
                    {tpl.previewBadge}
                  </span>
                  <div className="mt-3 grid grid-cols-3 gap-2 opacity-90 group-hover:scale-105 transition-transform duration-300">
                    {tpl.elements
                      .filter((e) => e.type === 'image')
                      .slice(0, 3)
                      .map((imgEl, i) => (
                        <div
                          key={i}
                          className="h-24 rounded-xl overflow-hidden bg-white p-1 shadow-sm"
                          style={{ transform: `rotate(${i === 1 ? 2 : -2}deg)` }}
                        >
                          <img
                            src={imgEl.src}
                            alt={imgEl.caption || tpl.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>
                      ))}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-espresso-900 dark:text-cream-50">
                      {tpl.name}
                    </h3>
                    <p className="text-xs text-espresso-700/75 dark:text-cream-200/70 mt-1 leading-relaxed">
                      {tpl.tagline}
                    </p>
                  </div>
                  <button
                    onClick={async () => {
                      if (!user) await loginDemo();
                      onStartCreating(tpl.id);
                    }}
                    className="mt-4 w-full py-2.5 rounded-xl bg-cream-100 dark:bg-white/10 hover:bg-blush-100 dark:hover:bg-blush-400/20 text-xs font-semibold text-espresso-900 dark:text-cream-100 transition-colors"
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10 Goal Categories */}
      <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs uppercase tracking-[0.22em] font-semibold text-blush-400">
            Holistic Life Design
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-2 text-espresso-900 dark:text-cream-50">
            10 Ready-Made Goal Categories
          </h2>
          <p className="text-sm text-espresso-700/80 dark:text-cream-200/75 mt-2">
            Tag your goals, get category-specific AI affirmations, and track balanced progress across every area of life.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {GOAL_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="rounded-2xl p-4 bg-white/85 dark:bg-white/5 border border-cream-300/70 dark:border-white/10 shadow-sm hover:shadow-soft transition-all"
            >
              <span
                className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold mb-2"
                style={{ backgroundColor: cat.bgSoft, color: cat.color }}
              >
                {cat.shortLabel}
              </span>
              <h3 className="text-sm font-semibold text-espresso-900 dark:text-cream-50">
                {cat.label}
              </h3>
              <p className="text-xs text-espresso-700/75 dark:text-cream-200/70 mt-1 line-clamp-2">
                {cat.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Inspirational Quote Section */}
      <section className="pb-20 pt-6 px-4 sm:px-6 max-w-4xl mx-auto">
        <div className="rounded-[32px] p-8 sm:p-12 bg-gradient-to-br from-blush-50 via-cream-100 to-lavender-50 dark:from-white/10 dark:via-white/5 dark:to-white/10 border border-cream-300/80 dark:border-white/15 text-center shadow-soft relative">
          <Quote className="w-8 h-8 text-blush-300 mx-auto mb-4" />
          <p className="font-serif text-2xl sm:text-3xl italic text-espresso-900 dark:text-cream-50 leading-relaxed">
            “{HERO_QUOTES[quoteIdx].text}”
          </p>
          <p className="mt-4 text-xs uppercase tracking-[0.22em] text-espresso-700/70 dark:text-cream-200/70">
            — {HERO_QUOTES[quoteIdx].author}
          </p>

          <div className="mt-7 flex items-center justify-center gap-3">
            <button
              onClick={() => setQuoteIdx((i) => (i + 1) % HERO_QUOTES.length)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/85 dark:bg-white/10 border border-cream-300 dark:border-white/15 text-xs font-medium text-espresso-800 dark:text-cream-100 hover:scale-105 transition-transform"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Next Quote</span>
            </button>
            <button
              onClick={handlePrimaryCTA}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-xs font-semibold hover:opacity-90"
            >
              <span>Create My Vision Board</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
