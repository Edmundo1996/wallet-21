import { Controller, Post, Get, Body, Param } from "@nestjs/common";
import { BlackjackService } from "./blackjack.service";

@Controller("blackjack")
export class BlackjackController {
  constructor(private readonly blackjackService: BlackjackService) {}

  /** POST /blackjack/start — Inicia una nueva partida */
  @Post("start")
  async startGame(@Body() body: { userId: string; bet: number }) {
    return this.blackjackService.startGame(body.userId, body.bet);
  }

  /** POST /blackjack/hit — El jugador pide carta */
  @Post("hit")
  async hit(@Body() body: { userId: string }) {
    return this.blackjackService.hit(body.userId);
  }

  /** POST /blackjack/stand — El jugador se planta, el dealer juega */
  @Post("stand")
  async stand(@Body() body: { userId: string }) {
    return this.blackjackService.stand(body.userId);
  }

  /** GET /blackjack/game/:userId — Consultar estado de la partida */
  @Get("game/:userId")
  getGame(@Param("userId") userId: string) {
    return this.blackjackService.getGame(userId);
  }
}
