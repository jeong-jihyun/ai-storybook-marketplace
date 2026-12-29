import { useQuery } from '@tanstack/react-query';
import type { Cue } from './captions';
import { narrationMatchesText } from './engine';

/**
 * 낭독 음성은 GitHub Actions(.github/workflows/voice.yml)가 만들어 저장소 audio/ 에 올린다.
 * 앱은 jsDelivr(CDN)에서 받고, 안 되면 raw.githubusercontent 로 한 번 더 시도한다.
 */
const REPO = 'jeong-jihyun/ai-storybook-marketplace';
const BASES = [
  (process.env.EXPO_PUBLIC_AUDIO_BASE ?? `https://cdn.jsdelivr.net/gh/${REPO}@main/audio`).replace(/\/$/, ''),
  `https://raw.githubusercontent.com/${REPO}/main/audio`,
];

export interface NarrationPage {
  file: string;
  duration: number;
  hash: string;
  /** 음성을 만들 때 쓴 본문의 FNV-1a 값. 없으면(옛 매니페스트) 확인하지 않는다 */
  textHash?: number;
  cues: Cue[];
}
export interface NarrationManifest {
  version: number;
  books: Record<string, { pages: Record<string, NarrationPage> }>;
}

async function fetchManifest(): Promise<{ manifest: NarrationManifest; base: string } | null> {
  // 두 주소를 함께 받아 책이 더 많이 들어 있는(= 더 새) 것을 쓴다.
  // CDN 캐시가 옛 목록을 들고 있어도 새 동화의 목소리가 바로 나오게 하기 위해서다.
  const got = await Promise.all(
    BASES.map(async (base) => {
      try {
        const res = await fetch(`${base}/manifest.json`);
        if (!res.ok) return null;
        const manifest = (await res.json()) as NarrationManifest;
        return manifest?.books ? { manifest, base } : null;
      } catch {
        return null;
      }
    }),
  );
  let best: { manifest: NarrationManifest; base: string } | null = null;
  for (const g of got) {
    if (g && (!best || Object.keys(g.manifest.books).length > Object.keys(best.manifest.books).length)) best = g;
  }
  return best;
}

/** 음성이 아직 없거나 받을 수 없으면 null — 그때는 소리 없이(그림 움직임만) 동작한다 */
export function useNarrationManifest() {
  return useQuery({ queryKey: ['narration-manifest'], queryFn: fetchManifest, staleTime: 10 * 60 * 1000, retry: false });
}

/**
 * 쪽에 맞는 음성. text 를 주면, 관리자가 글을 고쳐서 음성이 옛 글 기준이 된 경우(textHash 불일치)
 * 엉뚱한 소리가 나지 않도록 null 을 돌려준다 (자동 생성이 끝나면 다시 맞춰진다).
 */
export function narrationFor(
  data: { manifest: NarrationManifest; base: string } | null | undefined,
  bookId: string,
  pageNumber: number,
  text?: string,
) {
  const e = data?.manifest.books[bookId]?.pages[String(pageNumber)];
  if (!data || !e) return null;
  if (!narrationMatchesText(e.textHash, text)) return null;
  return { ...e, url: `${data.base}/${e.file}?v=${e.hash}` };
}
