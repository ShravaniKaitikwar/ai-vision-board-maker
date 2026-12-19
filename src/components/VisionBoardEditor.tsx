import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Cloud,
  Copy,
  Download,
  Image as ImageIcon,
  LayoutGrid,
  Loader2,
  Lock,
  Palette,
  Plus,
  Quote,
  Redo2,
  RotateCw,
  Search,
  Sparkles,
  Sticker,
  Target,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  Wand2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  AIThemeResult,
  BoardBackgroundPattern,
  BoardData,
  BoardElement,
  CardStyle,
  CuratedImage,
  FontFamily,
  GoalCategoryId,
} from '../types';
import { GOAL_CATEGORIES } from '../data/categories';
import { CURATED_IMAGES, CURATED_IMAGE_MAP } from '../data/curatedImages';
import { STICKERS } from '../data/stickers';
import { apiRequest } from '../utils/api';
import { useApp } from '../context/AppContext';
import { BoardElementRenderer } from './BoardElementRenderer';
import { ExportModal } from './ExportModal';

interface VisionBoardEditorProps {
  boardId: string;
  onBack: () => void;
}

type ToolTab = 'images' | 'text' | 'goals' | 'stickers' | 'background' | 'ai';

const PASTEL_BACKGROUNDS = [
  { label: 'Warm Cream', value: '#FAF5EE' },
  { label: 'Soft Linen', value: '#F5EDE3' },
  { label: 'Blush Milk', value: '#FFF7F8' },
  { label: 'Rose Petal', value: '#FDE8EC' },
  { label: 'Lavender Mist', value: '#F5F1FC' },
  { label: 'Sage Whisper', value: '#F3F7F2' },
  { label: 'Coastal Sky', value: '#F1F6FA' },
  { label: 'Pure Canvas', value: '#FFFFFF' },
  { label: 'Espresso Night', value: '#271F1C' },
];

const PATTERNS: Array<{ id: BoardBackgroundPattern; label: string }> = [
  { id: 'none', label: 'Solid' },
  { id: 'dots', label: 'Soft Dots' },
  { id: 'grid', label: 'Editorial Grid' },
  { id: 'linen', label: 'Woven Linen' },
  { id: 'aurora', label: 'Pastel Aurora' },
  { id: 'terrazzo', label: 'Terrazzo' },
  { id: 'editorial-stripes', label: 'Stripes' },
];

const CARD_BG_SWATCHES = ['#FFFFFF', '#FFFDF9', '#FFF5F6', '#F8F6FE', '#EEF4ED', '#F7F2EC', '#FAF3EC'];
const TEXT_COLOR_SWATCHES = ['#3D312C', '#5A3A44', '#4E3F6B', '#334631', '#3A5164', '#FFFFFF'];

const CANVAS_W = 1100;
const CANVAS_H = 700;

export function VisionBoardEditor({ boardId, onBack }: VisionBoardEditorProps) {
  const { refreshBoards, refreshGoals, notify } = useApp();
  const [board, setBoard] = useState<BoardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  // Undo / Redo History of elements
  const [history, setHistory] = useState<BoardElement[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Selection & Editing
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ToolTab>('images');
  const [zoom, setZoom] = useState<number>(() => (window.innerWidth < 900 ? 0.55 : 0.82));
  const [exportOpen, setExportOpen] = useState(false);

  // Left Drawer Inputs
  const [imgSearch, setImgSearch] = useState('');
  const [imgCategory, setImgCategory] = useState<'all' | GoalCategoryId>('all');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [customGoalText, setCustomGoalText] = useState('');
  const [customGoalCat, setCustomGoalCat] = useState<GoalCategoryId>('personal-growth');
  const [customQuoteText, setCustomQuoteText] = useState('');
  const [customQuoteAuthor, setCustomQuoteAuthor] = useState('');

  // AI Panel State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiCategory, setAiCategory] = useState<GoalCategoryId>('personal-growth');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAffirmations, setAiAffirmations] = useState<string[]>([]);
  const [aiQuotes, setAiQuotes] = useState<Array<{ text: string; author: string }>>([]);
  const [aiGoals, setAiGoals] = useState<Array<{ title: string; category: GoalCategoryId; steps: string[] }>>([]);
  const [aiImages, setAiImages] = useState<CuratedImage[]>([]);
  const [aiActionResult, setAiActionResult] = useState<{
    smartGoal: string;
    category: GoalCategoryId;
    actionSteps: string[];
  } | null>(null);
  const [aiThemeResult, setAiThemeResult] = useState<AIThemeResult | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  // Load board
  useEffect(() => {
    setLoading(true);
    apiRequest<{ board: BoardData }>(`/api/boards/${boardId}`)
      .then((res) => {
        setBoard(res.board);
        setHistory([res.board.elements]);
        setHistoryIndex(0);
        setAiCategory(res.board.categoryFocus || 'personal-growth');
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'Failed to load board');
      })
      .finally(() => setLoading(false));
  }, [boardId]);

  const persistBoard = useCallback(
    async (nextBoard: BoardData) => {
      setSaveStatus('saving');
      try {
        await apiRequest(`/api/boards/${nextBoard.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            title: nextBoard.title,
            description: nextBoard.description,
            timeframe: nextBoard.timeframe,
            periodLabel: nextBoard.periodLabel,
            categoryFocus: nextBoard.categoryFocus,
            backgroundColor: nextBoard.backgroundColor,
            backgroundPattern: nextBoard.backgroundPattern,
            elements: nextBoard.elements,
            isPublic: nextBoard.isPublic,
          }),
        });
        setSaveStatus('saved');
        refreshBoards();
      } catch {
        setSaveStatus('unsaved');
      }
    },
    [refreshBoards]
  );

  const scheduleSave = useCallback(
    (nextBoard: BoardData) => {
      setSaveStatus('unsaved');
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        persistBoard(nextBoard);
      }, 650);
    },
    [persistBoard]
  );

  const updateBoard = useCallback(
    (updater: (prev: BoardData) => BoardData, recordHistory = true) => {
      setBoard((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        if (recordHistory) {
          setHistory((h) => {
            const sliced = h.slice(0, historyIndex + 1);
            return [...sliced.slice(-29), next.elements];
          });
          setHistoryIndex((idx) => Math.min(idx + 1, 29));
        }
        scheduleSave(next);
        return next;
      });
    },
    [historyIndex, scheduleSave]
  );

  const handleUndo = () => {
    if (historyIndex <= 0 || !board) return;
    const targetElements = history[historyIndex - 1];
    setHistoryIndex(historyIndex - 1);
    const next = { ...board, elements: targetElements };
    setBoard(next);
    scheduleSave(next);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1 || !board) return;
    const targetElements = history[historyIndex + 1];
    setHistoryIndex(historyIndex + 1);
    const next = { ...board, elements: targetElements };
    setBoard(next);
    scheduleSave(next);
  };

  // Drag / Resize / Rotate Pointer Interactions
  const startInteraction = (
    e: React.PointerEvent,
    el: BoardElement,
    mode: 'move' | 'resize' | 'rotate'
  ) => {
    if (editingTextId === el.id) return;
    e.stopPropagation();
    setSelectedId(el.id);

    if (el.locked) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = el.x;
    const origY = el.y;
    const origW = el.width;
    const origH = el.height;

    const canvasRect = canvasRef.current?.getBoundingClientRect();
    const centerX = canvasRect ? canvasRect.left + (el.x + el.width / 2) * zoom : startX;
    const centerY = canvasRect ? canvasRect.top + (el.y + el.height / 2) * zoom : startY;
    const startAngle = Math.atan2(startY - centerY, startX - centerX);
    const origRot = el.rotation;

    let latestElements: BoardElement[] | null = null;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / zoom;
      const dy = (ev.clientY - startY) / zoom;

      setBoard((prev) => {
        if (!prev) return prev;
        const updated = prev.elements.map((item) => {
          if (item.id !== el.id) return item;
          if (mode === 'move') {
            return {
              ...item,
              x: Math.round(Math.max(-80, Math.min(CANVAS_W - 40, origX + dx))),
              y: Math.round(Math.max(-80, Math.min(CANVAS_H - 40, origY + dy))),
            };
          }
          if (mode === 'resize') {
            return {
              ...item,
              width: Math.round(Math.max(48, origW + dx)),
              height: Math.round(Math.max(32, origH + dy)),
            };
          }
          // rotate
          const angle = Math.atan2(ev.clientY - centerY, ev.clientX - centerX);
          const deg = origRot + ((angle - startAngle) * 180) / Math.PI;
          return { ...item, rotation: Math.round(deg) };
        });
        latestElements = updated;
        return { ...prev, elements: updated };
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (latestElements) {
        setBoard((prev) => {
          if (!prev) return prev;
          setHistory((h) => [...h.slice(0, historyIndex + 1).slice(-29), prev.elements]);
          setHistoryIndex((idx) => Math.min(idx + 1, 29));
          scheduleSave(prev);
          return prev;
        });
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Keyboard Delete / Escape shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (editingTextId) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        updateBoard((prev) => ({
          ...prev,
          elements: prev.elements.filter((el) => el.id !== selectedId),
        }));
        setSelectedId(null);
      } else if (e.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, editingTextId, updateBoard]);

  const selectedElement = useMemo(
    () => board?.elements.find((e) => e.id === selectedId) || null,
    [board, selectedId]
  );

  const patchSelected = (patch: Partial<BoardElement>) => {
    if (!selectedId) return;
    updateBoard((prev) => ({
      ...prev,
      elements: prev.elements.map((el) => (el.id === selectedId ? { ...el, ...patch } : el)),
    }));
  };

  const addElement = (partial: Omit<BoardElement, 'id' | 'zIndex'>) => {
    const id = `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const maxZ = board?.elements.reduce((m, e) => Math.max(m, e.zIndex), 0) || 1;
    const jitter = ((board?.elements.length || 0) % 5) * 18;
    const newEl: BoardElement = {
      ...partial,
      id,
      x: partial.x ?? 180 + jitter,
      y: partial.y ?? 120 + jitter,
      zIndex: maxZ + 1,
    };
    updateBoard((prev) => ({
      ...prev,
      elements: [...prev.elements, newEl],
    }));
    setSelectedId(id);
  };

  // Photo Upload Handler (compresses large photos gracefully to crisp Data URL)
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const maxDim = 1000;
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            const c = document.createElement('canvas');
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            const ctx = c.getContext('2d');
            ctx?.drawImage(img, 0, 0, c.width, c.height);
            resolve(c.toDataURL('image/jpeg', 0.88));
          };
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });

      addElement({
        type: 'image',
        src: dataUrl,
        caption: file.name.replace(/\.[^.]+$/, '').slice(0, 28),
        x: 160,
        y: 120,
        width: 240,
        height: 290,
        rotation: -2,
        cardStyle: 'polaroid',
        borderRadius: 8,
      });
    }
    notify('Photo added to your vision board!');
  };

  const handleAddExternalImage = () => {
    const trimmed = customImageUrl.trim();
    if (!trimmed) return;
    const proxied =
      trimmed.startsWith('http://') || trimmed.startsWith('https://')
        ? `/api/image-proxy?url=${encodeURIComponent(trimmed)}`
        : trimmed;
    addElement({
      type: 'image',
      src: proxied,
      caption: 'My Inspiration',
      x: 200,
      y: 130,
      width: 240,
      height: 280,
      rotation: 1,
      cardStyle: 'polaroid',
      borderRadius: 8,
    });
    setCustomImageUrl('');
  };

  // Auto-Collage Layouts
  const applyAutoLayout = (mode: 'scrapbook' | 'grid' | 'bento') => {
    if (!board || board.elements.length === 0) return;
    const contentEls = board.elements.filter((e) => e.type !== 'sticker');
    const stickers = board.elements.filter((e) => e.type === 'sticker');

    const arranged = contentEls.map((el, idx) => {
      if (mode === 'grid') {
        const cols = 4;
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        return {
          ...el,
          x: 44 + col * 256,
          y: 44 + row * 214,
          width: 232,
          height: 194,
          rotation: 0,
        };
      }
      if (mode === 'bento') {
        const slots = [
          { x: 40, y: 40, w: 320, h: 320 },
          { x: 380, y: 40, w: 340, h: 190 },
          { x: 740, y: 40, w: 320, h: 320 },
          { x: 380, y: 250, w: 340, h: 190 },
          { x: 40, y: 380, w: 320, h: 280 },
          { x: 740, y: 380, w: 320, h: 280 },
          { x: 380, y: 460, w: 340, h: 200 },
        ];
        const s = slots[idx % slots.length];
        return {
          ...el,
          x: s.x,
          y: s.y,
          width: s.w,
          height: s.h,
          rotation: 0,
        };
      }
      // Scrapbook Polaroid scatter
      const cols = 4;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const angles = [-3, 2, -1.5, 3, 1.5, -2.5];
      return {
        ...el,
        x: 48 + col * 248 + (row % 2 === 1 ? 18 : 0),
        y: 44 + row * 225,
        width: el.type === 'image' ? 228 : 240,
        height: el.type === 'image' ? 275 : 155,
        rotation: angles[idx % angles.length],
      };
    });

    updateBoard((prev) => ({
      ...prev,
      elements: [...arranged, ...stickers],
    }));
    notify(`Arranged into ${mode} collage layout!`);
  };

  // AI Assistant Actions
  const runAIAssistant = async (
    task: 'all' | 'actionize' | 'full-theme'
  ) => {
    setAiLoading(true);
    try {
      const promptText = aiPrompt.trim() || 'balanced dream life, wellness, career & travel';
      if (task === 'actionize') {
        const res = await apiRequest<{
          smartGoal: string;
          category: GoalCategoryId;
          actionSteps: string[];
        }>('/api/ai/actionize', {
          method: 'POST',
          body: JSON.stringify({ dream: promptText, category: aiCategory }),
        });
        setAiActionResult(res);
      } else if (task === 'full-theme') {
        const res = await apiRequest<{ theme: AIThemeResult }>('/api/ai/theme', {
          method: 'POST',
          body: JSON.stringify({ prompt: promptText, category: aiCategory }),
        });
        setAiThemeResult(res.theme);
      } else {
        const [affRes, qtRes, golRes, imgRes] = await Promise.all([
          apiRequest<{ affirmations: string[] }>('/api/ai/affirmations', {
            method: 'POST',
            body: JSON.stringify({ prompt: promptText, category: aiCategory, count: 4 }),
          }),
          apiRequest<{ quotes: Array<{ text: string; author: string }> }>('/api/ai/quotes', {
            method: 'POST',
            body: JSON.stringify({ prompt: promptText, category: aiCategory, count: 3 }),
          }),
          apiRequest<{ goals: Array<{ title: string; category: GoalCategoryId; steps: string[] }> }>(
            '/api/ai/goals',
            {
              method: 'POST',
              body: JSON.stringify({ prompt: promptText, category: aiCategory }),
            }
          ),
          apiRequest<{ images: CuratedImage[] }>('/api/ai/images', {
            method: 'POST',
            body: JSON.stringify({ prompt: promptText, category: aiCategory, limit: 4 }),
          }),
        ]);
        setAiAffirmations(affRes.affirmations);
        setAiQuotes(qtRes.quotes);
        setAiGoals(golRes.goals);
        setAiImages(imgRes.images);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'AI assistant encountered an issue', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAIThemeToBoard = () => {
    if (!aiThemeResult || !board) return;
    const t = aiThemeResult;
    const baseZ = board.elements.reduce((m, e) => Math.max(m, e.zIndex), 1);
    const additions: BoardElement[] = [];

    t.imageIds.slice(0, 2).forEach((id, i) => {
      const imgObj = CURATED_IMAGE_MAP[id];
      if (!imgObj) return;
      additions.push({
        id: `el_ai_img_${Date.now()}_${i}`,
        type: 'image',
        src: imgObj.src,
        caption: imgObj.title,
        x: 70 + i * 280,
        y: 80,
        width: 240,
        height: 295,
        rotation: i === 0 ? -2 : 2,
        zIndex: baseZ + i + 1,
        cardStyle: 'polaroid',
        borderRadius: 8,
      });
    });

    if (t.affirmations[0]) {
      additions.push({
        id: `el_ai_aff_${Date.now()}`,
        type: 'affirmation',
        text: t.affirmations[0],
        x: 650,
        y: 90,
        width: 340,
        height: 155,
        rotation: -1,
        zIndex: baseZ + 4,
        backgroundColor: '#FFF5F6',
        textColor: '#5A3A44',
        fontFamily: 'serif',
        fontSize: 18,
        textAlign: 'center',
        cardStyle: 'soft-card',
        borderRadius: 20,
      });
    }

    if (t.goals[0]) {
      additions.push({
        id: `el_ai_gol_${Date.now()}`,
        type: 'goal',
        text: t.goals[0].title,
        category: t.goals[0].category,
        completed: false,
        x: 650,
        y: 280,
        width: 340,
        height: 120,
        rotation: 1,
        zIndex: baseZ + 5,
        backgroundColor: '#FFFFFF',
        textColor: '#3D312C',
        fontFamily: 'sans',
        fontSize: 15,
        cardStyle: 'soft-card',
        borderRadius: 18,
      });
    }

    updateBoard((prev) => ({
      ...prev,
      backgroundColor: t.backgroundColor,
      backgroundPattern: t.backgroundPattern,
      elements: [...prev.elements, ...additions],
    }));
    notify('Applied AI theme palette & elements to your board!');
  };

  const addGoalElementAndSync = async (
    text: string,
    category: GoalCategoryId,
    steps: string[] = []
  ) => {
    addElement({
      type: 'goal',
      text,
      category,
      completed: false,
      x: 240,
      y: 220,
      width: 310,
      height: 120,
      rotation: 0,
      backgroundColor: '#FFFFFF',
      textColor: '#3D312C',
      fontFamily: 'sans',
      fontSize: 15,
      cardStyle: 'soft-card',
      borderRadius: 18,
    });
    try {
      await apiRequest('/api/goals', {
        method: 'POST',
        body: JSON.stringify({
          title: text,
          category,
          boardId: board?.id,
          actionSteps: steps,
        }),
      });
      refreshGoals();
    } catch {
      // non-fatal
    }
    notify('Goal pinned to board & synced with Goal Tracker!');
  };

  const filteredImages = useMemo(() => {
    return CURATED_IMAGES.filter((img) => {
      if (imgCategory !== 'all' && img.category !== imgCategory) return false;
      if (imgSearch.trim()) {
        const q = imgSearch.toLowerCase();
        return (
          img.title.toLowerCase().includes(q) ||
          img.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [imgCategory, imgSearch]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blush-400" />
        <p className="text-sm text-espresso-700/75 dark:text-cream-200/75">
          Opening your Lumina Vision Studio...
        </p>
      </div>
    );
  }

  if (loadError || !board) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-semibold">Could not load board</h2>
        <p className="text-sm text-espresso-700/75">{loadError}</p>
        <button
          onClick={onBack}
          className="px-5 py-2.5 rounded-full bg-espresso-900 text-cream-50 text-sm font-semibold"
        >
          Back to Studio
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden bg-cream-100/70 dark:bg-espresso-950">
      {/* Top Studio Bar */}
      <div className="h-14 px-3 sm:px-5 border-b border-cream-300/80 dark:border-white/10 bg-white/90 dark:bg-espresso-900/90 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-full bg-cream-100 dark:bg-white/10 flex items-center justify-center hover:scale-105 transition-transform shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={board.title}
            onChange={(e) =>
              updateBoard((prev) => ({ ...prev, title: e.target.value }), false)
            }
            className="font-serif text-base sm:text-lg font-semibold bg-transparent border-b border-transparent focus:border-blush-300 outline-none truncate max-w-[160px] sm:max-w-[260px]"
          />

          <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cream-100 dark:bg-white/10 text-[11px] font-medium text-espresso-700 dark:text-cream-200">
            {board.periodLabel}
          </span>

          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-espresso-700/70 dark:text-cream-200/65">
            {saveStatus === 'saving' ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" /> Saving...
              </>
            ) : saveStatus === 'saved' ? (
              <>
                <Cloud className="w-3 h-3 text-[#6C8468]" /> Saved
              </>
            ) : (
              'Syncing...'
            )}
          </span>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="p-2 rounded-xl hover:bg-cream-100 dark:hover:bg-white/10 disabled:opacity-35"
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="p-2 rounded-xl hover:bg-cream-100 dark:hover:bg-white/10 disabled:opacity-35"
            title="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <div className="hidden lg:flex items-center gap-1 border-l border-cream-300 dark:border-white/10 pl-2">
            <button
              onClick={() => applyAutoLayout('scrapbook')}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium hover:bg-cream-100 dark:hover:bg-white/10 flex items-center gap-1"
              title="Arrange as Scrapbook Collage"
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Collage
            </button>
            <button
              onClick={() => applyAutoLayout('bento')}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium hover:bg-cream-100 dark:hover:bg-white/10"
              title="Arrange as Bento Grid"
            >
              Bento
            </button>
            <button
              onClick={() => applyAutoLayout('grid')}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium hover:bg-cream-100 dark:hover:bg-white/10"
              title="Arrange as Clean Grid"
            >
              Grid
            </button>
          </div>

          <div className="hidden md:flex items-center gap-1 border-l border-cream-300 dark:border-white/10 pl-2">
            <button
              onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 rounded-lg hover:bg-cream-100 dark:hover:bg-white/10"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium w-10 text-center">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 rounded-lg hover:bg-cream-100 dark:hover:bg-white/10"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => persistBoard(board)}
            className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full border border-cream-300 dark:border-white/15 text-xs font-semibold hover:bg-cream-100 dark:hover:bg-white/10"
          >
            Save
          </button>

          <button
            onClick={() => {
              setSelectedId(null);
              setExportOpen(true);
            }}
            className="px-3.5 sm:px-4 py-1.5 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export & Share</span>
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Tool Rail + Drawer */}
        <aside className="w-full md:w-80 lg:w-84 border-b md:border-b-0 md:border-r border-cream-300/80 dark:border-white/10 bg-white/95 dark:bg-espresso-900/95 flex flex-col shrink-0 max-h-[42vh] md:max-h-none">
          {/* Tool Tabs */}
          <div className="grid grid-cols-6 border-b border-cream-200 dark:border-white/10 p-1.5 gap-1">
            {(
              [
                { id: 'images', icon: <ImageIcon className="w-4 h-4" />, label: 'Photos' },
                { id: 'text', icon: <Type className="w-4 h-4" />, label: 'Text' },
                { id: 'goals', icon: <Target className="w-4 h-4" />, label: 'Goals' },
                { id: 'stickers', icon: <Sticker className="w-4 h-4" />, label: 'Decor' },
                { id: 'background', icon: <Palette className="w-4 h-4" />, label: 'Canvas' },
                { id: 'ai', icon: <Wand2 className="w-4 h-4 text-blush-400" />, label: 'AI' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`py-2 rounded-xl flex flex-col items-center gap-0.5 text-[10px] font-semibold transition-all ${
                  activeTab === t.id
                    ? 'bg-blush-100/90 dark:bg-white/15 text-espresso-900 dark:text-cream-50'
                    : 'text-espresso-700/70 dark:text-cream-200/65 hover:bg-cream-100 dark:hover:bg-white/5'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* IMAGES TAB */}
            {activeTab === 'images' && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files)}
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2.5 px-4 rounded-2xl border-2 border-dashed border-blush-300 dark:border-blush-400/40 bg-blush-50/50 dark:bg-blush-400/10 text-xs font-semibold text-espresso-900 dark:text-cream-100 flex items-center justify-center gap-2 hover:bg-blush-50 transition-colors"
                >
                  <Upload className="w-4 h-4 text-blush-400" />
                  <span>Upload Your Own Photos</span>
                </button>

                <div className="flex gap-1.5">
                  <input
                    type="url"
                    value={customImageUrl}
                    onChange={(e) => setCustomImageUrl(e.target.value)}
                    placeholder="Or paste an image URL..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                  />
                  <button
                    onClick={handleAddExternalImage}
                    className="px-3 py-1.5 rounded-xl bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-espresso-700/50" />
                    <input
                      type="text"
                      value={imgSearch}
                      onChange={(e) => setImgSearch(e.target.value)}
                      placeholder="Search Paris, matcha, luxury, desk..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                    />
                  </div>
                  <select
                    value={imgCategory}
                    onChange={(e) => setImgCategory(e.target.value as 'all' | GoalCategoryId)}
                    className="w-full px-3 py-2 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                  >
                    <option value="all">All Inspiration Categories</option>
                    {GOAL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {filteredImages.map((img) => (
                    <button
                      key={img.id}
                      onClick={() =>
                        addElement({
                          type: 'image',
                          src: img.src,
                          caption: img.title,
                          x: 180,
                          y: 120,
                          width: img.aspect === 'landscape' ? 280 : 220,
                          height: img.aspect === 'landscape' ? 200 : 275,
                          rotation: 0,
                          cardStyle: 'polaroid',
                          borderRadius: 8,
                        })
                      }
                      className="group relative rounded-xl overflow-hidden border border-cream-200 dark:border-white/10 bg-cream-50 text-left hover:shadow-soft transition-all"
                    >
                      <img
                        src={img.src}
                        alt={img.title}
                        className="w-full h-28 object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="p-1.5 text-[10px] font-medium truncate text-espresso-800 dark:text-espresso-900 bg-white/90">
                        {img.title}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* TEXT, QUOTES & AFFIRMATIONS TAB */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() =>
                      addElement({
                        type: 'text',
                        text: 'My 2027 Era',
                        x: 260,
                        y: 120,
                        width: 340,
                        height: 85,
                        rotation: 0,
                        fontFamily: 'serif',
                        fontSize: 38,
                        textAlign: 'center',
                        textColor: '#3D312C',
                        cardStyle: 'none',
                      })
                    }
                    className="p-3 rounded-2xl bg-cream-100 dark:bg-white/10 text-left hover:bg-blush-100/70 transition-colors"
                  >
                    <div className="font-serif text-base font-semibold">Add Heading</div>
                    <div className="text-[11px] opacity-70">Editorial serif title</div>
                  </button>

                  <button
                    onClick={() =>
                      addElement({
                        type: 'affirmation',
                        text: 'I attract aligned opportunities with calm confidence and joy.',
                        x: 250,
                        y: 200,
                        width: 320,
                        height: 150,
                        rotation: 0,
                        backgroundColor: '#FFF5F6',
                        textColor: '#5A3A44',
                        fontFamily: 'serif',
                        fontSize: 18,
                        textAlign: 'center',
                        cardStyle: 'soft-card',
                        borderRadius: 20,
                      })
                    }
                    className="p-3 rounded-2xl bg-blush-50 dark:bg-blush-400/15 text-left hover:bg-blush-100 transition-colors"
                  >
                    <div className="font-serif text-base font-semibold">+ Affirmation</div>
                    <div className="text-[11px] opacity-70">Pastel card</div>
                  </button>
                </div>

                <div className="p-3.5 rounded-2xl bg-cream-50 dark:bg-white/5 border border-cream-200 dark:border-white/10 space-y-2.5">
                  <div className="text-xs font-semibold flex items-center gap-1.5">
                    <Quote className="w-3.5 h-3.5 text-lavender-400" /> Add Custom Quote
                  </div>
                  <textarea
                    rows={2}
                    value={customQuoteText}
                    onChange={(e) => setCustomQuoteText(e.target.value)}
                    placeholder="Type an inspiring quote..."
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={customQuoteAuthor}
                    onChange={(e) => setCustomQuoteAuthor(e.target.value)}
                    placeholder="Author (optional)"
                    className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                  />
                  <button
                    onClick={() => {
                      if (!customQuoteText.trim()) return;
                      addElement({
                        type: 'quote',
                        text: customQuoteText.trim(),
                        author: customQuoteAuthor.trim() || undefined,
                        x: 240,
                        y: 180,
                        width: 320,
                        height: 155,
                        rotation: 0,
                        backgroundColor: '#F8F6FE',
                        textColor: '#4E3F6B',
                        fontFamily: 'serif',
                        fontSize: 18,
                        textAlign: 'center',
                        cardStyle: 'glass',
                        borderRadius: 20,
                      });
                      setCustomQuoteText('');
                      setCustomQuoteAuthor('');
                    }}
                    className="w-full py-2 rounded-xl bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-xs font-semibold"
                  >
                    Pin Quote Card
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-wider font-semibold opacity-60">
                    Quick Affirmations
                  </div>
                  {GOAL_CATEGORIES.slice(0, 5).map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() =>
                        addElement({
                          type: 'affirmation',
                          text: cat.sampleAffirmation,
                          x: 240,
                          y: 200,
                          width: 310,
                          height: 145,
                          rotation: 0,
                          backgroundColor: cat.bgSoft,
                          textColor: '#3D312C',
                          fontFamily: 'serif',
                          fontSize: 17,
                          textAlign: 'center',
                          cardStyle: 'soft-card',
                          borderRadius: 20,
                        })
                      }
                      className="w-full p-2.5 rounded-xl border border-cream-200 dark:border-white/10 bg-white dark:bg-white/5 text-left text-xs hover:border-blush-300 transition-colors"
                    >
                      “{cat.sampleAffirmation}”
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* GOALS TAB */}
            {activeTab === 'goals' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-cream-50 dark:bg-white/5 border border-cream-200 dark:border-white/10 space-y-2.5">
                  <div className="text-xs font-semibold">Pin a Personal Goal Card</div>
                  <textarea
                    rows={2}
                    value={customGoalText}
                    onChange={(e) => setCustomGoalText(e.target.value)}
                    placeholder="e.g. Save $10,000 or run a 10K..."
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                  />
                  <select
                    value={customGoalCat}
                    onChange={(e) => setCustomGoalCat(e.target.value as GoalCategoryId)}
                    className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                  >
                    {GOAL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      if (!customGoalText.trim()) return;
                      addGoalElementAndSync(customGoalText.trim(), customGoalCat);
                      setCustomGoalText('');
                    }}
                    className="w-full py-2 rounded-xl bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-xs font-semibold"
                  >
                    + Add & Sync Goal
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-wider font-semibold opacity-60">
                    Category Templates
                  </div>
                  {GOAL_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => addGoalElementAndSync(cat.sampleGoal, cat.id)}
                      className="w-full p-2.5 rounded-xl border border-cream-200 dark:border-white/10 bg-white dark:bg-white/5 text-left hover:border-blush-300 transition-colors"
                    >
                      <span
                        className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold mb-1"
                        style={{ backgroundColor: cat.bgSoft, color: cat.color }}
                      >
                        {cat.shortLabel}
                      </span>
                      <div className="text-xs font-medium">{cat.sampleGoal}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STICKERS TAB */}
            {activeTab === 'stickers' && (
              <div className="grid grid-cols-2 gap-2.5">
                {STICKERS.map((st) => (
                  <button
                    key={st.id}
                    onClick={() =>
                      addElement({
                        type: 'sticker',
                        stickerId: st.id,
                        x: 240,
                        y: 180,
                        width: st.defaultWidth,
                        height: st.defaultHeight,
                        rotation: 0,
                      })
                    }
                    className="p-3 rounded-2xl border border-cream-200 dark:border-white/10 bg-cream-50/70 dark:bg-white/5 hover:bg-blush-50/70 flex flex-col items-center gap-2 transition-colors"
                  >
                    <div
                      className="w-16 h-12 flex items-center justify-center"
                      dangerouslySetInnerHTML={{ __html: st.svg }}
                    />
                    <span className="text-[11px] font-medium text-center">{st.label}</span>
                  </button>
                ))}
              </div>
            )}

            {/* BACKGROUND & PATTERNS TAB */}
            {activeTab === 'background' && (
              <div className="space-y-5">
                <div>
                  <div className="text-xs font-semibold mb-2.5">Canvas Background Color</div>
                  <div className="grid grid-cols-3 gap-2">
                    {PASTEL_BACKGROUNDS.map((bg) => (
                      <button
                        key={bg.value}
                        onClick={() =>
                          updateBoard((prev) => ({ ...prev, backgroundColor: bg.value }))
                        }
                        className={`p-2 rounded-xl border text-left transition-all ${
                          board.backgroundColor === bg.value
                            ? 'border-blush-400 ring-2 ring-blush-200'
                            : 'border-cream-300/70 dark:border-white/10'
                        }`}
                      >
                        <div
                          className="w-full h-7 rounded-lg border border-black/10 mb-1"
                          style={{ backgroundColor: bg.value }}
                        />
                        <div className="text-[10px] font-medium truncate">{bg.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold mb-2.5">Texture & Pattern</div>
                  <div className="grid grid-cols-2 gap-2">
                    {PATTERNS.map((pat) => (
                      <button
                        key={pat.id}
                        onClick={() =>
                          updateBoard((prev) => ({ ...prev, backgroundPattern: pat.id }))
                        }
                        className={`px-3 py-2.5 rounded-xl border text-xs font-medium text-left transition-all ${
                          board.backgroundPattern === pat.id
                            ? 'border-blush-400 bg-blush-50/70 dark:bg-blush-400/15'
                            : 'border-cream-300/70 dark:border-white/10 bg-white dark:bg-white/5'
                        }`}
                      >
                        {pat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold mb-2">Collage Quick Layouts</div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => applyAutoLayout('scrapbook')}
                      className="py-2 rounded-xl bg-cream-100 dark:bg-white/10 text-xs font-semibold"
                    >
                      Scrapbook
                    </button>
                    <button
                      onClick={() => applyAutoLayout('bento')}
                      className="py-2 rounded-xl bg-cream-100 dark:bg-white/10 text-xs font-semibold"
                    >
                      Bento
                    </button>
                    <button
                      onClick={() => applyAutoLayout('grid')}
                      className="py-2 rounded-xl bg-cream-100 dark:bg-white/10 text-xs font-semibold"
                    >
                      Grid
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-cream-200 dark:border-white/10 space-y-2.5">
                  <div className="text-xs font-semibold">Board Details & Timeframe</div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={board.timeframe}
                      onChange={(e) =>
                        updateBoard(
                          (prev) => ({
                            ...prev,
                            timeframe: e.target.value as BoardData['timeframe'],
                          }),
                          false
                        )
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                    >
                      <option value="yearly">Yearly</option>
                      <option value="monthly">Monthly</option>
                      <option value="custom">Custom</option>
                    </select>
                    <input
                      type="text"
                      value={board.periodLabel}
                      onChange={(e) =>
                        updateBoard((prev) => ({ ...prev, periodLabel: e.target.value }), false)
                      }
                      placeholder="e.g. 2027"
                      className="px-2.5 py-1.5 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={board.description || ''}
                    onChange={(e) =>
                      updateBoard((prev) => ({ ...prev, description: e.target.value }), false)
                    }
                    placeholder="Board intention or description..."
                    className="w-full p-2 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                  />
                </div>
              </div>
            )}

            {/* AI ASSISTANT TAB */}
            {activeTab === 'ai' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-blush-50 to-lavender-50 dark:from-blush-400/10 dark:to-lavender-400/10 border border-blush-200 dark:border-white/15 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Sparkles className="w-4 h-4 text-blush-400" />
                    <span>Lumina AI Vision Co-Pilot</span>
                  </div>
                  <textarea
                    rows={2}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Describe a dream, goal, or aesthetic (e.g. Pilates, peaceful luxury, Paris trip, launching my studio)..."
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                  />
                  <select
                    value={aiCategory}
                    onChange={(e) => setAiCategory(e.target.value as GoalCategoryId)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                  >
                    {GOAL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      disabled={aiLoading}
                      onClick={() => runAIAssistant('all')}
                      className="py-2 px-2.5 rounded-xl bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-[11px] font-semibold flex items-center justify-center gap-1"
                    >
                      {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                      Inspire Me
                    </button>
                    <button
                      disabled={aiLoading}
                      onClick={() => runAIAssistant('full-theme')}
                      className="py-2 px-2.5 rounded-xl bg-white dark:bg-white/15 border border-blush-300 text-[11px] font-semibold"
                    >
                      Generate Theme
                    </button>
                    <button
                      disabled={aiLoading || !aiPrompt.trim()}
                      onClick={() => runAIAssistant('actionize')}
                      className="col-span-2 py-2 px-2.5 rounded-xl bg-lavender-100 dark:bg-lavender-400/20 text-espresso-900 dark:text-cream-100 text-[11px] font-semibold disabled:opacity-50"
                    >
                      Turn Vague Dream Into Actionable Steps
                    </button>
                  </div>
                </div>

                {aiThemeResult && (
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-white/5 border border-blush-200 dark:border-white/15 space-y-2">
                    <div className="text-xs font-semibold">Theme: {aiThemeResult.title}</div>
                    <p className="text-[11px] opacity-75">{aiThemeResult.description}</p>
                    <button
                      onClick={applyAIThemeToBoard}
                      className="w-full py-2 rounded-xl bg-blush-300/80 hover:bg-blush-300 text-espresso-900 text-xs font-semibold"
                    >
                      Apply Palette & Elements to Board
                    </button>
                  </div>
                )}

                {aiActionResult && (
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-white/5 border border-lavender-200 dark:border-white/15 space-y-2">
                    <div className="text-xs font-semibold">{aiActionResult.smartGoal}</div>
                    <ul className="text-[11px] space-y-1 list-disc pl-4 opacity-80">
                      {aiActionResult.actionSteps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                    <button
                      onClick={() =>
                        addGoalElementAndSync(
                          aiActionResult.smartGoal,
                          aiActionResult.category,
                          aiActionResult.actionSteps
                        )
                      }
                      className="w-full py-1.5 rounded-xl bg-espresso-900 text-cream-50 text-[11px] font-semibold"
                    >
                      + Pin Goal & Sync Steps
                    </button>
                  </div>
                )}

                {aiAffirmations.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] uppercase tracking-wider font-semibold opacity-60">
                      AI Affirmations (Click to Pin)
                    </div>
                    {aiAffirmations.map((aff, i) => (
                      <button
                        key={i}
                        onClick={() =>
                          addElement({
                            type: 'affirmation',
                            text: aff,
                            x: 240,
                            y: 200,
                            width: 310,
                            height: 145,
                            rotation: 0,
                            backgroundColor: '#FFF5F6',
                            textColor: '#5A3A44',
                            fontFamily: 'serif',
                            fontSize: 17,
                            textAlign: 'center',
                            cardStyle: 'soft-card',
                            borderRadius: 20,
                          })
                        }
                        className="w-full p-2.5 rounded-xl bg-blush-50/70 dark:bg-white/5 border border-blush-200/70 dark:border-white/10 text-left text-xs hover:shadow-sm"
                      >
                        + “{aff}”
                      </button>
                    ))}
                  </div>
                )}

                {aiGoals.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] uppercase tracking-wider font-semibold opacity-60">
                      Suggested Goals
                    </div>
                    {aiGoals.map((g, i) => (
                      <button
                        key={i}
                        onClick={() => addGoalElementAndSync(g.title, g.category, g.steps)}
                        className="w-full p-2.5 rounded-xl bg-sage-50/70 dark:bg-white/5 border border-sage-200 dark:border-white/10 text-left text-xs"
                      >
                        + {g.title}
                      </button>
                    ))}
                  </div>
                )}

                {aiQuotes.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] uppercase tracking-wider font-semibold opacity-60">
                      Recommended Quotes
                    </div>
                    {aiQuotes.map((q, i) => (
                      <button
                        key={i}
                        onClick={() =>
                          addElement({
                            type: 'quote',
                            text: q.text,
                            author: q.author,
                            x: 250,
                            y: 180,
                            width: 320,
                            height: 150,
                            rotation: 0,
                            backgroundColor: '#F8F6FE',
                            textColor: '#4E3F6B',
                            fontFamily: 'serif',
                            fontSize: 18,
                            textAlign: 'center',
                            cardStyle: 'glass',
                            borderRadius: 20,
                          })
                        }
                        className="w-full p-2.5 rounded-xl bg-lavender-50/70 dark:bg-white/5 border border-lavender-200/70 dark:border-white/10 text-left text-xs"
                      >
                        + “{q.text}”
                      </button>
                    ))}
                  </div>
                )}

                {aiImages.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] uppercase tracking-wider font-semibold opacity-60">
                      Recommended Visuals
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {aiImages.map((img) => (
                        <button
                          key={img.id}
                          onClick={() =>
                            addElement({
                              type: 'image',
                              src: img.src,
                              caption: img.title,
                              x: 200,
                              y: 130,
                              width: 230,
                              height: 275,
                              rotation: 0,
                              cardStyle: 'polaroid',
                              borderRadius: 8,
                            })
                          }
                          className="rounded-xl overflow-hidden border border-cream-200 bg-white"
                        >
                          <img src={img.src} alt={img.title} className="w-full h-24 object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Center Interactive Canvas Stage */}
        <main
          className="flex-1 overflow-auto p-6 sm:p-10 flex items-center justify-center relative"
          onPointerDown={() => {
            setSelectedId(null);
            setEditingTextId(null);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileUpload(e.dataTransfer.files);
          }}
        >
          <div
            style={{
              width: CANVAS_W * zoom,
              height: CANVAS_H * zoom,
              flexShrink: 0,
            }}
          >
            <div
              ref={canvasRef}
              className={`relative rounded-[28px] overflow-hidden shadow-float border border-black/10 origin-top-left board-pattern-${board.backgroundPattern}`}
              style={{
                width: CANVAS_W,
                height: CANVAS_H,
                backgroundColor: board.backgroundColor,
                transform: `scale(${zoom})`,
              }}
            >
              {board.elements.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 pointer-events-none">
                  <Sparkles className="w-8 h-8 text-blush-300 mb-3" />
                  <p className="font-serif text-2xl text-espresso-800/70">
                    Your vision canvas is ready
                  </p>
                  <p className="text-sm text-espresso-700/55 mt-1">
                    Add photos, quotes, affirmations, stickers, or ask the AI co-pilot on the left.
                  </p>
                </div>
              )}

              {board.elements.map((el) => {
                const isSelected = selectedId === el.id;
                const isEditing = editingTextId === el.id;
                return (
                  <div
                    key={el.id}
                    onPointerDown={(e) => startInteraction(e, el, 'move')}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      if (el.type !== 'image' && el.type !== 'sticker' && !el.locked) {
                        setEditingTextId(el.id);
                      }
                    }}
                    style={{
                      position: 'absolute',
                      left: el.x,
                      top: el.y,
                      width: el.width,
                      height: el.height,
                      transform: `rotate(${el.rotation}deg)`,
                      zIndex: el.zIndex,
                      cursor: el.locked ? 'default' : 'grab',
                    }}
                    className={`group select-none ${
                      isSelected ? 'ring-2 ring-blush-400 ring-offset-2 ring-offset-transparent' : ''
                    }`}
                  >
                    <BoardElementRenderer
                      element={el}
                      interactive
                      isEditingText={isEditing}
                      onToggleGoal={async (id) => {
                        const target = board.elements.find((x) => x.id === id);
                        if (!target) return;
                        const nextDone = !target.completed;
                        updateBoard((prev) => ({
                          ...prev,
                          elements: prev.elements.map((x) =>
                            x.id === id ? { ...x, completed: nextDone } : x
                          ),
                        }));
                        if (nextDone) notify('Goal marked completed!');
                      }}
                      onTextChange={(id, txt) => {
                        setBoard((prev) =>
                          prev
                            ? {
                                ...prev,
                                elements: prev.elements.map((x) =>
                                  x.id === id ? { ...x, text: txt } : x
                                ),
                              }
                            : prev
                        );
                      }}
                      onFinishEdit={() => {
                        setEditingTextId(null);
                        if (board) scheduleSave(board);
                      }}
                    />

                    {/* Selection Handles */}
                    {isSelected && !el.locked && (
                      <>
                        {/* Rotate Handle */}
                        <div
                          onPointerDown={(e) => startInteraction(e, el, 'rotate')}
                          className="absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white border border-blush-400 shadow-md flex items-center justify-center cursor-grab text-blush-400"
                          title="Drag to rotate"
                        >
                          <RotateCw className="w-3 h-3" />
                        </div>

                        {/* Resize Handle */}
                        <div
                          onPointerDown={(e) => startInteraction(e, el, 'resize')}
                          className="absolute -bottom-2 -right-2 w-5 h-5 rounded-full bg-blush-400 border-2 border-white shadow-md cursor-nwse-resize"
                          title="Drag to resize"
                        />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        {/* Right Element Inspector Panel */}
        {selectedElement && (
          <aside className="w-full md:w-72 border-t md:border-t-0 md:border-l border-cream-300/80 dark:border-white/10 bg-white/95 dark:bg-espresso-900/95 p-4 overflow-y-auto shrink-0 space-y-4 max-h-[34vh] md:max-h-none">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest font-semibold text-blush-400">
                {selectedElement.type} Style
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => patchSelected({ locked: !selectedElement.locked })}
                  className="p-1.5 rounded-lg hover:bg-cream-100 dark:hover:bg-white/10"
                  title={selectedElement.locked ? 'Unlock' : 'Lock position'}
                >
                  {selectedElement.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => {
                    const maxZ = board.elements.reduce((m, e) => Math.max(m, e.zIndex), 1);
                    addElement({
                      ...selectedElement,
                      x: selectedElement.x + 24,
                      y: selectedElement.y + 24,
                    });
                    void maxZ;
                  }}
                  className="p-1.5 rounded-lg hover:bg-cream-100 dark:hover:bg-white/10"
                  title="Duplicate element"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    updateBoard((prev) => ({
                      ...prev,
                      elements: prev.elements.filter((e) => e.id !== selectedElement.id),
                    }));
                    setSelectedId(null);
                  }}
                  className="p-1.5 rounded-lg hover:bg-blush-50 text-blush-400"
                  title="Delete element"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Text editing shortcut */}
            {selectedElement.type !== 'image' && selectedElement.type !== 'sticker' && (
              <div>
                <label className="block text-[11px] font-semibold mb-1">Content</label>
                <textarea
                  rows={3}
                  value={selectedElement.text || ''}
                  onChange={(e) => patchSelected({ text: e.target.value })}
                  className="w-full p-2 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                />
              </div>
            )}

            {selectedElement.type === 'image' && (
              <div>
                <label className="block text-[11px] font-semibold mb-1">Photo Caption</label>
                <input
                  type="text"
                  value={selectedElement.caption || ''}
                  onChange={(e) => patchSelected({ caption: e.target.value })}
                  placeholder="Optional caption..."
                  className="w-full px-2.5 py-1.5 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300 dark:border-white/15 text-xs outline-none"
                />
              </div>
            )}

            {/* Card Style */}
            {selectedElement.type !== 'sticker' && (
              <div>
                <label className="block text-[11px] font-semibold mb-1.5">Frame / Card Style</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['polaroid', 'soft-card', 'glass', 'taped', 'editorial', 'none'] as CardStyle[]).map(
                    (cs) => (
                      <button
                        key={cs}
                        onClick={() => patchSelected({ cardStyle: cs })}
                        className={`py-1.5 px-1 rounded-lg text-[10px] font-semibold capitalize border ${
                          (selectedElement.cardStyle || 'soft-card') === cs
                            ? 'border-blush-400 bg-blush-50 text-espresso-900'
                            : 'border-cream-200 dark:border-white/10'
                        }`}
                      >
                        {cs}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Font & Text Styling */}
            {selectedElement.type !== 'image' && selectedElement.type !== 'sticker' && (
              <>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['serif', 'sans', 'script'] as FontFamily[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => patchSelected({ fontFamily: f })}
                      className={`py-1.5 rounded-lg text-xs border capitalize ${
                        (selectedElement.fontFamily || 'sans') === f
                          ? 'border-blush-400 bg-blush-50 text-espresso-900 font-semibold'
                          : 'border-cream-200 dark:border-white/10'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => patchSelected({ textAlign: 'left' })}
                      className="p-1.5 rounded-lg border border-cream-200 dark:border-white/10"
                    >
                      <AlignLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => patchSelected({ textAlign: 'center' })}
                      className="p-1.5 rounded-lg border border-cream-200 dark:border-white/10"
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => patchSelected({ textAlign: 'right' })}
                      className="p-1.5 rounded-lg border border-cream-200 dark:border-white/10"
                    >
                      <AlignRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="number"
                    min={12}
                    max={64}
                    value={selectedElement.fontSize || 18}
                    onChange={(e) => patchSelected({ fontSize: Number(e.target.value) })}
                    className="w-16 px-2 py-1 rounded-lg bg-cream-50 dark:bg-white/10 border border-cream-200 text-xs text-center"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold mb-1.5">Card Background</label>
                  <div className="flex flex-wrap gap-1.5">
                    {CARD_BG_SWATCHES.map((c) => (
                      <button
                        key={c}
                        onClick={() => patchSelected({ backgroundColor: c })}
                        className="w-6 h-6 rounded-full border border-black/15"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold mb-1.5">Text Color</label>
                  <div className="flex flex-wrap gap-1.5">
                    {TEXT_COLOR_SWATCHES.map((c) => (
                      <button
                        key={c}
                        onClick={() => patchSelected({ textColor: c })}
                        className="w-6 h-6 rounded-full border border-black/15"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Rotation, Radius & Layering */}
            <div className="space-y-2.5 pt-2 border-t border-cream-200 dark:border-white/10">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span>Rotation</span>
                  <span>{selectedElement.rotation}°</span>
                </div>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  value={selectedElement.rotation}
                  onChange={(e) => patchSelected({ rotation: Number(e.target.value) })}
                  className="w-full accent-blush-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span>Opacity</span>
                  <span>{Math.round((selectedElement.opacity ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={100}
                  value={Math.round((selectedElement.opacity ?? 1) * 100)}
                  onChange={(e) => patchSelected({ opacity: Number(e.target.value) / 100 })}
                  className="w-full accent-blush-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => patchSelected({ zIndex: selectedElement.zIndex + 1 })}
                  className="py-1.5 rounded-xl bg-cream-100 dark:bg-white/10 text-[11px] font-medium flex items-center justify-center gap-1"
                >
                  <ArrowUp className="w-3 h-3" /> Forward
                </button>
                <button
                  onClick={() => patchSelected({ zIndex: Math.max(1, selectedElement.zIndex - 1) })}
                  className="py-1.5 rounded-xl bg-cream-100 dark:bg-white/10 text-[11px] font-medium flex items-center justify-center gap-1"
                >
                  <ArrowDown className="w-3 h-3" /> Backward
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        board={board}
        canvasRef={canvasRef}
        canvasWidth={CANVAS_W}
        canvasHeight={CANVAS_H}
        onTogglePublic={(isPublic) => updateBoard((prev) => ({ ...prev, isPublic }), false)}
      />
    </div>
  );
}
