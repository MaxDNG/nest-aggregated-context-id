import { Injectable, Scope } from '@nestjs/common';
import { StrategyRegistry } from './strategy-registry';
import { SharedService } from './shared/shared.service';

@Injectable({ scope: Scope.REQUEST, durable: true })
export class AppService {
  constructor(
    private readonly sharedService: SharedService,
    private readonly strategyRegistry: StrategyRegistry,
  ) {}
  getHello(): string {
    const strategies = this.strategyRegistry.getStrategies();
    console.log('SharedService item:', this.sharedService.getItem());
    const availableStrategies = strategies.map((s) => s.getName());
    console.log('Registered strategies:', availableStrategies.join(', '));
    return 'Hello World!\n' + availableStrategies.join(', ');
  }
}
