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
    console.log('SharedService says:', this.sharedService.getHello());
    console.log(
      'Registered strategies:',
      strategies.map((s) => s.getName()),
    );
    return 'Hello World!\n' + strategies.map((s) => s.getName()).join(', ');
  }
}
