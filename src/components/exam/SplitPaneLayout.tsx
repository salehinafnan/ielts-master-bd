'use client';

import React, { useState, useRef, useCallback } from 'react';
import { GripVertical } from 'lucide-react';
import { useExamStore, ExamContrast } from '@/store/useExamStore';
import { INSPERA_CONTRAST_THEMES } from '@/components/exam/inspera-theme';

interface SplitPaneLayoutProps {
  leftPane: React.ReactNode;
  rightPane: React.ReactNode;
  mobileView: 'left' | 'right';
  leftClassName?: string;
  rightClassName?: string;
  initialLeftPercent?: number;
  minLeftPercent?: number;
  maxLeftPercent?: number;
}

export const SplitPaneLayout = React.memo(function SplitPaneLayout({
  leftPane,
  rightPane,
  mobileView,
  leftClassName = '',
  rightClassName = '',
  initialLeftPercent = 50,
  minLeftPercent = 28,
  maxLeftPercent = 72,
}: SplitPaneLayoutProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [leftPercent, setLeftPercent] = useState<number>(initialLeftPercent);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const examContrast: ExamContrast = useExamStore((state) => state.examContrast ?? 'white');
  const theme = INSPERA_CONTRAST_THEMES[examContrast];

  const updateWidthFromClientX = useCallback(
    (clientX: number) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(maxLeftPercent, Math.max(minLeftPercent, pct));
      setLeftPercent(Math.round(clamped * 10) / 10);
    },
    [maxLeftPercent, minLeftPercent]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      updateWidthFromClientX(moveEvent.clientX);
    };

    const handlePointerUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setLeftPercent((prev) => Math.max(minLeftPercent, prev - 3));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setLeftPercent((prev) => Math.min(maxLeftPercent, prev + 3));
    } else if (e.key === 'Home' || e.key === 'Enter') {
      e.preventDefault();
      setLeftPercent(initialLeftPercent);
    }
  };

  return (
    <main
      ref={containerRef}
      style={{ '--split-left': `${leftPercent}%` } as React.CSSProperties}
      className={`flex-1 flex overflow-hidden min-h-0 ${
        isDragging ? 'cursor-col-resize select-none' : ''
      }`}
    >
      {/* Left Pane */}
      <section
        className={`w-full lg:w-[var(--split-left)] lg:shrink-0 overflow-y-auto overscroll-y-contain min-h-0 flex-col ${
          mobileView === 'left' ? 'flex' : 'hidden lg:flex'
        } ${leftClassName}`}
      >
        {leftPane}
      </section>

      {/* Desktop Draggable Split Divider */}
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="Resize passage and question panes"
        aria-valuemin={minLeftPercent}
        aria-valuemax={maxLeftPercent}
        aria-valuenow={Math.round(leftPercent)}
        onPointerDown={handlePointerDown}
        onDoubleClick={() => setLeftPercent(initialLeftPercent)}
        onKeyDown={handleKeyDown}
        title="Drag to resize panes (double-click to reset)"
        className={`hidden lg:flex w-2.5 shrink-0 cursor-col-resize items-center justify-center border-x transition-colors focus:outline-none ${theme.border} ${theme.divider}`}
      >
        <div
          className={`w-4 h-10 -mx-1 rounded-[3px] flex items-center justify-center shadow-xs pointer-events-none ${theme.dividerHandle}`}
        >
          <GripVertical className="w-3 h-3" />
        </div>
      </div>

      {/* Right Pane */}
      <section
        className={`w-full lg:flex-1 lg:min-w-0 overflow-y-auto overscroll-y-contain min-h-0 ${
          mobileView === 'right' ? 'block' : 'hidden lg:block'
        } ${rightClassName}`}
      >
        {rightPane}
      </section>
    </main>
  );
});
