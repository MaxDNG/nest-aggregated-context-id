import { Injectable, Scope } from '@nestjs/common';

@Injectable({ scope: Scope.REQUEST, durable: true })
export class SharedService {
  constructor() {
    console.log('SharedService instantiated');
  }

  getHello(): string {
    return 'Hello from SharedService!';
  }
}
