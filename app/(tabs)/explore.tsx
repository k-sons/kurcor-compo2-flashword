import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { Card } from '@/data';
import { useFlashcardStore } from '@/store';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

type ProgressFilter = 'all' | 'unseen' | 'seen';

function normalizeQuery(q: string): string {
  return q.trim().toLowerCase();
}

function cardMatchesQuery(
  card: Card,
  q: string,
  deckTitleLower: string,
): boolean {
  if (!q) return true;
  const front = card.front.toLowerCase();
  const back = card.back.toLowerCase();
  const tags = card.tags.join(' ').toLowerCase();
  return (
    front.includes(q) ||
    back.includes(q) ||
    tags.includes(q) ||
    deckTitleLower.includes(q)
  );
}

export default function GlobalSearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const [query, setQuery] = useState('');
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>('all');
  const hasHydrated = useFlashcardStore((s) => s.hasHydrated);
  const allCards = useFlashcardStore((s) => s.cards);
  const decks = useFlashcardStore((s) => s.decks);
  const progressByCardId = useFlashcardStore((s) => s.progressByCardId);

  const borderColor = useThemeColor(
    { light: '#E8E8E8', dark: '#2C2C2E' },
    'text',
  );
  const inputBg = useThemeColor(
    { light: '#F2F2F7', dark: '#1C1C1E' },
    'background',
  );
  const placeholderColor = Colors[colorScheme ?? 'light'].icon;

  const deckTitleById = useMemo(() => {
    const m = new Map<string, string>();
    decks.forEach((d) => m.set(d.id, d.title));
    return m;
  }, [decks]);

  const deckTitleLowerById = useMemo(() => {
    const m = new Map<string, string>();
    decks.forEach((d) => m.set(d.id, d.title.toLowerCase()));
    return m;
  }, [decks]);

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    const base = q
      ? allCards.filter((c) =>
          cardMatchesQuery(c, q, deckTitleLowerById.get(c.deckId) ?? ''),
        )
      : [...allCards];

    if (progressFilter === 'all') return base;
    return base.filter((c) => {
      const timesReviewed = progressByCardId[c.id]?.timesReviewed ?? 0;
      const seen = timesReviewed > 0;
      return progressFilter === 'seen' ? seen : !seen;
    });
  }, [allCards, deckTitleLowerById, progressByCardId, progressFilter, query]);

  if (!hasHydrated) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
        <ThemedText style={styles.loadingText}>진행률 불러오는 중…</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <ThemedText type="title">검색</ThemedText>
        <ThemedText style={styles.sub}>
          모든 덱의 앞·뒷면·태그·덱 이름에서 검색합니다.
        </ThemedText>
      </View>

      <View style={styles.inputWrap}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="검색어 입력"
          placeholderTextColor={placeholderColor}
          style={[
            styles.search,
            {
              backgroundColor: inputBg,
              borderColor,
              color: Colors[colorScheme ?? 'light'].text,
            },
          ]}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.filterRow}>
        <Pressable
          onPress={() => setProgressFilter('all')}
          style={({ pressed }) => [
            styles.filterChip,
            { borderColor },
            progressFilter === 'all' && styles.filterChipActive,
            pressed && styles.pressed,
          ]}>
          <ThemedText style={styles.filterChipText}>전체</ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setProgressFilter('unseen')}
          style={({ pressed }) => [
            styles.filterChip,
            { borderColor },
            progressFilter === 'unseen' && styles.filterChipActive,
            pressed && styles.pressed,
          ]}>
          <ThemedText style={styles.filterChipText}>미학습</ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setProgressFilter('seen')}
          style={({ pressed }) => [
            styles.filterChip,
            { borderColor },
            progressFilter === 'seen' && styles.filterChipActive,
            pressed && styles.pressed,
          ]}>
          <ThemedText style={styles.filterChipText}>학습함</ThemedText>
        </Pressable>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 24,
          gap: 8,
        }}
        ListHeaderComponent={
          query.trim() ? (
            <ThemedText style={styles.resultCount}>
              결과 {filtered.length}건 · {progressFilterLabel(progressFilter)}
            </ThemedText>
          ) : (
            <ThemedText style={styles.resultCount}>
              전체 {allCards.length}장 · {progressFilterLabel(progressFilter)}
            </ThemedText>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/deck/${item.deckId}`)}
            style={({ pressed }) => [
              styles.cardRow,
              { borderColor },
              pressed && styles.cardRowPressed,
            ]}>
            <ThemedText style={styles.deckBadge}>
              {deckTitleById.get(item.deckId) ?? item.deckId}
            </ThemedText>
            <ThemedText type="defaultSemiBold" numberOfLines={2}>
              {item.front}
            </ThemedText>
            <ThemedText numberOfLines={1} style={styles.backPreview}>
              {item.back}
            </ThemedText>
            <ThemedText style={styles.progressLine}>
              {renderProgressText(progressByCardId[item.id])}
            </ThemedText>
          </Pressable>
        )}
        ListEmptyComponent={
          query.trim() ? (
            <ThemedText style={styles.empty}>결과가 없습니다.</ThemedText>
          ) : null
        }
      />
    </ThemedView>
  );
}

function progressFilterLabel(filter: ProgressFilter): string {
  if (filter === 'unseen') return '미학습만';
  if (filter === 'seen') return '학습한 것만';
  return '전체';
}

function renderProgressText(progress: { timesReviewed: number; timesCorrect: number } | undefined): string {
  if (!progress || (progress.timesReviewed ?? 0) === 0) return '미학습';
  const reviewed = progress.timesReviewed ?? 0;
  const correct = progress.timesCorrect ?? 0;
  const acc = reviewed > 0 ? Math.round((correct / reviewed) * 100) : 0;
  return `복습 ${reviewed}회 · 정답률 ${acc}%`;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 10,
  },
  loadingText: {
    opacity: 0.7,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 6,
  },
  sub: {
    opacity: 0.75,
    fontSize: 15,
  },
  inputWrap: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8,
  },
  filterChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterChipActive: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  filterChipText: {
    fontSize: 13,
  },
  pressed: {
    opacity: 0.85,
  },
  search: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
  },
  resultCount: {
    marginBottom: 10,
    opacity: 0.7,
    fontSize: 14,
  },
  cardRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  cardRowPressed: {
    opacity: 0.88,
  },
  deckBadge: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 2,
  },
  backPreview: {
    fontSize: 14,
    opacity: 0.8,
  },
  progressLine: {
    fontSize: 12,
    opacity: 0.65,
    marginTop: 4,
  },
  empty: {
    textAlign: 'center',
    marginTop: 24,
    opacity: 0.7,
  },
});
