import React, { useEffect, useRef, useState } from 'react';
import type { BoardBackgroundPattern, BoardElement } from '../types';
import { BoardElementRenderer } from './BoardElementRenderer';

interface ScaledBoardPreviewProps {
  backgroundColor: string;
  backgroundPattern: BoardBackgroundPattern;
  elements: Array<Omit<BoardElement, 'id'> & { id?: string }>;
  idPrefix?: string;
}

export function ScaledBoardPreview({
  backgroundColor,
  backgroundPattern,
  elements,
  idPrefix = 'prev',
}: ScaledBoardPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.45);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const update = () => {
      if (node.clientWidth > 0) {
        setScale(node.clientWidth / 1100);
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden">
      <div
        className={`absolute top-0 left-0 origin-top-left board-pattern-${backgroundPattern}`}
        style={{
          width: 1100,
          height: 700,
          backgroundColor,
          transform: `scale(${scale})`,
        }}
      >
        {elements.map((el, idx) => (
          <div
            key={el.id || `${idPrefix}-${idx}`}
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
            <BoardElementRenderer element={{ ...el, id: el.id || `${idPrefix}-${idx}` }} />
          </div>
        ))}
      </div>
    </div>
  );
}
