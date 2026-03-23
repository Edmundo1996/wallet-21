import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { WalletModule } from "./wallet/wallet.module";
import { BlackjackModule } from "./games/blackjack/blackjack.module";

@Module({
  imports: [WalletModule, BlackjackModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
