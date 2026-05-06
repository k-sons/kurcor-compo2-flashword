/** 덱·카드 id는 mockData.json과 동일한 문자열 규칙(deck-1, card-1) */
export type DeckId = string;
export type CardId = string;

export interface Deck {
  id: DeckId;
  title: string;
  description: string;
  createdAt: string;
  cardCount: number;
}

export interface Card {
  id: CardId;
  deckId: DeckId;
  front: string;
  back: string;
  tags: string[];
  createdAt: string;
}

/** 학습 진행(SRS 필드 포함, 일부 카드만 존재할 수 있음) */
export interface CardProgress {
  lastReviewedAt: string | null;
  correctStreak: number;
  timesReviewed: number;
  timesCorrect: number;
  easeFactor: number;
  intervalDays: number;
  nextReviewAt: string | null;
}

export interface FlashcardDataSnapshot {
  decks: Deck[];
  cards: Card[];
  progressByCardId: Partial<Record<CardId, CardProgress>>;
}
