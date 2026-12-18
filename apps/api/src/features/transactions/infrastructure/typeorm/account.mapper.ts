import { Account } from '../../domain/account';
import { AccountOrmEntity } from './account.orm-entity';

export function toAccount(entity: AccountOrmEntity): Account {
  return Account.restore({
    id: entity.id,
    pluggyAccountId: entity.pluggyAccountId,
    institution: entity.institution,
    kind: entity.kind,
    name: entity.name,
  });
}

export function toAccountOrmEntity(account: Account): AccountOrmEntity {
  const entity = new AccountOrmEntity();
  entity.id = account.id;
  entity.pluggyAccountId = account.pluggyAccountId;
  entity.institution = account.institution;
  entity.kind = account.kind;
  entity.name = account.name;
  return entity;
}
