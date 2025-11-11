import { Inject, Injectable, Scope } from '@nestjs/common';
import { IStrategy, STRATEGY_TOKEN } from './strategies/strategy.interface';
import { ContextIdFactory, ModuleRef, REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST, durable: true })
export class StrategyRegistry {
  private strategies: IStrategy[] = [];
  constructor(
    private readonly moduleRef: ModuleRef,
    @Inject(REQUEST) private readonly request: Request,
  ) {
    // Option 1: Using undefined contextId
    // const contextId = undefined

    // Option 2: Using ContextIdFactory
    const contextId = ContextIdFactory.getByRequest(this.request);

    console.log('Strategy Registry ContextId:', contextId);
    this.moduleRef
      .resolve<IStrategy>(STRATEGY_TOKEN, contextId, {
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
