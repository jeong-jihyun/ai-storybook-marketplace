import type { BookSummary } from '@storybook/shared-types';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useBookList, useCategories, useLibrary } from '../hooks/queries';
import { readMinutes } from '../services/format';
import { useReading } from '../store/reading';
import { colors, radius, space, type as t } from '../theme';
import { BookCard } from './BookCard';
import { Chips } from './Chips';
import { Cover } from './Cover';
import { SectionHeader } from './SectionHeader';

export function Rail({ books, exclude }: { books: BookSummary[]; exclude?: string }) {
  const list = exclude ? books.filter((b) => b.id !== exclude) : books;
  return (
    <FlatList
      horizontal
      data={list}
      keyExtractor={(b) => b.id}
      renderItem={({ item }) => <BookCard book={item} width={128} />}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: space.xl, gap: space.lg }}
    />
  );
}

const AGES = ['3', '4', '5', '6', '7'] as const;

/** 나이별 책장: 나이를 고르면 그 나이에 맞는 책이 나온다 */
export function AgeShelf() {
  const router = useRouter();
  const [age, setAge] = useState<string>('5');
  const q = useBookList(undefined, 'popular', Number(age));
  const items = q.data?.pages[0]?.items ?? [];
  return (
    <View style={styles.section}>
      <SectionHeader title="우리 아이 나이별 책장" emoji="🧒" onMore={() => router.push({ pathname: '/category/[slug]', params: { slug: 'all', age } })} />
      <View style={{ marginBottom: space.sm }}>
        <Chips options={AGES.map((a) => ({ value: a, label: `${a}세` }))} value={age} onChange={setAge} />
      </View>
      {items.length ? <Rail books={items} /> : <Text style={[t.caption, { paddingHorizontal: space.xl }]}>{q.isLoading ? '불러오는 중…' : `${age}세에게 맞는 책을 준비 중이에요.`}</Text>}
    </View>
  );
}

/** 주제별 책장 한 줄 */
function TopicShelf({ slug, name, emoji }: { slug: string; name: string; emoji: string }) {
  const router = useRouter();
  const q = useBookList(slug, 'popular');
  const items = q.data?.pages[0]?.items ?? [];
  if (!items.length) return null;
  return (
    <View style={styles.section}>
      <SectionHeader title={name} emoji={emoji} onMore={() => router.push({ pathname: '/category/[slug]', params: { slug } })} />
      <Rail books={items} />
    </View>
  );
}

export function TopicShelves() {
  const cats = useCategories();
  return (
    <>
      {(cats.data ?? []).filter((c) => c.bookCount > 0).map((c) => (
        <TopicShelf key={c.id} slug={c.slug} name={c.name} emoji={c.emoji} />
      ))}
    </>
  );
}

/** 비슷한 책: 같은 주제의 다른 책 */
export function SimilarShelf({ slug, exclude }: { slug: string; exclude: string }) {
  const q = useBookList(slug, 'popular');
  const items = (q.data?.pages[0]?.items ?? []).filter((b) => b.id !== exclude);
  if (!items.length) return null;
  return (
    <View style={{ marginTop: space.xl, marginHorizontal: -space.xl }}>
      <SectionHeader title="이런 책도 좋아해요" emoji="📚" />
      <Rail books={items} />
    </View>
  );
}

/** 이어 읽기: 읽다 만 책 (로그인한 사람의 구매한 책) */
export function ContinueShelf({ compact }: { compact?: boolean }) {
  const router = useRouter();
  const { progress } = useReading();
  const lib = useLibrary();
  const items = progress
    .map((p) => ({ p, book: lib.data?.find((x) => x.book.id === p.id)?.book }))
    .filter((x): x is { p: (typeof progress)[number]; book: BookSummary } => !!x.book);
  if (!items.length) return null;
  return (
    <View style={compact ? { marginTop: space.lg } : styles.section}>
      <SectionHeader title="이어 읽기" emoji="🔖" />
      <FlatList
        horizontal
        data={items}
        keyExtractor={(x) => x.book.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: space.xl, gap: space.lg }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/read/[bookId]', params: { bookId: item.book.id } })}
            style={({ pressed }) => [styles.cont, pressed && { opacity: 0.85 }]}
            accessibilityRole="button"
            accessibilityLabel={`${item.book.title} 이어 읽기, ${item.p.page}쪽부터`}
          >
            <Cover url={item.book.coverUrl} width={72} label={item.book.title} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={t.cardTitle} numberOfLines={2}>{item.book.title}</Text>
              <Text style={t.caption}>{item.p.page} / {item.p.total}쪽 · 남은 약 {readMinutes(item.p.total - item.p.page)}분</Text>
              <View style={styles.bar}><View style={[styles.barOn, { width: `${Math.min(100, (item.p.page / item.p.total) * 100)}%` }]} /></View>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: space.xxl },
  cont: { width: 280, flexDirection: 'row', gap: space.md, alignItems: 'center', padding: space.md, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line },
  bar: { height: 8, borderRadius: 4, backgroundColor: colors.line, overflow: 'hidden' },
  barOn: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
});

