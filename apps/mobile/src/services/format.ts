/** 2026-12-20T… → 12월 20일 */
export const monthDay = (iso: string) => {
  const d = new Date(iso);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};

/** 읽어 주기 기준 예상 시간(분): 한 쪽에 약 30초 */
export const readMinutes = (pageCount: number) => Math.max(1, Math.round(pageCount * 0.5));
