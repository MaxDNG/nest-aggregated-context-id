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

  getHello(): string {
    return 'Hello from SharedService!';
  }
}
