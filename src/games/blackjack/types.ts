export type Suit = "hearts" | "diamonds" | "clubs" | "spades";
export type Rank =
  | "A"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K";

export interface Card {
  suit: Suit;
  rank: Rank;
  value: number; // Valor numérico (A puede ser 1 u 11)
}

export interface Hand {
  cards: Card[];
  score: number;
  isBusted: boolean;
  isBlackjack: boolean;
}

export interface GameState {
  id: string;
  deck: Card[];
  playerHand: Hand;
  dealerHand: Hand;
  status: GameStatus;
  bet: number;
  userId: string;
}

export type GameStatus =
  | "waiting_bet"
  | "player_turn"
  | "dealer_turn"
  | "player_wins"
  | "dealer_wins"
  | "push"
  | "player_blackjack"
  | "player_busted"
  | "dealer_busted";
