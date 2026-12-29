import { create } from 'zustand';
import { secureStorage } from '../services/storage';
import { useSession } from './session';

// 읽기 기록·찜·월 목표 — 이 기기에 저장한다 (계정별로 따로, 기기 간 동기화는 아직 없음)
// 기기 보안 저장소는 한 칸이 작아서 항목을 나눠 저장하고 개수를 제한한다.
export interface Progress { id: string; page: number; total: number; at: number }
export interface Done { id: string; at: number }

interface State {
  uid: string | null;
  progress: Progress[];
  favs: string[];
  done: Done[];
  pagesRead: number;
  goal: number;
  load: (uid: string) => Promise<void>;
  setProgress: (id: string, page: number, total: number) => void;
  finish: (id: string, total: number) => void;
  toggleFav: (id: string) => void;
  setGoal: (n: number) => void;
}

const k = (uid: string, part: string) => `donghwasup.read.${uid}.${part}`;
const save = (s: State) => {
  if (!s.uid) return;
  void secureStorage.set(k(s.uid, 'p'), JSON.stringify(s.progress.map((p) => [p.id, p.page, p.total, p.at])));
  void secureStorage.set(k(s.uid, 'f'), JSON.stringify(s.favs));
  void secureStorage.set(k(s.uid, 'd'), JSON.stringify(s.done.map((d) => [d.id, d.at])));
  void secureStorage.set(k(s.uid, 'n'), JSON.stringify([s.pagesRead, s.goal]));
};
const parse = <T,>(raw: string | null, fallback: T): T => {
  try {
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const useReadingStore = create<State>((set, get) => ({
  uid: null,
  progress: [],
  favs: [],
  done: [],
  pagesRead: 0,
  goal: 4,
  async load(uid) {
    const [p, f, d, n] = await Promise.all(['p', 'f', 'd', 'n'].map((x) => secureStorage.get(k(uid, x))));
    const pn = parse<[number, number]>(n, [0, 4]);
    set({
      uid,
      progress: parse<[string, number, number, number][]>(p, []).map(([id, page, total, at]) => ({ id, page, total, at })),
      favs: parse<string[]>(f, []),
      done: parse<[string, number][]>(d, []).map(([id, at]) => ({ id, at })),
      pagesRead: pn[0] ?? 0,
      goal: pn[1] ?? 4,
    });
  },
  setProgress(id, page, total) {
    const s = get();
    if (!s.uid) return;
    const prev = s.progress.find((x) => x.id === id);
    const gained = prev ? Math.max(0, page - prev.page) : page;
    set({ progress: [{ id, page, total, at: Date.now() }, ...s.progress.filter((x) => x.id !== id)].slice(0, 25), pagesRead: s.pagesRead + gained });
    save(get());
  },
  finish(id, total) {
    const s = get();
    if (!s.uid) return;
    set({
      progress: s.progress.filter((x) => x.id !== id),
      done: [{ id, at: Date.now() }, ...s.done.filter((x) => x.id !== id)].slice(0, 25),
      pagesRead: s.pagesRead + (s.progress.find((x) => x.id === id) ? Math.max(0, total - (s.progress.find((x) => x.id === id)?.page ?? 0)) : 0),
    });
    save(get());
  },
  toggleFav(id) {
    const s = get();
    if (!s.uid) return;
    set({ favs: s.favs.includes(id) ? s.favs.filter((x) => x !== id) : [id, ...s.favs].slice(0, 25) });
    save(get());
  },
  setGoal(n) {
    set({ goal: n });
    save(get());
  },
}));

/** 현재 계정의 기록을 불러와 돌려준다 (화면에서 한 줄로 쓴다) */
export function useReading() {
  const uid = useSession((s) => s.user?.id ?? 'guest');
  const state = useReadingStore();
  if (state.uid !== uid && typeof window !== 'undefined') {
    // 렌더 중 상태를 바꾸지 않도록 다음 틱에 불러온다
    queueMicrotask(() => {
      if (useReadingStore.getState().uid !== uid) void useReadingStore.getState().load(uid);
    });
  }
  return state;
}

/** 이번 달에 다 읽은 권수 */
export const doneThisMonth = (done: Done[]) => {
  const now = new Date();
  return done.filter((d) => {
    const x = new Date(d.at);
    return x.getFullYear() === now.getFullYear() && x.getMonth() === now.getMonth();
  }).length;
};

export const BADGES = [
  { need: 1, emoji: '🌱', name: '첫 완독' },
  { need: 3, emoji: '📗', name: '세 권째' },
  { need: 5, emoji: '⭐', name: '다섯 권째' },
  { need: 10, emoji: '🏅', name: '열 권째' },
];
