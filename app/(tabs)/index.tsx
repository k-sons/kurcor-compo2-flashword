import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useFlashcardStore } from '@/store';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function DeckListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const decks = useFlashcardStore((s) => s.decks);
  const getDeckStudySummary = useFlashcardStore((s) => s.getDeckStudySummary);
  const borderColor = useThemeColor(
    { light: '#E8E8E8', dark: '#2C2C2E' },
    'text',
  );

  return (
    <ThemedView style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <ThemedText type="title">단어장</ThemedText>
        <ThemedText style={styles.sub}>
          덱을 선택해 카드 목록·학습으로 이동합니다.
        </ThemedText>
      </View>
      <FlatList
        data={decks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 24,
          gap: 10,
        }}
        renderItem={({ item }) => {
          const { studiedCount, total } = getDeckStudySummary(item.id);
          const pct = total > 0 ? Math.round((studiedCount / total) * 100) : 0;
          return (
            <Pressable
              onPress={() => router.push(`/deck/${item.id}`)}
              style={({ pressed }) => [
                styles.deckCard,
                { borderColor },
                pressed && styles.deckCardPressed,
              ]}>
              <ThemedText type="subtitle">{item.title}</ThemedText>
              <ThemedText style={styles.desc} numberOfLines={2}>
                {item.description}
              </ThemedText>
              <View style={styles.row}>
                <ThemedText style={styles.meta}>
                  카드 {item.cardCount}장 · 복습 기록 {studiedCount}/{total} ({pct}%)
                </ThemedText>
              </View>
            </Pressable>
          );
        }}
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
    paddingBottom: 16,
    gap: 6,
  },
  sub: {
    opacity: 0.75,
    fontSize: 15,
  },
  deckCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 6,
  },
  deckCardPressed: {
    opacity: 0.88,
  },
  desc: {
    fontSize: 15,
    opacity: 0.85,
  },
  row: {
    marginTop: 4,
  },
  meta: {
    fontSize: 13,
    opacity: 0.65,
  },
});
