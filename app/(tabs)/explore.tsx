import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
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
  const allCards = useFlashcardStore((s) => s.cards);
  const decks = useFlashcardStore((s) => s.decks);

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
    if (!q) return [...allCards];
    return allCards.filter((c) =>
      cardMatchesQuery(c, q, deckTitleLowerById.get(c.deckId) ?? ''),
    );
  }, [allCards, query, deckTitleLowerById]);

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
              결과 {filtered.length}건
            </ThemedText>
          ) : (
            <ThemedText style={styles.resultCount}>
              전체 {allCards.length}장 · 검색어를 입력하세요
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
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
  empty: {
    textAlign: 'center',
    marginTop: 24,
    opacity: 0.7,
  },
});
