import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useFlashcardStore } from '@/store';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function DeckStudyScreen() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);
  const hasHydrated = useFlashcardStore((s) => s.hasHydrated);
  const getDeckById = useFlashcardStore((s) => s.getDeckById);
  const getCardsByDeckId = useFlashcardStore((s) => s.getCardsByDeckId);
  const recordReview = useFlashcardStore((s) => s.recordReview);

  const borderColor = useThemeColor(
    { light: '#E8E8E8', dark: '#2C2C2E' },
    'text',
  );
  const cardFaceBg = useThemeColor(
    { light: '#F8F9FA', dark: '#2C2C2E' },
    'background',
  );

  const deck = useMemo(() => (deckId ? getDeckById(deckId) : undefined), [
    deckId,
    getDeckById,
  ]);

  const cards = useMemo(
    () => (deckId ? [...getCardsByDeckId(deckId)] : []),
    [deckId, getCardsByDeckId],
  );

  const current = cards[index];
  const total = cards.length;
  const canPrev = index > 0;
  const canNext = index < total - 1;

  const goPrev = () => {
    if (!canPrev) return;
    setIndex((i) => i - 1);
    setShowBack(false);
  };

  const goNext = () => {
    if (!canNext) return;
    setIndex((i) => i + 1);
    setShowBack(false);
  };

  const toggleFace = () => {
    setShowBack((v) => !v);
  };

  const markKnown = () => {
    if (!current) return;
    recordReview(current.id, 'known');
    goNext();
  };

  const markUnknown = () => {
    if (!current) return;
    recordReview(current.id, 'unknown');
    goNext();
  };

  if (!hasHydrated) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator />
        <ThemedText style={styles.loadingText}>진행률 불러오는 중…</ThemedText>
      </ThemedView>
    );
  }

  if (!deckId || !deck) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>덱을 찾을 수 없습니다.</ThemedText>
      </ThemedView>
    );
  }

  if (total === 0) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>이 덱에 카드가 없습니다.</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.progressLabel}>
        {index + 1} / {total}
      </ThemedText>

      <Pressable
        onPress={toggleFace}
        style={({ pressed }) => [
          styles.cardFace,
          {
            borderColor,
            backgroundColor: cardFaceBg,
          },
          pressed && styles.cardPressed,
        ]}>
        <ThemedText type="subtitle" style={styles.faceHint}>
          {showBack ? '뒷면' : '앞면'} · 탭하면 뒤집기
        </ThemedText>
        <ThemedText type="title" style={styles.faceText}>
          {showBack ? current.back : current.front}
        </ThemedText>
      </Pressable>

      <View style={[styles.actionRow, { paddingBottom: insets.bottom + 8 }]}>
        <Pressable
          onPress={markUnknown}
          style={({ pressed }) => [
            styles.gradeBtn,
            styles.gradeBtnUnknown,
            pressed && styles.gradeBtnPressed,
          ]}>
          <ThemedText style={styles.gradeBtnText}>몰라요</ThemedText>
        </Pressable>
        <Pressable
          onPress={markKnown}
          style={({ pressed }) => [
            styles.gradeBtn,
            styles.gradeBtnKnown,
            pressed && styles.gradeBtnPressed,
          ]}>
          <ThemedText style={styles.gradeBtnText}>알아요</ThemedText>
        </Pressable>
      </View>

      <View style={[styles.navRow, { paddingBottom: insets.bottom + 8 }]}>
        <Pressable
          onPress={goPrev}
          disabled={!canPrev}
          style={({ pressed }) => [
            styles.navBtn,
            !canPrev && styles.navBtnDisabled,
            pressed && canPrev && styles.navBtnPressed,
          ]}>
          <ThemedText style={canPrev ? styles.navBtnText : styles.navBtnTextDisabled}>
            이전
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={goNext}
          disabled={!canNext}
          style={({ pressed }) => [
            styles.navBtn,
            !canNext && styles.navBtnDisabled,
            pressed && canNext && styles.navBtnPressed,
          ]}>
          <ThemedText style={canNext ? styles.navBtnText : styles.navBtnTextDisabled}>
            다음
          </ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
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
  progressLabel: {
    textAlign: 'center',
    marginBottom: 12,
    opacity: 0.8,
  },
  cardFace: {
    flex: 1,
    minHeight: 280,
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    justifyContent: 'center',
    marginBottom: 16,
  },
  cardPressed: {
    opacity: 0.92,
  },
  faceHint: {
    position: 'absolute',
    top: 16,
    left: 20,
    right: 20,
    fontSize: 13,
    opacity: 0.55,
  },
  faceText: {
    textAlign: 'center',
  },
  navRow: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    marginTop: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  gradeBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  gradeBtnKnown: {
    backgroundColor: '#0a7ea4',
  },
  gradeBtnUnknown: {
    backgroundColor: '#687076',
  },
  gradeBtnPressed: {
    opacity: 0.88,
  },
  gradeBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  navBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
  },
  navBtnPressed: {
    opacity: 0.88,
  },
  navBtnDisabled: {
    backgroundColor: '#687076',
    opacity: 0.4,
  },
  navBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  navBtnTextDisabled: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    opacity: 0.8,
  },
});
