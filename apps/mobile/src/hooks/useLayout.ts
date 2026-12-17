import { useWindowDimensions } from 'react-native';
import { RAIL_WIDTH, BREAK_EXPANDED, BREAK_MEDIUM, MAX_APP_WIDTH, MAX_FORM_WIDTH, MAX_MEDIUM_WIDTH, MAX_WIDE_WIDTH } from '../theme';

export type SizeClass = 'compact' | 'medium' | 'expanded';

/**
 * 화면 크기에 맞춘 배치 값 (반응형)
 * - compact  (~599)  : 폰·폴더블 접힘 → 한 칸, 최대 480
 * - medium   (600~959): 폴더블 펼침·태블릿 세로 → 최대 720, 목록 2칸
 * - expanded (960~)  : PC·가로 펼침 → 최대 1200, 목록 3칸, 하단 탭 대신 왼쪽 메뉴
 * 가로로 누운 화면(폰 가로 포함)은 읽기·상세를 좌우 배치한다.
 */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const sizeClass: SizeClass = width >= BREAK_EXPANDED ? 'expanded' : width >= BREAK_MEDIUM ? 'medium' : 'compact';
  const portraitMax = sizeClass === 'compact' ? MAX_APP_WIDTH : MAX_MEDIUM_WIDTH;
  const contentWidth = Math.min(width, landscape ? MAX_WIDE_WIDTH : portraitMax);
  // 넓은 화면에선 왼쪽 메뉴가 폭을 차지하므로, 목록 칸 수는 남은 폭 기준으로 계산
  const listWidth = Math.min(contentWidth, width - (sizeClass === 'expanded' ? RAIL_WIDTH : 0));
  return {
    width,
    height,
    landscape,
    sizeClass,
    contentWidth,
    listWidth,
    formWidth: Math.min(width, MAX_FORM_WIDTH),
    /** 줄 카드 목록 칸 수 */
    listColumns: listWidth >= 960 ? 3 : listWidth >= 640 ? 2 : 1,
    /** 표지 격자 칸 수 (카드 폭 최소 140) */
    gridColumns: (gap: number, pad: number) => Math.min(6, Math.max(2, Math.floor((listWidth - pad * 2 + gap) / (140 + gap)))),
  };
}
