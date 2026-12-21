import { AccountKind } from '@nestly/shared';
import { Account } from '../../domain/account';

export const ACCOUNT_READER = Symbol('AccountReader');

export interface AccountReader {
  findByIds(ids: readonly string[]): Promise<Account[]>;
  findByPluggyIds(pluggyAccountIds: readonly string[]): Promise<Account[]>;
  findByKind(kind: AccountKind): Promise<Account[]>;
}
