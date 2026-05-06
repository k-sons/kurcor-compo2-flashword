import { useLocalSearchParams, useRouter } from 'expo-router';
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

function cardMatchesQuery(card: Card, q: string): boolean {
  if (!q) return true;
  const front = card.front.toLowerCase();
  const back = card.back.toLowerCase();
  const tags = card.tags.join(' ').toLowerCase();
  return front.includes(q) || back.includes(q) || tags.includes(q);
}

export default function DeckCardsScreen() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const [query, setQuery] = useState('');
  const getDeckById = useFlashcardStore((s) => s.getDeckById);
  const getCardsByDeckId = useFlashcardStore((s) => s.getCardsByDeckId);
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

  const deck = useMemo(() => (deckId ? getDeckById(deckId) : undefined), [
    deckId,
    getDeckById,
  ]);

  const allCards = useMemo(
    () => (deckId ? [...getCardsByDeckId(deckId)] : []),
    [deckId, getCardsByDeckId],
  );

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    return allCards.filter((c) => cardMatchesQuery(c, q));
  }, [allCards, query]);

  if (!deckId || !deck) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>덱을 찾을 수 없습니다.</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.headerBlock, { paddingTop: 8 }]}>
        <ThemedText type="subtitle">{deck.description}</ThemedText>
        <ThemedText style={styles.meta}>
          카드 {allCards.length}장 · 검색 결과 {filtered.length}장
        </ThemedText>
        <Pressable
          style={({ pressed }) => [
            styles.studyCta,
            pressed && styles.studyCtaPressed,
          ]}
          onPress={() => router.push(`/deck/${deckId}/study`)}>
          <ThemedText type="defaultSemiBold" style={styles.studyCtaText}>
            이 덱 학습하기
          </ThemedText>
        </Pressable>
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="앞면·뒷면·태그 검색"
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

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 16,
          gap: 8,
        }}
        renderItem={({ item }) => (
          <View style={[styles.cardRow, { borderColor }]}>
            <ThemedText type="defaultSemiBold" numberOfLines={2}>
              {item.front}
            </ThemedText>
            <ThemedText numberOfLines={1} style={styles.cardBackPreview}>
              {item.back}
            </ThemedText>
            <ThemedText style={styles.progressLine}>
              {renderProgressText(progressByCardId[item.id])}
            </ThemedText>
            {item.tags.length > 0 ? (
              <ThemedText style={styles.tags}>{item.tags.join(' · ')}</ThemedText>
            ) : null}
          </View>
        )}
        ListEmptyComponent={
          <ThemedText style={styles.empty}>검색 결과가 없습니다.</ThemedText>
        }
      />
    </ThemedView>
  );
}

function renderProgressText(progress: { timesReviewed: number; timesCorrect: number } | undefined): string {
  if (!progress || (progress.timesReviewed ?? 0) === 0) return '미학습';
  const reviewed = progress.timesReviewed ?? 0;
  const correct = progress.timesCorrect ?? 0;
  const acc = reviewed > 0 ? Math.round((correct / reviewed) * 100) : 0;
  return `복습 ${reviewed}회 · 정답률 ${acc}%`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  headerBlock: {
    gap: 6,
    marginBottom: 12,
  },
  meta: {
    opacity: 0.75,
    fontSize: 14,
  },
  studyCta: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#0a7ea4',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  studyCtaPressed: {
    opacity: 0.85,
  },
  studyCtaText: {
    color: '#fff',
  },
  search: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 12,
  },
  cardRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  cardBackPreview: {
    fontSize: 14,
    opacity: 0.8,
  },
  tags: {
    fontSize: 12,
    opacity: 0.65,
    marginTop: 4,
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
