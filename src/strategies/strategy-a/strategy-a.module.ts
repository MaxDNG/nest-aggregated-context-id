import { Module } from '@nestjs/common';
import { STRATEGY_TOKEN } from '../strategy.interface';
import { StrategyA } from './strategy-a';

@Module({
  providers: [
    {
      provide: STRATEGY_TOKEN,
      useClass: StrategyA,
    },
  ],
  exports: [STRATEGY_TOKEN],
})
export class StrategyAModule {}
