// Exam mode: state and rules. The state is kept in localStorage so a reload doesn't lose the exam.
//
// Rules:
// - 3 hours on the clock.
// - You get a random exercise of the current level and stay on it until grademe passes.
// - Each failed grademe takes time off the clock instead of making you wait;
//   the penalty grows with each failure on the same exercise (PENALTY_MIN).
// - A pass gives POINTS points and moves you to the next level. Passing the last level ends the exam.

import { byLevel, LEVELS } from './exercises/index.js';

export const EXAM_MS = 3 * 60 * 60 * 1000;
export const PENALTY_MIN = [2, 4, 8, 15]; // 1st, 2nd, 3rd, 4th+ failure on the same exercise
export const POINTS = 25;

const KEY = 'exam';
const HISTORY_KEY = 'examHistory';

/** Finished exams, newest first: { at, points, reason, usedMs, penaltyMs, log: [{ id, level, fails, passed }] }. */
export function examHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) ?? []; } catch { return []; }
}

function addToHistory(st) {
  const entry = {
    at: st.finished.at,
    points: st.points,
    reason: st.finished.reason,
    usedMs: st.finished.at - st.startedAt,
    penaltyMs: st.penaltyMs,
    log: st.log.map((e) => ({ id: e.id, level: e.level, fails: e.fails, passed: !!e.passedAt })),
  };
  localStorage.setItem(HISTORY_KEY, JSON.stringify([entry, ...examHistory()].slice(0, 100)));
}

function pick(level, avoid) {
  const pool = byLevel(level).filter((e) => e.id !== avoid);
  const list = pool.length ? pool : byLevel(level);
  return list[Math.floor(Math.random() * list.length)].id;
}

export class Exam {
  constructor() {
    try { this.state = JSON.parse(localStorage.getItem(KEY)); } catch { this.state = null; }
  }

  save() { localStorage.setItem(KEY, JSON.stringify(this.state)); }

  get running() { return !!this.state && !this.state.finished; }
  get finished() { return !!this.state?.finished; }
  get current() { return this.state?.log[this.state.log.length - 1]; }

  start() {
    const now = Date.now();
    const id = pick(LEVELS[0]);
    this.state = {
      startedAt: now,
      penaltyMs: 0,
      points: 0,
      finished: null, // { at, reason: 'done' | 'time' | 'quit' }
      log: [{ id, level: LEVELS[0], startedAt: now, fails: 0, penaltyMs: 0, passedAt: null }],
    };
    this.save();
  }

  /** Milliseconds left on the clock (never negative). */
  remaining(now = Date.now()) {
    if (!this.state) return EXAM_MS;
    const end = this.state.finished?.at ?? now;
    return Math.max(0, EXAM_MS - (end - this.state.startedAt) - this.state.penaltyMs);
  }

  /** A failed grademe. Returns the penalty in minutes. */
  fail() {
    const cur = this.current;
    const min = PENALTY_MIN[Math.min(cur.fails, PENALTY_MIN.length - 1)];
    cur.fails++;
    cur.penaltyMs += min * 60_000;
    this.state.penaltyMs += min * 60_000;
    if (this.remaining() <= 0) this.finish('time');
    this.save();
    return min;
  }

  /** A passed grademe. Returns the next exercise id, or null if the exam is over. */
  pass() {
    const cur = this.current;
    const now = Date.now();
    cur.passedAt = now;
    this.state.points += POINTS;
    const nextLevel = LEVELS[LEVELS.indexOf(cur.level) + 1];
    if (!nextLevel) {
      this.finish('done');
      return null;
    }
    const id = pick(nextLevel);
    this.state.log.push({ id, level: nextLevel, startedAt: now, fails: 0, penaltyMs: 0, passedAt: null });
    this.save();
    return id;
  }

  finish(reason) {
    if (this.state.finished) return;
    this.state.finished = { at: Date.now(), reason };
    this.save();
    addToHistory(this.state);
  }

  clear() {
    this.state = null;
    localStorage.removeItem(KEY);
    for (const k of Object.keys(localStorage)) if (k.startsWith('examcode:')) localStorage.removeItem(k);
  }
}

export function formatClock(ms) {
  const s = Math.ceil(ms / 1000);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

export function formatDuration(ms) {
  const m = Math.round(ms / 60_000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}
