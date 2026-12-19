import React from 'react';
import { Sparkles, Wand2 } from 'lucide-react';
import { TEMPLATES } from '../data/templates';
import { CATEGORY_MAP } from '../data/categories';
import { ScaledBoardPreview } from './ScaledBoardPreview';
import { useApp } from '../context/AppContext';

interface TemplatesGalleryProps {
  onUseTemplate: (templateId: string) => void;
}

export function TemplatesGallery({ onUseTemplate }: TemplatesGalleryProps) {
  const { user, loginDemo } = useApp();

  const handleSelect = async (tplId: string) => {
    if (!user) {
      await loginDemo();
    }
    onUseTemplate(tplId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] font-semibold text-blush-400">
            <Sparkles className="w-3.5 h-3.5" /> Pre-Designed Aesthetic Studios
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso-900 dark:text-cream-50 mt-1">
            8 Curated Vision Board Templates
          </h1>
          <p className="text-sm text-espresso-700/80 dark:text-cream-200/75 mt-1 max-w-2xl">
            Every template comes fully styled with pastel backgrounds, layered collage photography, quotes, affirmations, and editable stickers.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-7">
        {TEMPLATES.map((tpl) => {
          const cat = CATEGORY_MAP[tpl.categoryFocus];
          return (
            <div
              key={tpl.id}
              className="group rounded-[28px] overflow-hidden bg-white dark:bg-espresso-900 border border-cream-300/80 dark:border-white/10 shadow-soft hover:shadow-card transition-all flex flex-col"
            >
              {/* Full Scaled Live Board Preview */}
              <div className="relative w-full aspect-[11/7] overflow-hidden border-b border-cream-200 dark:border-white/10">
                <ScaledBoardPreview
                  backgroundColor={tpl.backgroundColor}
                  backgroundPattern={tpl.backgroundPattern}
                  elements={tpl.elements}
                  idPrefix={tpl.id}
                />

                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/95 text-[11px] font-semibold text-espresso-900 shadow-sm">
                    {tpl.previewBadge}
                  </span>
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-semibold shadow-sm"
                    style={{ backgroundColor: cat.bgSoft, color: cat.color }}
                  >
                    {cat.shortLabel}
                  </span>
                </div>
              </div>

              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-espresso-900 dark:text-cream-50">
                    {tpl.name}
                  </h2>
                  <p className="text-xs text-espresso-700/80 dark:text-cream-200/75 mt-1 max-w-md">
                    {tpl.description}
                  </p>
                </div>

                <button
                  onClick={() => handleSelect(tpl.id)}
                  className="shrink-0 px-5 py-3 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-xs font-semibold flex items-center justify-center gap-1.5 hover:scale-[1.03] transition-transform shadow-sm"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Use Template</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
