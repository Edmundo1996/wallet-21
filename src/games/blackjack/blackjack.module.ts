import { Module } from "@nestjs/common";
import { BlackjackController } from "./blackjack.controller";
import { BlackjackService } from "./blackjack.service";
// TODO: Descomentar para activar apuestas reales
// import { WalletModule } from "../../wallet/wallet.module";

@Module({
  // imports: [WalletModule],
  controllers: [BlackjackController],
  providers: [BlackjackService],
  exports: [BlackjackService],
})
export class BlackjackModule {}
