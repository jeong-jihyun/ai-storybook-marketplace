// 디자인 시스템 v2.0 "하늘 동산" (v1.0 "따뜻한 그림책"에서 변경: 하늘색 바탕 + 밝은 주황 + 파란 윤곽 카드) — 모든 화면은 이 값만 사용한다. (화면에 색·크기 직접 쓰지 않기)
// 문서: docs/09-design-system.md
import { Platform } from 'react-native';

export const colors = {
  bg: '#E9F6FE', // 맑은 하늘색 바탕 (웹은 위→아래 그라데이션)
  bgTop: '#CDEBFB',
  surface: '#FFFFFF',
  surfaceWarm: '#FFF3DC', // 강조 상자 바탕
  primary: '#F7931E', // 밝은 주황 (버튼·강조)
  primaryPressed: '#E07F0A',
  primaryText: '#C25E00', // 흰 바탕 위 주황 글자 (대비 4.5:1 이상)
  sky: '#4FB0EA', // 하늘색 보조
  skySoft: '#DDF1FD',
  sun: '#FFD166', // 노랑 포인트 (별·배지)
  sunSoft: '#FFF1C9',
  ink: '#262B45', // 본문 글자 (진한 남색)
  inkSoft: '#5D6685', // 보조 글자
  inkMute: '#8F98B3', // 흐린 글자
  line: '#C9E4F5', // 구분선·테두리 (연한 파랑)
  success: '#3E9B4F',
  danger: '#D64545',
  white: '#FFFFFF',
  overlay: 'rgba(38, 43, 69, 0.45)',
} as const;

export const radius = { sm: 12, md: 18, lg: 26, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;

export const fonts = {
  title: 'Jua_400Regular', // 둥근 제목 글꼴
  body: 'GowunDodum_400Regular', // 부드러운 본문 글꼴
} as const;

export const type = {
  display: { fontFamily: fonts.title, fontSize: 28, lineHeight: 36, color: colors.ink },
  title: { fontFamily: fonts.title, fontSize: 22, lineHeight: 30, color: colors.ink },
  section: { fontFamily: fonts.title, fontSize: 19, lineHeight: 26, color: colors.ink },
  cardTitle: { fontFamily: fonts.title, fontSize: 16, lineHeight: 22, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.ink },
  story: { fontFamily: fonts.body, fontSize: 19, lineHeight: 31, color: colors.ink },
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.inkSoft },
  button: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.white },
} as const;

export const shadow = Platform.select({
  web: { boxShadow: '0 6px 18px rgba(63, 120, 170, 0.16)' },
  default: { shadowColor: '#3F78AA', shadowOpacity: 0.16, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
}) as object;

/** 세로 화면 최대 폭 (PC 웹에서 세로 창이면 폰 크기로 보이게) */
export const MAX_APP_WIDTH = 480;
/** 가로 화면 최대 폭 (PC·폴더블 펼침) */
export const MAX_WIDE_WIDTH = 1200;
/** 중간 폭(폴더블 펼침 세로·태블릿 세로) 최대 폭 */
export const MAX_MEDIUM_WIDTH = 720;
/** 폭 구간 경계: 이보다 좁으면 compact, 넓으면 medium/expanded */
export const BREAK_MEDIUM = 600;
export const BREAK_EXPANDED = 960;
/** 넓은 화면의 왼쪽 메뉴 폭 */
export const RAIL_WIDTH = 104;
/** 입력 화면(로그인·가입·계정) 최대 폭 — 가로에서도 너무 길게 늘어나지 않게 */
export const MAX_FORM_WIDTH = 560;
/** 손가락으로 누르기 쉬운 최소 크기 */
export const MIN_TOUCH = 48;

export const won = (n: number) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}원`;
export const ageLabel = (min: number, max: number) => `${min}~${max}세`;
