"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Flame, Pause, Play, Sparkles, Square, Upload, X } from "lucide-react";
import { BLOCK_SEPARATOR, LIBRARY, blockOffsets, paginate, parseTextToBook } from "@/lib/books";
import type { Book, BookPage } from "@/lib/books";
import { pickVoice, playPageTurn } from "@/lib/reader-audio";
import { ExplainerOverlay, ReadingPanel, WordLookup, loadReadingStats, readStreak, recordPageRead } from "./BookPanels";
import type { HoverTarget } from "./BookPanels";

type Turn = { dir: "next" | "prev" } | null;
type Highlight = { page: number; start: number; end: number } | null;

const WORD = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
const TURN_MS = 850;

/** Keeps a ref pointing at the latest value, updated after each commit. */
function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

/** One printed page. Words are wrapped so they can be hovered and highlighted. */
function PageSheet({
  page,
  highlight,
  onWordEnter,
  onWordLeave,
}: {
  page: BookPage | undefined;
  highlight: Highlight;
  onWordEnter: (word: string, rect: DOMRect) => void;
  onWordLeave: () => void;
}) {
  if (!page) return <div className="paper blank" />;
  const offsets = blockOffsets(page.blocks);
  const highlightHere = highlight && highlight.page === page.number - 1 ? highlight : null;

  return (
    <div className="paper">
      {page.showChapter && <div className="chapter-kicker">{page.chapterTitle}</div>}
      <div className="page-text">
        {page.blocks.map((block, bi) => {
          const base = offsets[bi];
          const parts: ReactNode[] = [];
          let last = 0;
          let match: RegExpExecArray | null;
          const pattern = new RegExp(WORD.source, "g");
          while ((match = pattern.exec(block))) {
            if (match.index > last) parts.push(block.slice(last, match.index));
            const word = match[0];
            const at = base + match.index;
            const lit = highlightHere && highlightHere.start <= at && at < highlightHere.end;
            parts.push(
              <span
                key={at}
                className={lit ? "w hl" : "w"}
                onMouseEnter={(e) => onWordEnter(word, e.currentTarget.getBoundingClientRect())}
                onMouseLeave={onWordLeave}
              >
                {word}
              </span>,
            );
            last = match.index + word.length;
          }
          if (last < block.length) parts.push(block.slice(last));
          return <p key={bi}>{parts}</p>;
        })}
      </div>
      <div className="folio">{page.number}</div>
    </div>
  );
}

export default function BookApp() {
  const [books, setBooks] = useState<Book[]>(LIBRARY);
  const [bookIndex, setBookIndex] = useState(0);
  const book = books[bookIndex];
  const pages = useMemo(() => paginate(book), [book]);
  const pageCount = pages.length;

  const [spread, setSpread] = useState(0);
  const [turn, setTurn] = useState<Turn>(null);
  const [hover, setHover] = useState<HoverTarget | null>(null);
  const [showStats, setShowStats] = useState(false);
  const [showExplainer, setShowExplainer] = useState(false);
  const [stats, setStats] = useState({ days: [] as string[], pagesToday: 0, weekPages: 0 });

  // Read-aloud state
  const [playing, setPlaying] = useState(false);
  const [readPage, setReadPage] = useState(0);
  const [highlight, setHighlight] = useState<Highlight>(null);
  const [rate, setRate] = useState(1);

  const leafRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  const touchStart = useRef<number | null>(null);

  const leftIdx = spread * 2;
  const rightIdx = leftIdx + 1;
  const canNext = leftIdx + 2 < pageCount;
  const canPrev = spread > 0;

  const spreadRef = useLatest(spread);
  const pagesRef = useLatest(pages);
  const playingRef = useLatest(playing);

  /* ----- reading stats are loaded from localStorage once, after mount ----- */
  useEffect(() => {
    const s = loadReadingStats();
    // Loading external storage on mount is the intended use of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStats({ days: s.days, pagesToday: s.pagesToday, weekPages: s.weekPages });
  }, []);

  /* ----- switching book resets the reader; handled in the event, not an effect ----- */
  const selectBook = (index: number) => {
    window.speechSynthesis?.cancel();
    setBookIndex(index);
    setSpread(0);
    setTurn(null);
    setPlaying(false);
    setHighlight(null);
  };

  /* ----- the page-turn animation ----- */
  const under = turn
    ? turn.dir === "next"
      ? { left: leftIdx, right: leftIdx + 3 }
      : { left: leftIdx - 2, right: leftIdx + 1 }
    : { left: leftIdx, right: rightIdx };
  const leaf = turn
    ? turn.dir === "next"
      ? { front: leftIdx + 1, back: leftIdx + 2 }
      : { front: leftIdx, back: leftIdx - 1 }
    : null;

  const finishTurn = (dir: "next" | "prev") => {
    const next = spreadRef.current + (dir === "next" ? 1 : -1);
    setSpread(next);
    setTurn(null);
    setHighlight(null);
    if (dir === "next") {
      const updated = recordPageRead();
      setStats((s) => ({ ...s, days: updated.days, pagesToday: updated.pagesToday, weekPages: updated.weekPages }));
    }
    if (playingRef.current) setReadPage(next * 2);
  };
  const finishRef = useLatest(finishTurn);

  useLayoutEffect(() => {
    if (!turn || !leafRef.current) return;
    const dir = turn.dir;
    const anim = leafRef.current.animate(
      [{ transform: "rotateY(0deg)" }, { transform: dir === "next" ? "rotateY(-180deg)" : "rotateY(180deg)" }],
      { duration: TURN_MS, easing: "cubic-bezier(.45,.05,.2,1)", fill: "forwards" },
    );
    anim.onfinish = () => finishRef.current(dir);
    return () => anim.cancel();
  }, [turn, finishRef]);

  const startTurn = (dir: "next" | "prev") => {
    if (turn) return;
    if (dir === "next" && !canNext) {
      setPlaying(false);
      return;
    }
    if (dir === "prev" && !canPrev) return;
    playPageTurn(dir);
    setHover(null);
    setTurn({ dir });
  };
  const startTurnRef = useLatest(startTurn);

  /* ----- read aloud ----- */
  const handleEnd = (i: number) => {
    if (!playingRef.current) return;
    const current = spreadRef.current * 2;
    if (i === current && pagesRef.current[current + 1]) {
      setReadPage(current + 1);
      return;
    }
    const nextLeft = current + 2;
    if (pagesRef.current[nextLeft]) {
      setReadPage(nextLeft);
      startTurnRef.current("next");
      return;
    }
    setPlaying(false);
    setHighlight(null);
  };
  const handleEndRef = useLatest(handleEnd);

  useEffect(() => {
    if (!playing || turn) return;
    const target = pages[readPage];
    const synth = window.speechSynthesis;
    if (!target || !synth) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(target.blocks.join(BLOCK_SEPARATOR));
    const voice = pickVoice(synth.getVoices());
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.onboundary = (e) => {
      if (e.name !== "word") return;
      const len = e.charLength ?? (utterance.text.slice(e.charIndex).match(/^\S+/)?.[0].length ?? 1);
      setHighlight({ page: readPage, start: e.charIndex, end: e.charIndex + len });
    };
    utterance.onend = () => handleEndRef.current(readPage);
    synth.speak(utterance);
    return () => {
      utterance.onend = null;
      utterance.onboundary = null;
    };
    // Speech restarts only when the page, play state or turn changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, readPage, turn]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const togglePlay = () => {
    if (playing) {
      window.speechSynthesis.cancel();
      setPlaying(false);
      setHighlight(null);
      return;
    }
    if (!window.speechSynthesis) return;
    setReadPage(leftIdx);
    setPlaying(true);
  };

  const stopReading = () => {
    window.speechSynthesis?.cancel();
    setPlaying(false);
    setHighlight(null);
  };

  /* ----- keyboard ----- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showExplainer) return;
      if (e.key === "ArrowRight") startTurnRef.current("next");
      if (e.key === "ArrowLeft") startTurnRef.current("prev");
      if (e.key === "Escape") setShowStats(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showExplainer, startTurnRef]);

  /* ----- word hover, with a short delay so the popover doesn't flicker ----- */
  const onWordEnter = (word: string, rect: DOMRect) => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHover({ word, rect }), 140);
  };
  const onWordLeave = () => {
    window.clearTimeout(hoverTimer.current);
    closeTimer.current = window.setTimeout(() => setHover(null), 260);
  };
  const keepOpen = () => window.clearTimeout(closeTimer.current);

  /* ----- import a .txt book ----- */
  const onImport = async (file: File | undefined) => {
    if (!file) return;
    const parsed = parseTextToBook(file.name, await file.text());
    setBooks((list) => {
      setBookIndex(list.length);
      return [...list, parsed];
    });
    setSpread(0);
    setTurn(null);
    setPlaying(false);
    setHighlight(null);
  };

  const chapterForExplainer = pages[leftIdx]?.chapterIndex ?? pages[rightIdx]?.chapterIndex ?? 0;
  const streak = readStreak(stats.days);
  const progress = pageCount ? Math.round(((leftIdx + 1) / pageCount) * 100) : 0;

  return (
    <main className="book-app">
      <header className="book-bar">
        <div className="brand">
          <BookOpen size={20} />
          <div>
            <strong>{book.title}</strong>
            <span>{book.author}</span>
          </div>
        </div>

        <div className="bar-actions">
          <select aria-label="Choose book" className="select" value={bookIndex} onChange={(e) => selectBook(Number(e.target.value))}>
            {books.map((b, i) => (
              <option key={b.id} value={i}>
                {b.title}
              </option>
            ))}
          </select>

          <label className="pill ghost file-btn">
            <Upload size={15} /> Open .txt
            <input type="file" accept=".txt,text/plain" onChange={(e) => onImport(e.target.files?.[0])} />
          </label>

          <div className="read-group" role="group" aria-label="Read aloud">
            <button className="pill" onClick={togglePlay} aria-pressed={playing}>
              {playing ? <Pause size={15} /> : <Play size={15} />} {playing ? "Pause" : "Read aloud"}
            </button>
            <button className="icon-btn" onClick={stopReading} aria-label="Stop reading" disabled={!playing}>
              <Square size={14} />
            </button>
            <select aria-label="Reading speed" className="select small" value={rate} onChange={(e) => setRate(Number(e.target.value))}>
              {[0.8, 0.9, 1, 1.15, 1.3].map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
          </div>

          <button className="pill" onClick={() => setShowExplainer(true)}>
            <Sparkles size={15} /> Explainer
          </button>
          <button className="pill ghost" onClick={() => setShowStats((s) => !s)} aria-expanded={showStats}>
            <Flame size={15} /> {streak}
          </button>
        </div>
      </header>

      <section
        className="stage"
        onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStart.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStart.current;
          touchStart.current = null;
          if (dx < -50) startTurn("next");
          if (dx > 50) startTurn("prev");
        }}
      >
        <button className="nav-arrow left" onClick={() => startTurn("prev")} disabled={!canPrev || !!turn} aria-label="Previous page">
          <ChevronLeft size={26} />
        </button>

        <div className="book">
          <div className="book-spine" />
          <div className="spread">
            <div className="half left">
              <PageSheet page={pages[under.left]} highlight={highlight} onWordEnter={onWordEnter} onWordLeave={onWordLeave} />
            </div>
            <div className="half right">
              <PageSheet page={pages[under.right]} highlight={highlight} onWordEnter={onWordEnter} onWordLeave={onWordLeave} />
            </div>
          </div>

          {turn && leaf && (
            <div ref={leafRef} className={`leaf ${turn.dir === "next" ? "leaf-next" : "leaf-prev"}`}>
              <div className="face front">
                <PageSheet page={pages[leaf.front]} highlight={highlight} onWordEnter={onWordEnter} onWordLeave={onWordLeave} />
                <div className="shade" />
              </div>
              <div className="face back">
                <PageSheet page={pages[leaf.back]} highlight={highlight} onWordEnter={onWordEnter} onWordLeave={onWordLeave} />
                <div className="shade" />
              </div>
            </div>
          )}
        </div>

        <button className="nav-arrow right" onClick={() => startTurn("next")} disabled={!canNext || !!turn} aria-label="Next page">
          <ChevronRight size={26} />
        </button>
      </section>

      <footer className="book-foot">
        <span className="chip">👆 Hover any word for its meaning and sound</span>
        <div className="progress" aria-label={`${progress}% through`}>
          <div style={{ width: `${progress}%` }} />
        </div>
        <span className="lookup-muted">
          {pageCount ? `Pages ${leftIdx + 1}${rightIdx < pageCount ? `–${rightIdx + 1}` : ""} of ${pageCount}` : "No pages"}
        </span>
      </footer>

      <div className={`sheet ${showStats ? "open" : ""}`} aria-hidden={!showStats}>
        <div className="sheet-head">
          <span>📊 Your reading</span>
          <button className="icon-btn" onClick={() => setShowStats(false)} aria-label="Close stats">
            <X size={16} />
          </button>
        </div>
        <ReadingPanel streak={streak} weekPages={stats.weekPages} pagesToday={stats.pagesToday} />
      </div>

      <WordLookup target={hover} onEnter={keepOpen} onLeave={onWordLeave} />

      {showExplainer && <ExplainerOverlay book={book} chapterIndex={chapterForExplainer} onClose={() => setShowExplainer(false)} />}
    </main>
  );
}
