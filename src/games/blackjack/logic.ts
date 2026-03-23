import { Card, Hand, GameState, GameStatus } from "./types";
import {
  SUITS,
  RANKS,
  RANK_VALUES,
  BLACKJACK,
  DEALER_STAND_THRESHOLD,
} from "./constants";

/**
 * Crea un deck estándar de 52 cartas y lo baraja (Fisher-Yates).
 */
export function createDeck(): Card[] {
  const deck: Card[] = [];

  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        suit,
        rank,
        value: RANK_VALUES[rank],
      });
    }
  }

  // Barajar usando Fisher-Yates
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
}

/**
 * Calcula el puntaje de una mano, ajustando Ases de 11 a 1 si se pasa de 21.
 */
export function calculateScore(cards: Card[]): number {
  let score = cards.reduce((sum, card) => sum + card.value, 0);
  let aces = cards.filter((c) => c.rank === "A").length;

  while (score > BLACKJACK && aces > 0) {
    score -= 10; // As pasa de 11 a 1
    aces--;
  }

  return score;
}

/**
 * Construye un objeto Hand a partir de un arreglo de cartas.
 */
export function buildHand(cards: Card[]): Hand {
  const score = calculateScore(cards);
  return {
    cards,
    score,
    isBusted: score > BLACKJACK,
    isBlackjack: cards.length === 2 && score === BLACKJACK,
  };
}

/**
 * Saca la carta del tope del deck.
 */
export function drawCard(deck: Card[]): Card {
  const card = deck.pop();
  if (!card) throw new Error("El deck está vacío");
  return card;
}

/**
 * Reparte las 2 cartas iniciales al jugador y al dealer.
 */
export function dealInitialCards(game: GameState): GameState {
  const playerCards = [drawCard(game.deck), drawCard(game.deck)];
  const dealerCards = [drawCard(game.deck), drawCard(game.deck)];

  const playerHand = buildHand(playerCards);
  const dealerHand = buildHand(dealerCards);

  let status: GameStatus = "player_turn";
  if (playerHand.isBlackjack) {
    status = "player_blackjack";
  }

  return { ...game, playerHand, dealerHand, status };
}

/**
 * El jugador pide una carta (hit).
 */
export function playerHit(game: GameState): GameState {
  const card = drawCard(game.deck);
  const cards = [...game.playerHand.cards, card];
  const playerHand = buildHand(cards);

  let status: GameStatus = "player_turn";
  if (playerHand.isBusted) {
    status = "player_busted";
  }

  return { ...game, playerHand, status };
}

/**
 * El jugador se planta (stand) y el dealer juega automáticamente.
 */
export function playerStand(game: GameState): GameState {
  const result = dealerPlay({ ...game, status: "dealer_turn" });
  return resolveGame(result);
}

/**
 * Lógica automática del dealer: pide carta mientras su puntaje sea < 17.
 */
export function dealerPlay(game: GameState): GameState {
  const dealerCards = [...game.dealerHand.cards];

  while (calculateScore(dealerCards) < DEALER_STAND_THRESHOLD) {
    dealerCards.push(drawCard(game.deck));
  }

  const dealerHand = buildHand(dealerCards);
  return { ...game, dealerHand };
}

/**
 * Determina el resultado final del juego.
 */
export function resolveGame(game: GameState): GameState {
  const { playerHand, dealerHand } = game;

  let status: GameStatus;

  if (dealerHand.isBusted) {
    status = "dealer_busted";
  } else if (playerHand.score > dealerHand.score) {
    status = "player_wins";
  } else if (dealerHand.score > playerHand.score) {
    status = "dealer_wins";
  } else {
    status = "push";
  }

  return { ...game, status };
}
