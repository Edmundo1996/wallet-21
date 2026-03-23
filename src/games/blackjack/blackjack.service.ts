import { Injectable, BadRequestException } from "@nestjs/common";
import { createDeck, dealInitialCards, playerHit, playerStand } from "./logic";
import { GameState, GameStatus } from "./types";
import { randomUUID } from "crypto";
// TODO: Descomentar para activar apuestas reales
// import { ProcessBetUseCase } from "../../wallet/application/use-cases/process-bet.use-case";
// import { CreditWinnerUseCase } from "../../wallet/application/use-cases/credit-winner.use-case";

/** Statuses que indican que el jugador ganó */
const PLAYER_WIN_STATUSES: GameStatus[] = [
  "player_wins",
  "player_blackjack",
  "dealer_busted",
];

/** Statuses que indican empate */
const PUSH_STATUSES: GameStatus[] = ["push"];

@Injectable()
export class BlackjackService {
  /** Partidas activas en memoria por `userId` */
  private games = new Map<string, GameState>();

  // TODO: Descomentar para activar apuestas reales
  // constructor(
  //   private readonly processBetUseCase: ProcessBetUseCase,
  //   private readonly creditWinnerUseCase: CreditWinnerUseCase,
  // ) {}

  /**
   * Inicia una nueva partida: cobra la apuesta, crea el deck, reparte cartas.
   */
  async startGame(userId: string, bet: number): Promise<GameState> {
    // TODO: Descomentar para activar apuestas reales
    // await this.processBetUseCase.execute({
    //   userId,
    //   chipsAmount: bet,
    //   gameDescription: `Apuesta en Blackjack`,
    // });

    // Crear la partida
    const game: GameState = {
      id: randomUUID(),
      deck: createDeck(),
      playerHand: { cards: [], score: 0, isBusted: false, isBlackjack: false },
      dealerHand: { cards: [], score: 0, isBusted: false, isBlackjack: false },
      status: "waiting_bet",
      bet,
      userId,
    };

    const started = dealInitialCards(game);
    this.games.set(userId, started);

    // Si sacó blackjack, el juego terminó
    if (started.status === "player_blackjack") {
      // TODO: Descomentar para activar apuestas reales
      // await this.settleGame(started);
      return this.getVisibleState(started, true);
    }

    return this.getVisibleState(started, false);
  }

  /**
   * El jugador pide carta (hit).
   */
  async hit(userId: string): Promise<GameState> {
    const game = this.getActiveGame(userId);

    if (game.status !== "player_turn") {
      throw new BadRequestException("No es turno del jugador");
    }

    const updated = playerHit(game);
    this.games.set(userId, updated);

    // Si se pasó de 21, pierde — fichas ya descontadas
    if (updated.status === "player_busted") {
      return this.getVisibleState(updated, true);
    }

    return this.getVisibleState(updated, false);
  }

  /**
   * El jugador se planta (stand). El dealer juega y se resuelve el resultado.
   */
  async stand(userId: string): Promise<GameState> {
    const game = this.getActiveGame(userId);

    if (game.status !== "player_turn") {
      throw new BadRequestException("No es turno del jugador");
    }

    const finished = playerStand(game);
    this.games.set(userId, finished);

    // TODO: Descomentar para activar apuestas reales
    // await this.settleGame(finished);

    return this.getVisibleState(finished, true);
  }

  /**
   * Consulta el estado actual de la partida.
   */
  getGame(userId: string): GameState {
    const game = this.getActiveGame(userId);
    const gameOver =
      game.status !== "player_turn" && game.status !== "waiting_bet";
    return this.getVisibleState(game, gameOver);
  }

  /**
   * Liquida el resultado: acredita fichas si el jugador ganó o empató.
   * TODO: Descomentar para activar apuestas reales
   */
  // private async settleGame(game: GameState): Promise<void> {
  //   const { userId, bet, status } = game;
  //
  //   let payout = 0;
  //
  //   if (status === "player_blackjack") {
  //     payout = Math.floor(bet * 2.5);
  //   } else if (PLAYER_WIN_STATUSES.includes(status)) {
  //     payout = bet * 2;
  //   } else if (PUSH_STATUSES.includes(status)) {
  //     payout = bet;
  //   }
  //
  //   if (payout > 0) {
  //     await this.creditWinnerUseCase.execute({
  //       userId,
  //       chipsAmount: payout,
  //       gameDescription: `Blackjack — ${this.statusLabel(status)}`,
  //     });
  //   }
  // }

  private statusLabel(status: GameStatus): string {
    const labels: Record<string, string> = {
      player_wins: "Victoria",
      player_blackjack: "¡Blackjack!",
      dealer_busted: "Dealer se pasó",
      push: "Empate",
      player_busted: "Te pasaste de 21",
      dealer_wins: "Dealer gana",
    };
    return labels[status] ?? status;
  }

  private getActiveGame(userId: string): GameState {
    const game = this.games.get(userId);
    if (!game) {
      throw new BadRequestException("No hay partida activa para este usuario");
    }
    return game;
  }

  /**
   * Devuelve el estado visible: oculta la segunda carta del dealer
   * mientras el juego no haya terminado.
   */
  private getVisibleState(game: GameState, showAll: boolean): GameState {
    if (showAll) {
      return { ...game, deck: [] };
    }

    const visibleDealerCards = [game.dealerHand.cards[0]];
    return {
      ...game,
      deck: [],
      dealerHand: {
        cards: visibleDealerCards,
        score: visibleDealerCards[0].value,
        isBusted: false,
        isBlackjack: false,
      },
    };
  }
}
