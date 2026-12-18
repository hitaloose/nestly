import { Account } from '../../domain/account';

export const ACCOUNT_WRITER = Symbol('AccountWriter');

export interface AccountWriter {
  saveMany(accounts: readonly Account[]): Promise<void>;
}
