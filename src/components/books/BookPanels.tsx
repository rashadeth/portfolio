"use client";

import { useEffect, useState } from "react";
import { Flame, Pause, Play, SkipForward, Sparkles, Trophy, Volume2, X } from "lucide-react";
import type { Book } from "@/lib/books";
import { pickVoice, playTick } from "@/lib/reader-audio";

/* ---------- Word lookup: hover a word for pronunciation and meaning ---------- */

type Entry = {
  word: string;
  phonetic?: string;
  audio?: string;
  meanings: { partOfSpeech: string; definition: string; example?: string }[];
};

type LookupResult = { status: "ok"; entry: Entry } | { status: "missing" } | { status: "error" };

const cache = new Map<string, LookupResult>();

async function lookupWord(word: string): Promise<LookupResult> {
  const key = word.toLowerCase();
  const cached = cache.get(key);
  if (cached) return cached;
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`);
    if (res.status === 404) {
      cache.set(key, { status: "missing" });
      return { status: "missing" };
    }
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as Array<{
      word: string;
      phonetic?: string;
      phonetics?: { text?: string; audio?: string }[];
      meanings: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[];
    }>;
    const first = data[0];
    const phonetics = first.phonetics ?? [];
    const result: LookupResult = {
      status: "ok",
      entry: {
        word: first.word,
        phonetic: first.phonetic ?? phonetics.find((p) => p.text)?.text,
        audio: phonetics.find((p) => p.audio)?.audio || undefined,
        meanings: first.meanings.slice(0, 2).map((m) => ({
          partOfSpeech: m.partOfSpeech,
          definition: m.definitions[0]?.definition ?? "",
          example: m.definitions[0]?.example,
        })),
      },
    };
    cache.set(key, result);
    return result;
  } catch {
    return { status: "error" };
  }
}

export type HoverTarget = { word: string; rect: DOMRect };

export function WordLookup({ target, onEnter, onLeave }: { target: HoverTarget | null; onEnter: () => void; onLeave: () => void }) {
  const [settled, setSettled] = useState<{ word: string; result: LookupResult } | null>(null);
  const word = target?.word ?? null;

  useEffect(() => {
    if (!word) return;
    let active = true;
    lookupWord(word).then((r) => {
      if (active) setSettled({ word, result: r });
    });
    return () => {
      active = false;
    };
  }, [word]);

  // Only show a result that belongs to the word currently hovered.
  const result = settled && settled.word === word ? settled.result : null;
  const loading = word !== null && result === null;

  if (!target) return null;

  const width = 300;
  const left = Math.min(Math.max(12, target.rect.left), window.innerWidth - width - 12);
  const top = target.rect.bottom + 10 + 240 > window.innerHeight ? target.rect.top - 10 : target.rect.bottom + 10;
  const flipUp = target.rect.bottom + 10 + 240 > window.innerHeight;

  const speak = () => {
    playTick();
    if (result?.status === "ok" && result.entry.audio) {
      new Audio(result.entry.audio).play().catch(() => undefined);
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    const utterance = new SpeechSynthesisUtterance(target.word);
    utterance.voice = pickVoice(voices) ?? null;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      className="lookup-pop"
      role="dialog"
      aria-label={`Meaning of ${target.word}`}
      style={{ left, top, transform: flipUp ? "translateY(-100%)" : undefined }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <div className="lookup-head">
        <div>
          <strong>{target.word}</strong>
          {result?.status === "ok" && result.entry.phonetic && <span className="lookup-phon">{result.entry.phonetic}</span>}
        </div>
        <button className="icon-btn" onClick={speak} aria-label={`Hear ${target.word}`}>
          <Volume2 size={16} />
        </button>
      </div>
      {loading && <p className="lookup-muted">Looking it up…</p>}
      {result?.status === "missing" && <p className="lookup-muted">No entry found. It may be a name or a word from the story.</p>}
      {result?.status === "error" && <p className="lookup-muted">Dictionary is unreachable right now.</p>}
      {result?.status === "ok" &&
        result.entry.meanings.map((m, i) => (
          <div className="lookup-meaning" key={i}>
            <em>{m.partOfSpeech}</em>
            <p>{m.definition}</p>
            {m.example && <p className="lookup-example">“{m.example}”</p>}
          </div>
        ))}
    </div>
  );
}

/* ---------- Explainer: narrated storyboard built from a chapter ---------- */

type Scene = { title: string; caption: string; narration: string };

const STOP = new Set(["their", "there", "which", "would", "could", "should", "about", "before", "after", "where", "while", "other", "every", "something", "through"]);

export function buildScenes(chapterParagraphs: string[]): Scene[] {
  return chapterParagraphs.slice(0, 8).map((paragraph) => {
    const words = paragraph.match(/[A-Za-z]{6,}/g) ?? [];
    const keyword = words.filter((w) => !STOP.has(w.toLowerCase())).sort((a, b) => b.length - a.length)[0] ?? "Scene";
    const caption = paragraph.match(/^[^.!?]+[.!?]/)?.[0] ?? paragraph.slice(0, 120);
    return {
      title: keyword.charAt(0).toUpperCase() + keyword.slice(1).toLowerCase(),
      caption: caption.trim(),
      narration: paragraph,
    };
  });
}

const EMOJI = ["🕯️", "⚓", "📖", "🌊", "🏮", "✨", "🗝️", "🌅"];

export function ExplainerOverlay({ book, chapterIndex, onClose }: { book: Book; chapterIndex: number; onClose: () => void }) {
  const scenes = buildScenes(book.chapters[chapterIndex]?.paragraphs ?? []);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!playing || scenes.length === 0) return;
    const voices = window.speechSynthesis.getVoices();
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(scenes[index].narration);
    utterance.voice = pickVoice(voices) ?? null;
    utterance.rate = 0.95;
    utterance.onend = () => {
      setIndex((i) => {
        if (i + 1 < scenes.length) return i + 1;
        setPlaying(false);
        return i;
      });
    };
    window.speechSynthesis.speak(utterance);
    return () => {
      utterance.onend = null;
    };
    // scenes is derived from book + chapter, which are stable while open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, playing]);

  useEffect(() => () => window.speechSynthesis.cancel(), []);

  if (scenes.length === 0) return null;
  const scene = scenes[index];

  return (
    <div className="explainer" role="dialog" aria-label="Explainer video">
      <div className="explainer-stage" style={{ background: `radial-gradient(circle at 30% 20%, ${book.color}, #15110e 70%)` }}>
        <div className="explainer-top">
          <span className="chip">
            <Sparkles size={14} /> Explainer · {book.chapters[chapterIndex].title}
          </span>
          <button className="icon-btn" onClick={onClose} aria-label="Close explainer">
            <X size={18} />
          </button>
        </div>
        <div className="scene" key={index}>
          <div className="scene-emoji">{EMOJI[index % EMOJI.length]}</div>
          <h2>{scene.title}</h2>
          <p>{scene.caption}</p>
        </div>
        <div className="explainer-controls">
          <div className="dots">
            {scenes.map((_, i) => (
              <span key={i} className={i === index ? "dot on" : i < index ? "dot done" : "dot"} />
            ))}
          </div>
          <div className="btn-row">
            <button className="pill" onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={16} /> : <Play size={16} />} {playing ? "Pause" : "Play"}
            </button>
            <button
              className="pill ghost"
              onClick={() => setIndex((i) => Math.min(scenes.length - 1, i + 1))}
              disabled={index >= scenes.length - 1}
            >
              <SkipForward size={16} /> Next scene
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Streak + leaderboard ---------- */

const DAYS_KEY = "book-app:reading-days";
const PAGES_KEY = "book-app:pages-by-day";

function isoDay(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function readStreak(days: string[]): number {
  const set = new Set(days);
  let streak = 0;
  const cursor = new Date();
  for (;;) {
    const key = isoDay(cursor);
    if (set.has(key)) {
      streak++;
    } else if (key !== isoDay(new Date())) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
    if (streak > 3650) break;
  }
  return streak;
}

/** Records one page read today and returns the updated streak data. */
export function recordPageRead(): { days: string[]; pagesToday: number; weekPages: number } {
  const today = isoDay(new Date());
  const byDay: Record<string, number> = JSON.parse(localStorage.getItem(PAGES_KEY) ?? "{}");
  byDay[today] = (byDay[today] ?? 0) + 1;
  localStorage.setItem(PAGES_KEY, JSON.stringify(byDay));
  const days = Object.keys(byDay);
  localStorage.setItem(DAYS_KEY, JSON.stringify(days));
  return { days, pagesToday: byDay[today], weekPages: weekTotal(byDay) };
}

function weekTotal(byDay: Record<string, number>) {
  let total = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    total += byDay[isoDay(d)] ?? 0;
  }
  return total;
}

export function loadReadingStats() {
  if (typeof window === "undefined") return { days: [] as string[], pagesToday: 0, weekPages: 0, byDay: {} as Record<string, number> };
  const byDay: Record<string, number> = JSON.parse(localStorage.getItem(PAGES_KEY) ?? "{}");
  return {
    days: Object.keys(byDay),
    pagesToday: byDay[isoDay(new Date())] ?? 0,
    weekPages: weekTotal(byDay),
    byDay,
  };
}

// Sample friends so the board has something to show until real accounts exist.
const FRIENDS = [
  { name: "Priya", emoji: "🌸", pages: 46 },
  { name: "Callum", emoji: "🦊", pages: 31 },
  { name: "Ada", emoji: "🐙", pages: 18 },
];

export function ReadingPanel({ streak, weekPages, pagesToday }: { streak: number; weekPages: number; pagesToday: number }) {
  const rows = [...FRIENDS, { name: "You", emoji: "📖", pages: weekPages, isYou: true as const }].sort((a, b) => b.pages - a.pages);
  const goal = 10;
  const pct = Math.min(100, Math.round((pagesToday / goal) * 100));
  const podiumOrder = [rows[1], rows[0], rows[2]].filter(Boolean);
  const heights = [70, 100, 55];

  return (
    <section className="reading-panel" aria-label="Reading streak and leaderboard">
      <div className="streak-card">
        <div className="streak-flame">
          <Flame size={22} />
          <strong>{streak}</strong>
          <span>day streak</span>
        </div>
        <div className="goal">
          <div className="goal-label">
            <span>Today&apos;s goal · 🎯 {goal} pages</span>
            <span>{pagesToday}/{goal}</span>
          </div>
          <div className="goal-track">
            <div className="goal-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="board-card">
        <div className="board-head">
          <span>
            <Trophy size={16} /> Leaderboard
          </span>
          <span className="lookup-muted">Pages this week</span>
        </div>
        <div className="podium">
          {podiumOrder.map((row, i) => (
            <div className="podium-col" key={row.name}>
              <span className="podium-emoji">{row.emoji}</span>
              <div
                className={`podium-bar rank-${rows.indexOf(row) + 1} ${"isYou" in row ? "is-you" : ""}`}
                style={{ height: `${heights[i]}%` }}
              >
                <strong>{row.pages}</strong>
                <small>{row.name}</small>
              </div>
            </div>
          ))}
        </div>
        <ol className="board-list">
          {rows.map((row, i) => (
            <li key={row.name} className={"isYou" in row ? "is-you" : ""}>
              <span>{i + 1}</span>
              <span>{row.emoji} {row.name}</span>
              <b>{row.pages} pp</b>
            </li>
          ))}
        </ol>
        <p className="lookup-muted board-note">Friends are sample data for now.</p>
      </div>
    </section>
  );
}
