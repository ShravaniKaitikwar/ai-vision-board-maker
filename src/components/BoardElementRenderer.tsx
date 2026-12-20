import React from 'react';
import { Check, Quote, Sparkles } from 'lucide-react';
import type { BoardElement } from '../types';
import { CATEGORY_MAP } from '../data/categories';
import { STICKER_MAP } from '../data/stickers';

interface BoardElementRendererProps {
  element: BoardElement;
  interactive?: boolean;
  isEditingText?: boolean;
  onToggleGoal?: (id: string) => void;
  onTextChange?: (id: string, text: string) => void;
  onFinishEdit?: () => void;
}

export function BoardElementRenderer({
  element,
  interactive = false,
  isEditingText = false,
  onToggleGoal,
  onTextChange,
  onFinishEdit,
}: BoardElementRendererProps) {
  const fontClass =
    element.fontFamily === 'serif'
      ? 'font-serif'
      : element.fontFamily === 'script'
        ? 'font-script'
        : 'font-sans';

  const alignClass =
    element.textAlign === 'left'
      ? 'text-left'
      : element.textAlign === 'right'
        ? 'text-right'
        : 'text-center';

  const cardStyle = element.cardStyle || 'soft-card';
  const radius = element.borderRadius ?? 14;

  const getWrapperClasses = () => {
    switch (cardStyle) {
      case 'polaroid':
        return 'bg-[#FFFDF9] p-2.5 pb-8 shadow-[0_10px_28px_rgba(61,49,44,0.12)] border border-[#EDE3D6]';
      case 'glass':
        return 'backdrop-blur-md bg-white/72 border border-white/80 shadow-[0_10px_30px_rgba(61,49,44,0.08)]';
      case 'editorial':
        return 'border border-[#E2D4C5] shadow-[0_8px_24px_rgba(61,49,44,0.07)]';
      case 'taped':
        return 'shadow-[0_10px_26px_rgba(61,49,44,0.1)] border border-white/70';
      case 'none':
        return '';
      case 'soft-card':
      default:
        return 'shadow-[0_10px_28px_rgba(61,49,44,0.08)] border border-black/5';
    }
  };

  if (element.type === 'sticker') {
    const sticker = element.stickerId ? STICKER_MAP[element.stickerId] : undefined;
    if (!sticker) return null;
    return (
      <div
        className="w-full h-full select-none pointer-events-none flex items-center justify-center"
        style={{ opacity: element.opacity ?? 1 }}
        dangerouslySetInnerHTML={{ __html: sticker.svg }}
      />
    );
  }

  if (element.type === 'image') {
    return (
      <div
        className={`w-full h-full relative overflow-visible transition-shadow ${getWrapperClasses()}`}
        style={{
          borderRadius: cardStyle === 'polaroid' ? 6 : radius,
          opacity: element.opacity ?? 1,
          backgroundColor: cardStyle === 'polaroid' ? '#FFFDF9' : element.backgroundColor || '#FFFFFF',
        }}
      >
        {cardStyle === 'taped' && (
          <div
            className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-[#F2D9DF]/80 rotate-[-2deg] shadow-sm z-10 pointer-events-none"
            style={{ clipPath: 'polygon(2% 0%, 98% 4%, 96% 96%, 0% 92%)' }}
          />
        )}
        <div
          className="w-full h-full overflow-hidden bg-cream-100"
          style={{ borderRadius: cardStyle === 'polaroid' ? 3 : Math.max(radius - 2, 0) }}
        >
          {element.src ? (
            <img
              src={element.src}
              alt={element.caption || 'Vision board visual'}
              draggable={false}
              className="w-full h-full object-cover select-none"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-espresso-700/60">
              Image
            </div>
          )}
        </div>
        {cardStyle === 'polaroid' && element.caption && (
          <div className="absolute bottom-1.5 inset-x-2 text-center font-script text-[17px] leading-tight text-espresso-800 truncate">
            {element.caption}
          </div>
        )}
        {cardStyle !== 'polaroid' && element.caption && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-sm text-[11px] font-medium text-espresso-800 truncate text-center shadow-sm">
            {element.caption}
          </div>
        )}
      </div>
    );
  }

  if (element.type === 'goal') {
    const catMeta = element.category ? CATEGORY_MAP[element.category] : undefined;
    return (
      <div
        className={`w-full h-full p-4 flex flex-col justify-between ${getWrapperClasses()}`}
        style={{
          backgroundColor: element.backgroundColor || '#FFFFFF',
          color: element.textColor || '#3D312C',
          borderRadius: radius,
          opacity: element.opacity ?? 1,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: catMeta?.bgSoft || '#F9F5EE',
              color: catMeta?.color || '#7A6458',
            }}
          >
            {catMeta?.shortLabel || 'Goal'}
          </span>
          <button
            type="button"
            onPointerDown={(e) => {
              if (interactive) e.stopPropagation();
            }}
            onClick={(e) => {
              if (interactive && onToggleGoal) {
                e.stopPropagation();
                onToggleGoal(element.id);
              }
            }}
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
              element.completed
                ? 'bg-[#6C8468] border-[#6C8468] text-white'
                : 'border-espresso-700/30 bg-white/70 hover:border-espresso-700/60'
            }`}
            title={element.completed ? 'Completed' : 'Mark goal completed'}
          >
            {element.completed && <Check className="w-3.5 h-3.5" />}
          </button>
        </div>

        {isEditingText ? (
          <textarea
            autoFocus
            value={element.text || ''}
            onChange={(e) => onTextChange?.(element.id, e.target.value)}
            onBlur={onFinishEdit}
            onPointerDown={(e) => e.stopPropagation()}
            className={`w-full flex-1 mt-2 bg-transparent resize-none outline-none leading-snug ${fontClass}`}
            style={{ fontSize: element.fontSize || 15, color: element.textColor || '#3D312C' }}
          />
        ) : (
          <p
            className={`mt-2 leading-snug font-medium ${fontClass} ${
              element.completed ? 'line-through opacity-60' : ''
            }`}
            style={{ fontSize: element.fontSize || 15 }}
          >
            {element.text || 'Write your personal goal...'}
          </p>
        )}
      </div>
    );
  }

  if (element.type === 'affirmation') {
    return (
      <div
        className={`w-full h-full p-5 flex flex-col items-center justify-center relative ${getWrapperClasses()}`}
        style={{
          backgroundColor: element.backgroundColor || '#FFF5F6',
          color: element.textColor || '#5A3A44',
          borderRadius: radius,
          opacity: element.opacity ?? 1,
        }}
      >
        <Sparkles className="w-4 h-4 opacity-55 mb-2 shrink-0" />
        {isEditingText ? (
          <textarea
            autoFocus
            value={element.text || ''}
            onChange={(e) => onTextChange?.(element.id, e.target.value)}
            onBlur={onFinishEdit}
            onPointerDown={(e) => e.stopPropagation()}
            className={`w-full flex-1 bg-transparent resize-none outline-none leading-relaxed ${fontClass} ${alignClass}`}
            style={{ fontSize: element.fontSize || 18, color: element.textColor || '#5A3A44' }}
          />
        ) : (
          <p
            className={`leading-relaxed italic ${fontClass} ${alignClass}`}
            style={{ fontSize: element.fontSize || 18 }}
          >
            {element.text || 'I am becoming my dream self.'}
          </p>
        )}
      </div>
    );
  }

  if (element.type === 'quote') {
    return (
      <div
        className={`w-full h-full p-5 flex flex-col justify-center relative ${getWrapperClasses()}`}
        style={{
          backgroundColor: element.backgroundColor || '#F8F6FE',
          color: element.textColor || '#4E3F6B',
          borderRadius: radius,
          opacity: element.opacity ?? 1,
        }}
      >
        <Quote className="w-4 h-4 opacity-40 mb-1.5 shrink-0 self-center" />
        {isEditingText ? (
          <textarea
            autoFocus
            value={element.text || ''}
            onChange={(e) => onTextChange?.(element.id, e.target.value)}
            onBlur={onFinishEdit}
            onPointerDown={(e) => e.stopPropagation()}
            className={`w-full flex-1 bg-transparent resize-none outline-none leading-snug ${fontClass} ${alignClass}`}
            style={{ fontSize: element.fontSize || 18, color: element.textColor || '#4E3F6B' }}
          />
        ) : (
          <p
            className={`leading-snug ${fontClass} ${alignClass}`}
            style={{ fontSize: element.fontSize || 18 }}
          >
            “{element.text || 'Dream big, start softly.'}”
          </p>
        )}
        {element.author && (
          <span className="mt-2 text-[11px] uppercase tracking-widest opacity-60 text-center font-sans">
            — {element.author}
          </span>
        )}
      </div>
    );
  }

  // Plain Text / Heading
  return (
    <div
      className={`w-full h-full p-3 flex items-center justify-center ${
        cardStyle !== 'none' ? getWrapperClasses() : ''
      }`}
      style={{
        backgroundColor: cardStyle === 'none' ? 'transparent' : element.backgroundColor || '#FFFFFF',
        color: element.textColor || '#3D312C',
        borderRadius: radius,
        opacity: element.opacity ?? 1,
      }}
    >
      {isEditingText ? (
        <textarea
          autoFocus
          value={element.text || ''}
          onChange={(e) => onTextChange?.(element.id, e.target.value)}
          onBlur={onFinishEdit}
          onPointerDown={(e) => e.stopPropagation()}
          className={`w-full h-full bg-transparent resize-none outline-none leading-tight whitespace-pre-wrap ${fontClass} ${alignClass}`}
          style={{ fontSize: element.fontSize || 32, color: element.textColor || '#3D312C' }}
        />
      ) : (
        <div
          className={`w-full leading-tight whitespace-pre-wrap font-semibold ${fontClass} ${alignClass}`}
          style={{ fontSize: element.fontSize || 32 }}
        >
          {element.text || 'Your Title'}
        </div>
      )}
    </div>
  );
}
