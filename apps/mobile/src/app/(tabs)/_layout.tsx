import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { useWindowDimensions, type ColorValue } from 'react-native';
import { BREAK_EXPANDED, colors, fonts, RAIL_WIDTH } from '../../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];
const icon = (on: IconName, off: IconName) => ({ color, focused }: { color: ColorValue; focused: boolean }) => (
  <Ionicons name={focused ? on : off} size={24} color={color as string} />
);

export default function TabsLayout() {
  // 넓은 화면(PC·가로 펼침)에서는 하단 탭이 화면 끝까지 퍼지지 않게 왼쪽 메뉴로
  const rail = useWindowDimensions().width >= BREAK_EXPANDED;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.inkMute,
        tabBarPosition: rail ? 'left' : 'bottom',
        tabBarVariant: rail ? 'material' : 'uikit',
        tabBarLabelPosition: rail ? 'below-icon' : undefined,
        tabBarActiveBackgroundColor: rail ? colors.sunSoft : undefined,
        tabBarStyle: rail
          ? { backgroundColor: colors.surface, borderRightColor: colors.line, borderRightWidth: 1, paddingTop: 12, width: RAIL_WIDTH }
          : { backgroundColor: colors.surface, borderTopColor: colors.line, height: 64, paddingTop: 6 },
        tabBarLabelStyle: rail ? { fontFamily: fonts.title, fontSize: 12, marginTop: 2 } : { fontFamily: fonts.title, fontSize: 12, marginBottom: 6 },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: '홈', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="categories" options={{ title: '카테고리', tabBarIcon: icon('grid', 'grid-outline') }} />
      <Tabs.Screen name="search" options={{ title: '검색', tabBarIcon: icon('search', 'search-outline') }} />
      <Tabs.Screen name="library" options={{ title: '내 서재', tabBarIcon: icon('library', 'library-outline') }} />
      <Tabs.Screen name="my" options={{ title: '마이', tabBarIcon: icon('person-circle', 'person-circle-outline') }} />
    </Tabs>
  );
}
