import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { getSnapshot } from '@/data';
import type { Card, CardId, CardProgress, Deck, DeckId } from '@/data';

type ProgressByCardId = Partial<Record<CardId, CardProgress>>;

export type ReviewGrade = 'known' | 'unknown';

export interface FlashcardState {
  decks: readonly Deck[];
  cards: readonly Card[];
  progressByCardId: ProgressByCardId;
  hasHydrated: boolean;

  getDeckById: (deckId: DeckId) => Deck | undefined;
  getCardsByDeckId: (deckId: DeckId) => Card[];
  getDeckStudySummary: (deckId: DeckId) => { studiedCount: number; total: number };

  recordReview: (cardId: CardId, grade: ReviewGrade) => void;
}

function nowIso(): string {
  return new Date().toISOString();
}

function ensureProgress(prev: CardProgress | undefined): CardProgress {
  if (prev) return prev;
  return {
    lastReviewedAt: null,
    correctStreak: 0,
    timesReviewed: 0,
    timesCorrect: 0,
    easeFactor: 2.5,
    intervalDays: 0,
    nextReviewAt: null,
  };
}

const initial = getSnapshot();

export const useFlashcardStore = create<FlashcardState>()(
  persist(
    (set, get) => ({
      decks: initial.decks,
      cards: initial.cards,
      progressByCardId: initial.progressByCardId,
      hasHydrated: false,

      getDeckById: (deckId) => get().decks.find((d) => d.id === deckId),

      getCardsByDeckId: (deckId) => get().cards.filter((c) => c.deckId === deckId),

      getDeckStudySummary: (deckId) => {
        const cards = get().cards.filter((c) => c.deckId === deckId);
        const progress = get().progressByCardId;
        const studiedCount = cards.filter(
          (c) => (progress[c.id]?.timesReviewed ?? 0) > 0,
        ).length;
        return { studiedCount, total: cards.length };
      },

      recordReview: (cardId, grade) => {
        set((state) => {
          const prev = state.progressByCardId[cardId];
          const base = ensureProgress(prev);
          const isCorrect = grade === 'known';
          const correctStreak = isCorrect ? base.correctStreak + 1 : 0;
          const timesReviewed = base.timesReviewed + 1;
          const timesCorrect = base.timesCorrect + (isCorrect ? 1 : 0);

          const next: CardProgress = {
            ...base,
            lastReviewedAt: nowIso(),
            correctStreak,
            timesReviewed,
            timesCorrect,
          };

          return {
            progressByCardId: {
              ...state.progressByCardId,
              [cardId]: next,
            },
          };
        });
      },
    }),
    {
      name: 'flashword-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ progressByCardId: state.progressByCardId }),
      // 직접 state를 mutate하면 Zustand가 구독자에게 알리지 않아 hasHydrated가 false로 남을 수 있음
      onRehydrateStorage: () => () => {
        useFlashcardStore.setState({ hasHydrated: true });
      },
    },
  ),
);

