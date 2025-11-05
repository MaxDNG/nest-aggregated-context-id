import { Inject, Injectable, Scope } from '@nestjs/common';
import { IStrategy, STRATEGY_TOKEN } from './strategies/strategy.interface';
import { ModuleRef, REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST, durable: true })
export class StrategyRegistry {
  private strategies: IStrategy[] = [];
  constructor(
    private readonly moduleRef: ModuleRef,
    @Inject(REQUEST) private readonly request: Request,
  ) {
    this.moduleRef
      .resolve<IStrategy>(STRATEGY_TOKEN, undefined, {
        strict: false,
        each: true,
      })
      .then((strategies) => {
        this.strategies = strategies;
      })
      .catch((err) => {
        // Handle the error appropriately
        console.error('Error resolving strategies:', err);
      });
  }

  register(strategy: IStrategy) {
    this.strategies.push(strategy);
  }

  getStrategies(): IStrategy[] {
    return this.strategies;
  }
}
