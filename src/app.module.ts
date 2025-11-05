import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { StrategyAModule } from './strategies/strategy-a/strategy-a.module';
import { StrategyBModule } from './strategies/strategy-b/strategy-b.module';
import { StrategyRegistry } from './strategy-registry';
import { SharedModule } from './shared/shared.module';

@Module({
  imports: [StrategyAModule, StrategyBModule, SharedModule],
  controllers: [AppController],
  providers: [AppService, StrategyRegistry],
})
export class AppModule {}
