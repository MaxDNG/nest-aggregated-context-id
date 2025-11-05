import { Module } from '@nestjs/common';
import { STRATEGY_TOKEN } from '../strategy.interface';
import { StrategyB } from './strategy-b';

@Module({
  providers: [
    {
      provide: STRATEGY_TOKEN,
      useClass: StrategyB,
    },
  ],
  exports: [STRATEGY_TOKEN],
})
export class StrategyBModule {}
