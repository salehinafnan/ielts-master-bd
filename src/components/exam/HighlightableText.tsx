'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Highlighter, StickyNote, Trash2, X } from 'lucide-react';
import { useExamStore, ExamContrast, ExamTextSize } from '@/store/useExamStore';
import { StickyNoteItem } from '@/lib/types';
import { INSPERA_CONTRAST_THEMES, INSPERA_TEXT_SIZES } from '@/components/exam/inspera-theme';
import { sanitizePassageHtml } from '@/lib/sanitize-html';

interface HighlightableTextProps {
  paragraphId: string;
  html: string;
}

const EMPTY_HIGHLIGHTS: string[] = [];
const EMPTY_NOTES: StickyNoteItem[] = [];

function buildSearchRegex(term: string): RegExp | null {
  const normalized = term.trim().replace(/\s+/g, ' ');
  if (normalized.length < 2) return null;

  const escapedParts = normalized
    .split(' ')
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  let pattern = escapedParts.join('\\s+');

  // Guard short tokens (2-3 chars) against matching inside unrelated longer words.
  if (normalized.length <= 3) {
    const startsWithWord = /^\w/.test(normalized);
    const endsWithWord = /\w$/.test(normalized);
    pattern = `${startsWithWord ? '\\b' : ''}${pattern}${endsWithWord ? '\\b' : ''}`;
  }

  return new RegExp(pattern, 'gi');
}

function applyHighlightsToHtml(
  safeHtml: string,
  terms: string[],
  noteQuotesSet: Set<string>,
  highlightClass: string,
  noteHighlightClass: string
): string {
  if (!safeHtml || terms.length === 0 || typeof document === 'undefined') {
    return safeHtml;
  }

  const root = document.createElement('div');
  root.innerHTML = safeHtml;

  const sortedTerms = [...terms].sort((a, b) => b.length - a.length);

  for (const rawTerm of sortedTerms) {
    const regex = buildSearchRegex(rawTerm);
    if (!regex) continue;

    const hasNote = noteQuotesSet.has(rawTerm.trim().toLowerCase());
    const markClass = hasNote ? noteHighlightClass : highlightClass;
    const markTitle = hasNote ? 'Click to view sticky note' : 'Right-click to clear highlight';

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes: Text[] = [];
    let current = walker.nextNode();
    while (current) {
      const parentEl = (current as Text).parentElement;
      if (parentEl && !parentEl.closest('mark')) {
        textNodes.push(current as Text);
      }
      current = walker.nextNode();
    }

    for (const textNode of textNodes) {
      const value = textNode.nodeValue || '';
      regex.lastIndex = 0;
      if (!regex.test(value)) continue;

      regex.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      let match: RegExpExecArray | null;

      while ((match = regex.exec(value)) !== null) {
        if (match[0].length === 0) {
          regex.lastIndex += 1;
          continue;
        }
        if (match.index > lastIdx) {
          frag.appendChild(document.createTextNode(value.slice(lastIdx, match.index)));
        }
        const mark = document.createElement('mark');
        mark.setAttribute('data-has-note', hasNote ? 'true' : 'false');
        mark.className = markClass;
        mark.title = markTitle;
        mark.textContent = match[0];
        frag.appendChild(mark);
        lastIdx = match.index + match[0].length;
      }

      if (lastIdx < value.length) {
        frag.appendChild(document.createTextNode(value.slice(lastIdx)));
      }
      textNode.parentNode?.replaceChild(frag, textNode);
    }
  }

  return root.innerHTML;
}

export const HighlightableText = React.memo(function HighlightableText({
  paragraphId,
  html,
}: HighlightableTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rawHighlights = useExamStore((state) => state.highlights[paragraphId]);
  const highlights = rawHighlights || EMPTY_HIGHLIGHTS;
  const rawNotes = useExamStore((state) => state.notes?.[paragraphId]);
  const notes = rawNotes || EMPTY_NOTES;
  const examContrast: ExamContrast = useExamStore((state) => state.examContrast ?? 'white');
  const examTextSize: ExamTextSize = useExamStore((state) => state.examTextSize ?? 'standard');

  const addHighlight = useExamStore((state) => state.addHighlight);
  const removeHighlight = useExamStore((state) => state.removeHighlight);
  const addNote = useExamStore((state) => state.addNote);
  const removeNote = useExamStore((state) => state.removeNote);

  const theme = INSPERA_CONTRAST_THEMES[examContrast];
  const sizeTokens = INSPERA_TEXT_SIZES[examTextSize];

  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [selectedText, setSelectedText] = useState<string>('');
  const [notePopoverPos, setNotePopoverPos] = useState<{ x: number; y: number } | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState<string>('');

  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('#ielts-highlight-menu')) {
        setMenuPos(null);
      }
      if (
        !target.closest('#ielts-note-popover') &&
        !target.closest('mark[data-has-note="true"]') &&
        !target.closest('[data-note-trigger="true"]')
      ) {
        setNotePopoverPos(null);
        setActiveNoteId(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuPos(null);
        setNotePopoverPos(null);
        setActiveNoteId(null);
      }
    };

    window.addEventListener('click', handleDocumentClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('click', handleDocumentClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const clampCoords = (clientX: number, clientY: number, width: number, height: number) => {
    if (typeof window === 'undefined') return { x: clientX, y: clientY };
    return {
      x: Math.min(Math.max(12, clientX), Math.max(12, window.innerWidth - width)),
      y: Math.min(Math.max(12, clientY), Math.max(12, window.innerHeight - height)),
    };
  };

  const openMenuAtCoords = (clientX: number, clientY: number, text: string) => {
    setSelectedText(text);
    setNotePopoverPos(null);
    setMenuPos(clampCoords(clientX, clientY, 210, 140));
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const selection = window.getSelection();
    const rawSelected = selection ? selection.toString().trim() : '';

    if (rawSelected.length >= 2) {
      openMenuAtCoords(e.clientX, e.clientY, rawSelected);
      return;
    }

    const target = e.target as HTMLElement;
    const markElem = target.closest('mark');
    if (markElem) {
      const markText = markElem.textContent?.trim() ?? '';
      if (markText.length > 0) {
        openMenuAtCoords(e.clientX, e.clientY, markText);
        return;
      }
    }

    setMenuPos(null);
  };

  const handleTouchEnd = () => {
    setTimeout(() => {
      const selection = window.getSelection();
      const rawSelected = selection ? selection.toString().trim() : '';
      if (rawSelected.length >= 2 && selection && selection.rangeCount > 0) {
        const rect = selection.getRangeAt(0).getBoundingClientRect();
        openMenuAtCoords(rect.left + rect.width / 2 - 90, rect.bottom + 8, rawSelected);
      }
    }, 150);
  };

  const handlePassageClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const noteMark = target.closest('mark[data-has-note="true"]') as HTMLElement | null;
    if (!noteMark) return;

    const quote = noteMark.textContent?.trim() ?? '';
    const matchingNote = notes.find(
      (n) => n.quote.trim().toLowerCase() === quote.toLowerCase()
    );
    if (matchingNote) {
      setMenuPos(null);
      setActiveNoteId(matchingNote.id);
      setSelectedText(matchingNote.quote);
      setDraftNote(matchingNote.noteText);
      const rect = noteMark.getBoundingClientRect();
      setNotePopoverPos(clampCoords(rect.left, rect.bottom + 8, 300, 220));
    }
  };

  const safeHtml = useMemo(() => sanitizePassageHtml(html), [html]);

  const noteQuotesSet = useMemo(() => {
    return new Set(notes.map((n) => n.quote.trim().toLowerCase()));
  }, [notes]);

  const processedHtml = useMemo(() => {
    if (!safeHtml) return '';
    const allTerms = Array.from(
      new Set([...highlights, ...notes.map((n) => n.quote)])
    ).filter((t) => t && t.trim().length >= 2);

    if (allTerms.length === 0) return safeHtml;
    return applyHighlightsToHtml(
      safeHtml,
      allTerms,
      noteQuotesSet,
      theme.highlightClass,
      theme.noteHighlightClass
    );
  }, [safeHtml, highlights, notes, noteQuotesSet, theme.highlightClass, theme.noteHighlightClass]);

  const handleApplyHighlight = () => {
    if (selectedText) {
      addHighlight(paragraphId, selectedText);
    }
    setMenuPos(null);
    window.getSelection()?.removeAllRanges();
  };

  const handleOpenNotePopover = () => {
    const pos = menuPos ?? clampCoords(200, 200, 300, 220);
    setMenuPos(null);
    setActiveNoteId(null);
    setDraftNote('');
    setNotePopoverPos(clampCoords(pos.x, pos.y, 300, 230));
    window.getSelection()?.removeAllRanges();
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedText && draftNote.trim()) {
      if (activeNoteId) {
        removeNote(paragraphId, activeNoteId);
      }
      addHighlight(paragraphId, selectedText);
      addNote(paragraphId, selectedText, draftNote.trim());
    }
    setNotePopoverPos(null);
    setActiveNoteId(null);
    setDraftNote('');
  };

  const handleClearHighlight = () => {
    if (selectedText) {
      removeHighlight(paragraphId, selectedText);
    }
    setMenuPos(null);
    window.getSelection()?.removeAllRanges();
  };

  return (
    <div className="relative space-y-4">
      <div
        ref={containerRef}
        onContextMenu={handleContextMenu}
        onTouchEnd={handleTouchEnd}
        onClick={handlePassageClick}
        dangerouslySetInnerHTML={{ __html: processedHtml }}
        className={`max-w-none select-text space-y-3 [&_p]:leading-relaxed [&_h3]:font-bold [&_h4]:font-semibold ${sizeTokens.passage}`}
      />

      {/* Sticky Notes Summary Shelf (accessible overview + inline popover trigger) */}
      {notes.length > 0 && (
        <div className={`mt-5 pt-3 border-t space-y-2 ${theme.border}`}>
          <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <StickyNote className="w-3.5 h-3.5 text-amber-600" />
            Sticky Notes ({notes.length})
          </span>
          <div className="grid grid-cols-1 gap-2">
            {notes.map((n) => (
              <div
                key={n.id}
                className={`p-2.5 rounded-[4px] text-xs flex items-start justify-between gap-2 ${theme.stickyCard}`}
              >
                <button
                  type="button"
                  data-note-trigger="true"
                  onClick={(e) => {
                    setActiveNoteId(n.id);
                    setSelectedText(n.quote);
                    setDraftNote(n.noteText);
                    setNotePopoverPos(clampCoords(e.clientX, e.clientY + 8, 300, 230));
                  }}
                  className="text-left space-y-0.5 flex-1 min-w-0 cursor-pointer"
                >
                  <div className="italic opacity-75 line-clamp-1">&ldquo;{n.quote}&rdquo;</div>
                  <div className="font-medium leading-snug">{n.noteText}</div>
                </button>
                <button
                  type="button"
                  onClick={() => removeNote(paragraphId, n.id)}
                  className="opacity-70 hover:opacity-100 hover:text-rose-600 p-1 shrink-0 cursor-pointer"
                  title="Delete note"
                  aria-label="Delete note"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Right-Click Inspera Context Menu */}
      {menuPos && (
        <div
          id="ielts-highlight-menu"
          role="menu"
          style={{
            top: `${menuPos.y}px`,
            left: `${menuPos.x}px`,
          }}
          className={`fixed z-50 rounded-[4px] py-1 text-xs min-w-[190px] ${theme.popover}`}
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleApplyHighlight}
            className="w-full text-left px-3 py-2 hover:bg-black/5 flex items-center gap-2 font-medium transition-colors cursor-pointer"
          >
            <Highlighter className="w-3.5 h-3.5 text-amber-500" />
            Highlight
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleOpenNotePopover}
            className={`w-full text-left px-3 py-2 hover:bg-black/5 flex items-center gap-2 font-medium transition-colors border-t cursor-pointer ${theme.border}`}
          >
            <StickyNote className="w-3.5 h-3.5 text-amber-600" />
            Notes
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleClearHighlight}
            className={`w-full text-left px-3 py-2 hover:bg-black/5 flex items-center gap-2 transition-colors border-t cursor-pointer ${theme.border}`}
          >
            <X className="w-3.5 h-3.5" />
            Clear Highlight
          </button>
        </div>
      )}

      {/* Anchored Inline Sticky Note Popover */}
      {notePopoverPos && (
        <div
          id="ielts-note-popover"
          role="dialog"
          aria-label="Sticky note editor"
          style={{
            top: `${notePopoverPos.y}px`,
            left: `${notePopoverPos.x}px`,
          }}
          className={`fixed z-50 w-[290px] rounded-[6px] overflow-hidden ${theme.popover}`}
        >
          <div className="bg-amber-400 text-neutral-950 px-3 py-1.5 flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <StickyNote className="w-3.5 h-3.5" />
              {activeNoteId ? 'Sticky Note' : 'New Sticky Note'}
            </span>
            <button
              type="button"
              onClick={() => {
                setNotePopoverPos(null);
                setActiveNoteId(null);
              }}
              className="p-0.5 rounded hover:bg-black/10 cursor-pointer"
              aria-label="Close note"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <form onSubmit={handleSaveNote} className="p-3 space-y-2.5">
            <div className={`text-[11px] italic px-2 py-1.5 rounded-[3px] line-clamp-2 ${theme.cardMuted}`}>
              &ldquo;{selectedText}&rdquo;
            </div>

            <textarea
              required
              autoFocus
              rows={3}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="Write your passage note..."
              className={`w-full rounded-[4px] border p-2 text-xs focus:outline-none ${theme.input}`}
            />

            <div className="flex items-center justify-between gap-2">
              {activeNoteId ? (
                <button
                  type="button"
                  onClick={() => {
                    removeNote(paragraphId, activeNoteId);
                    setNotePopoverPos(null);
                    setActiveNoteId(null);
                  }}
                  className="text-xs text-rose-600 hover:text-rose-700 font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setNotePopoverPos(null);
                    setActiveNoteId(null);
                  }}
                  className={`px-2.5 py-1 rounded-[4px] text-xs font-medium cursor-pointer ${theme.secondaryButton}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-3 py-1 rounded-[4px] text-xs font-semibold cursor-pointer ${theme.accentButton}`}
                >
                  Save
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
});
