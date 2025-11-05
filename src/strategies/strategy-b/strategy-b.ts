import { Injectable, Scope } from '@nestjs/common';
import { IStrategy } from '../strategy.interface';

@Injectable({ scope: Scope.REQUEST, durable: true })
export class StrategyB implements IStrategy {
  getName(): string {
    return 'Strategy B';
  }
}
