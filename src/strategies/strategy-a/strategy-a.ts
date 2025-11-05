import { Injectable, Scope } from '@nestjs/common';
import { IStrategy } from '../strategy.interface';
import { SharedService } from 'src/shared/shared.service';

@Injectable({ scope: Scope.REQUEST, durable: true })
export class StrategyA implements IStrategy {
  constructor(private readonly sharedService: SharedService) {}
  getName(): string {
    this.sharedService.getHello();
    return 'Strategy A';
  }
}
