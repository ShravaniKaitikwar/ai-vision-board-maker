import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Copy, Download, Loader2, Sparkles } from 'lucide-react';
import type { BoardData } from '../types';
import { apiRequest } from '../utils/api';
import { BoardElementRenderer } from './BoardElementRenderer';
import { useApp } from '../context/AppContext';
import { ExportModal } from './ExportModal';

interface SharedBoardViewProps {
  shareId: string;
  onBackHome: () => void;
  onOpenedRemixedBoard: (boardId: string) => void;
}

export function SharedBoardView({
  shareId,
  onBackHome,
  onOpenedRemixedBoard,
}: SharedBoardViewProps) {
  const { user, loginDemo, refreshBoards, notify } = useApp();
  const [board, setBoard] = useState<BoardData | null>(null);
  const [ownerName, setOwnerName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [remixing, setRemixing] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLoading(true);
    apiRequest<{ board: BoardData; ownerName: string }>(`/api/share/${shareId}`)
      .then((res) => {
        setBoard(res.board);
        setOwnerName(res.ownerName);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Shared board not found.');
      })
      .finally(() => setLoading(false));
  }, [shareId]);

  const handleRemix = async () => {
    setRemixing(true);
    try {
      if (!user) {
        await loginDemo();
      }
      const res = await apiRequest<{ board: BoardData }>(`/api/share/${shareId}/remix`, {
        method: 'POST',
      });
      await refreshBoards();
      notify('Board saved to your studio!');
      onOpenedRemixedBoard(res.board.id);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not remix board', 'error');
    } finally {
      setRemixing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-blush-400" />
      </div>
    );
  }

  if (error || !board) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold">Board Unavailable</h1>
        <p className="text-sm text-espresso-700/80 dark:text-cream-200/75">
          {error || 'This vision board is private or does not exist.'}
        </p>
        <button
          onClick={onBackHome}
          className="px-6 py-2.5 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-sm font-semibold"
        >
          Back to Lumina Studio
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackHome}
            className="w-9 h-9 rounded-full bg-white dark:bg-white/10 border border-cream-300 dark:border-white/15 flex items-center justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-espresso-700/70 dark:text-cream-200/70">
              <Sparkles className="w-3.5 h-3.5 text-blush-400" />
              <span>Shared by {ownerName} • {board.periodLabel}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-espresso-900 dark:text-cream-50">
              {board.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setExportOpen(true)}
            className="px-4 py-2.5 rounded-full bg-white dark:bg-white/10 border border-cream-300 dark:border-white/15 text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download / Wallpaper</span>
          </button>
          <button
            onClick={handleRemix}
            disabled={remixing}
            className="px-5 py-2.5 rounded-full bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-xs font-semibold flex items-center gap-1.5"
          >
            {remixing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Remix to My Studio</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto pb-4">
        <div
          ref={canvasRef}
          className={`relative mx-auto rounded-3xl overflow-hidden shadow-float border border-cream-300/80 board-pattern-${board.backgroundPattern}`}
          style={{
            width: 1100,
            height: 700,
            backgroundColor: board.backgroundColor,
          }}
        >
          {board.elements.map((el) => (
            <div
              key={el.id}
              style={{
                position: 'absolute',
                left: el.x,
                top: el.y,
                width: el.width,
                height: el.height,
                transform: `rotate(${el.rotation}deg)`,
                zIndex: el.zIndex,
              }}
            >
              <BoardElementRenderer element={el} />
            </div>
          ))}
        </div>
      </div>

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        board={board}
        canvasRef={canvasRef}
        canvasWidth={1100}
        canvasHeight={700}
      />
    </div>
  );
}
