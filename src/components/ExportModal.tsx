import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  Monitor,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import type { BoardData } from '../types';
import {
  exportBoardAsJpg,
  exportBoardAsPdf,
  exportBoardAsPng,
  exportBoardAsWallpaper,
} from '../utils/exportBoard';
import { useApp } from '../context/AppContext';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  board: BoardData;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  canvasWidth: number;
  canvasHeight: number;
  onTogglePublic?: (isPublic: boolean) => void;
}

export function ExportModal({
  open,
  onClose,
  board,
  canvasRef,
  canvasWidth,
  canvasHeight,
  onTogglePublic,
}: ExportModalProps) {
  const { notify } = useApp();
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const shareUrl = `${window.location.origin}/?share=${board.shareId}`;

  const runExport = async (key: string, fn: () => Promise<void>, successMsg: string) => {
    if (!canvasRef.current) {
      notify('Canvas is not ready yet. Please try again.', 'error');
      return;
    }
    setBusyAction(key);
    try {
      await fn();
      notify(successMsg);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Export failed. Check images and retry.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      notify('Shareable vision board link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('Could not copy automatically — copy from the URL box.', 'info');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: board.title,
          text: `Explore my "${board.title}" vision board on Lumina Studio`,
          url: shareUrl,
        });
      } catch {
        // user dismissed
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-950/50 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-cream-50 dark:bg-espresso-900 border border-cream-300 dark:border-white/10 shadow-float p-6 sm:p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-cream-200/70 dark:bg-white/10 flex items-center justify-center"
          aria-label="Close export modal"
        >
          <X className="w-4 h-4" />
        </button>

        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-espresso-900 dark:text-cream-50">
          Export, Wallpaper & Share
        </h2>
        <p className="text-xs text-espresso-700/75 dark:text-cream-200/70 mt-1">
          Download high-resolution prints or frame your board so you see your dreams every day.
        </p>

        {/* Download Formats */}
        <div className="mt-6">
          <h3 className="text-xs uppercase tracking-widest font-semibold text-espresso-700/70 dark:text-cream-200/60 mb-3">
            High-Resolution Downloads
          </h3>
          <div className="grid sm:grid-cols-3 gap-3">
            <button
              disabled={!!busyAction}
              onClick={() =>
                runExport(
                  'png',
                  () => exportBoardAsPng(canvasRef.current!, board.title),
                  'Downloaded high-res PNG!'
                )
              }
              className="p-4 rounded-2xl bg-white dark:bg-white/5 border border-cream-300/80 dark:border-white/10 hover:border-blush-300 text-left transition-all flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <ImageIcon className="w-5 h-5 text-blush-400" />
                {busyAction === 'png' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 opacity-50" />
                )}
              </div>
              <div className="font-semibold text-sm">PNG Image</div>
              <div className="text-[11px] text-espresso-700/70 dark:text-cream-200/65">
                2x crisp lossless quality
              </div>
            </button>

            <button
              disabled={!!busyAction}
              onClick={() =>
                runExport(
                  'jpg',
                  () => exportBoardAsJpg(canvasRef.current!, board.title, board.backgroundColor),
                  'Downloaded high-res JPG!'
                )
              }
              className="p-4 rounded-2xl bg-white dark:bg-white/5 border border-cream-300/80 dark:border-white/10 hover:border-lavender-300 text-left transition-all flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <ImageIcon className="w-5 h-5 text-lavender-400" />
                {busyAction === 'jpg' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 opacity-50" />
                )}
              </div>
              <div className="font-semibold text-sm">JPG Image</div>
              <div className="text-[11px] text-espresso-700/70 dark:text-cream-200/65">
                Compact for sharing & photos
              </div>
            </button>

            <button
              disabled={!!busyAction}
              onClick={() =>
                runExport(
                  'pdf',
                  () => exportBoardAsPdf(canvasRef.current!, board.title, canvasWidth, canvasHeight),
                  'Exported print-ready PDF!'
                )
              }
              className="p-4 rounded-2xl bg-white dark:bg-white/5 border border-cream-300/80 dark:border-white/10 hover:border-sage-300 text-left transition-all flex flex-col gap-2"
            >
              <div className="flex items-center justify-between">
                <FileText className="w-5 h-5 text-[#6C8468]" />
                {busyAction === 'pdf' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 opacity-50" />
                )}
              </div>
              <div className="font-semibold text-sm">Print PDF</div>
              <div className="text-[11px] text-espresso-700/70 dark:text-cream-200/65">
                Ready for framing or desk pinboard
              </div>
            </button>
          </div>
        </div>

        {/* Wallpaper Section */}
        <div className="mt-6">
          <h3 className="text-xs uppercase tracking-widest font-semibold text-espresso-700/70 dark:text-cream-200/60 mb-3">
            Set As Wallpaper (Smart Framed)
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              disabled={!!busyAction}
              onClick={() =>
                runExport(
                  'desktop',
                  () =>
                    exportBoardAsWallpaper(
                      canvasRef.current!,
                      board.title,
                      'desktop',
                      board.backgroundColor
                    ),
                  'Desktop Wallpaper (1920×1080) downloaded!'
                )
              }
              className="p-4 rounded-2xl bg-gradient-to-br from-cream-100 to-white dark:from-white/5 dark:to-white/[0.02] border border-cream-300/80 dark:border-white/10 hover:shadow-soft text-left flex items-center gap-3.5"
            >
              <div className="w-11 h-11 rounded-2xl bg-blush-100 dark:bg-blush-400/20 flex items-center justify-center shrink-0">
                {busyAction === 'desktop' ? (
                  <Loader2 className="w-5 h-5 animate-spin text-blush-400" />
                ) : (
                  <Monitor className="w-5 h-5 text-blush-400" />
                )}
              </div>
              <div>
                <div className="font-semibold text-sm">Desktop Wallpaper</div>
                <div className="text-[11px] text-espresso-700/70 dark:text-cream-200/65">
                  1920 × 1080 widescreen pastel frame
                </div>
              </div>
            </button>

            <button
              disabled={!!busyAction}
              onClick={() =>
                runExport(
                  'phone',
                  () =>
                    exportBoardAsWallpaper(
                      canvasRef.current!,
                      board.title,
                      'phone',
                      board.backgroundColor
                    ),
                  'Phone Wallpaper (1080×1920) downloaded!'
                )
              }
              className="p-4 rounded-2xl bg-gradient-to-br from-lavender-50 to-white dark:from-white/5 dark:to-white/[0.02] border border-cream-300/80 dark:border-white/10 hover:shadow-soft text-left flex items-center gap-3.5"
            >
              <div className="w-11 h-11 rounded-2xl bg-lavender-100 dark:bg-lavender-400/20 flex items-center justify-center shrink-0">
                {busyAction === 'phone' ? (
                  <Loader2 className="w-5 h-5 animate-spin text-lavender-400" />
                ) : (
                  <Smartphone className="w-5 h-5 text-lavender-400" />
                )}
              </div>
              <div>
                <div className="font-semibold text-sm">Phone Lockscreen</div>
                <div className="text-[11px] text-espresso-700/70 dark:text-cream-200/65">
                  1080 × 1920 vertical aesthetic frame
                </div>
              </div>
            </button>
          </div>
          <p className="text-[11px] text-espresso-700/70 dark:text-cream-200/65 mt-2">
            Tip: After downloading, right-click the image on Windows/Mac and choose “Set as Desktop Background”, or set as Lock Screen in Photos on iOS/Android.
          </p>
        </div>

        {/* Share Link */}
        <div className="mt-6 p-4 rounded-2xl bg-white dark:bg-white/5 border border-cream-300/80 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-blush-400" />
              <span className="text-sm font-semibold">Share Vision Board</span>
            </div>
            {onTogglePublic && (
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={board.isPublic}
                  onChange={(e) => onTogglePublic(e.target.checked)}
                  className="accent-blush-400"
                />
                <span>Public link enabled</span>
              </label>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 px-3 py-2 rounded-xl bg-cream-50 dark:bg-espresso-950/60 border border-cream-300/70 dark:border-white/15 text-xs select-all outline-none"
            />
            <button
              onClick={handleCopyLink}
              className="px-4 py-2 rounded-xl bg-espresso-900 dark:bg-cream-100 text-cream-50 dark:text-espresso-900 text-xs font-semibold flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={handleNativeShare}
              className="px-3.5 py-2 rounded-xl border border-cream-300 dark:border-white/15 text-xs font-semibold"
            >
              Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
