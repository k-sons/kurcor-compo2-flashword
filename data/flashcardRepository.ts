import mockJson from './mockData.json';
import type {
  Card,
  CardId,
  CardProgress,
  Deck,
  DeckId,
  FlashcardDataSnapshot,
} from './types';

const snapshot = mockJson as FlashcardDataSnapshot;

export function getSnapshot(): Readonly<FlashcardDataSnapshot> {
  return snapshot;
}

export function getDecks(): readonly Deck[] {
  return snapshot.decks;
}

export function getCards(): readonly Card[] {
  return snapshot.cards;
}

export function getCardsByDeck(deckId: DeckId): readonly Card[] {
  return snapshot.cards.filter((c) => c.deckId === deckId);
}

export function getProgressForCard(cardId: CardId): CardProgress | undefined {
  return snapshot.progressByCardId[cardId];
}

export function getProgressByCardId(): Readonly<
  Partial<Record<CardId, CardProgress>>
> {
  return snapshot.progressByCardId;
}

/** 덱별로 최소 1회 이상 복습한 카드 수 / 전체 카드 수 */
export function getDeckStudySummary(deckId: DeckId): {
  studiedCount: number;
  total: number;
} {
  const cards = snapshot.cards.filter((c) => c.deckId === deckId);
  const progress = snapshot.progressByCardId;
  const studiedCount = cards.filter(
    (c) => (progress[c.id]?.timesReviewed ?? 0) > 0,
  ).length;
  return { studiedCount, total: cards.length };
}
