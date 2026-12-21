import { Account } from '../domain/account';
import {
  buildMercadoPagoChecking,
  buildNubankCard,
  MERCADO_PAGO_CHECKING_ID,
  NUBANK_CARD_ID,
} from '../testing/account-repository.contract';
import { InMemoryAccountRepository } from '../testing/in-memory-account.repository';
import { ListAccountsByIdsUseCase } from './list-accounts-by-ids.use-case';
import { ListAccountsByPluggyIdsUseCase } from './list-accounts-by-pluggy-ids.use-case';
import { ListCardAccountsUseCase } from './list-card-accounts.use-case';

describe('account listing use cases', () => {
  let accounts: InMemoryAccountRepository;

  beforeEach(async () => {
    accounts = new InMemoryAccountRepository();
    await accounts.saveMany([buildNubankCard(), buildMercadoPagoChecking()]);
  });

  it('lists the accounts of the given ids', async () => {
    const found = await new ListAccountsByIdsUseCase(accounts).execute([NUBANK_CARD_ID]);

    expect(found.map((account) => account.id)).toEqual([NUBANK_CARD_ID]);
  });

  it('lists the accounts of the given Pluggy ids', async () => {
    const found = await new ListAccountsByPluggyIdsUseCase(accounts).execute([
      'pluggy-mercado-pago-checking',
    ]);

    expect(found.map((account) => account.id)).toEqual([MERCADO_PAGO_CHECKING_ID]);
  });

  it('lists only the credit cards, by bank and then by name', async () => {
    const card = (id: string, institution: string, name: string) =>
      Account.create({ id, pluggyAccountId: id, institution, kind: 'credit_card', name });
    await accounts.saveMany([card('b', 'Nubank', 'Black'), card('a', 'Mercado Pago', 'Visa')]);

    const cards = await new ListCardAccountsUseCase(accounts).execute();

    expect(cards.map((account) => account.name)).toEqual(['Visa', 'Black', 'Nubank Ultravioleta']);
  });
});
