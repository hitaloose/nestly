import {
  buildMercadoPagoChecking,
  buildNubankCard,
  MERCADO_PAGO_CHECKING_ID,
  NUBANK_CARD_ID,
} from '../testing/account-repository.contract';
import { InMemoryAccountRepository } from '../testing/in-memory-account.repository';
import { ListAccountsByIdsUseCase } from './list-accounts-by-ids.use-case';
import { ListAccountsByPluggyIdsUseCase } from './list-accounts-by-pluggy-ids.use-case';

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
});
