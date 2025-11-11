import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { AggregatedRequestPayload } from 'src/aggregate-strategy';

@Injectable({ scope: Scope.REQUEST, durable: true })
export class SharedService {
  constructor(
    @Inject(REQUEST) private readonly request: AggregatedRequestPayload,
  ) {
    console.log('SharedService instantiated', { request: this.request });
  }

  getItem(): string {
    console.log('==== calling SharedService.getItem');
    return 'Item from SharedService!';
  }
}
