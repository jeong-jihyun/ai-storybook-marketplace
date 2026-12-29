import { createContext, useContext } from 'react';
import { FlatList, ScrollView, View, type FlatListProps, type ScrollViewProps, type ViewProps } from 'react-native';

/**
 * 표준 웹 스크롤 구조
 * - 스크롤 영역(막대가 붙는 곳)은 화면 전체 폭, 내용 폭 제한·가운데 정렬은 안쪽(contentContainerStyle)에서 한다.
 * - 그래서 넓은 화면(PC·폴더블 펼침)에서도 스크롤바가 브라우저 창 맨 오른쪽 끝에 붙는다.
 * Screen 이 이 폭을 알려 준다.
 */
export const ContentWidthContext = createContext<number | undefined>(undefined);

function useWrap() {
  const maxWidth = useContext(ContentWidthContext);
  return maxWidth ? { width: '100%' as const, maxWidth, alignSelf: 'center' as const } : null;
}

export function Scroll({ contentContainerStyle, ...rest }: ScrollViewProps) {
  const wrap = useWrap();
  return <ScrollView {...rest} contentContainerStyle={wrap ? [contentContainerStyle, wrap] : contentContainerStyle} />;
}

export function List<T>({ contentContainerStyle, ...rest }: FlatListProps<T>) {
  const wrap = useWrap();
  return <FlatList {...rest} contentContainerStyle={wrap ? [contentContainerStyle, wrap] : contentContainerStyle} />;
}

/** 스크롤 밖에 놓이는 머리글(검색창·필터 등)을 스크롤 안쪽 내용과 같은 폭·같은 가운데 정렬로 맞춘다 */
export function Bounded({ style, ...rest }: ViewProps) {
  const wrap = useWrap();
  return <View {...rest} style={wrap ? [wrap, style] : style} />;
}
