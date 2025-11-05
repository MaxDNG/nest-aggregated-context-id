export const STRATEGY_TOKEN = Symbol('STRATEGY_TOKEN');

export interface IStrategy {
  getName(): string;
}
