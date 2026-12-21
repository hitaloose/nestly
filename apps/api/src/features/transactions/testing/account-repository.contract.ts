import { Account } from '../domain/account';
import { AccountReader } from '../application/ports/account.reader';
import { AccountWriter } from '../application/ports/account.writer';

export type AccountRepository = AccountReader & AccountWriter;

export const NUBANK_CARD_ID = '3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f601';
export const MERCADO_PAGO_CHECKING_ID = '4a2d3c5b-6e7f-4081-9ba2-c3d4e5f60712';

export function buildNubankCard(): Account {
  return Account.create({
    id: NUBANK_CARD_ID,
    pluggyAccountId: 'pluggy-nubank-card',
    institution: 'Nubank',
    kind: 'credit_card',
    name: 'Nubank Ultravioleta',
  });
}

export function buildMercadoPagoChecking(): Account {
  return Account.create({
    id: MERCADO_PAGO_CHECKING_ID,
    pluggyAccountId: 'pluggy-mercado-pago-checking',
    institution: 'Mercado Pago',
    kind: 'checking',
    name: 'Conta Mercado Pago',
  });
}

export function describeAccountRepositoryContract(
  createRepository: () => Promise<AccountRepository>,
): void {
  let repository: AccountRepository;

  beforeEach(async () => {
    repository = await createRepository();
  });

  it('finds saved accounts by id with their whole state', async () => {
    await repository.saveMany([buildNubankCard(), buildMercadoPagoChecking()]);

    const [found] = await repository.findByIds([NUBANK_CARD_ID]);

    expect(found?.pluggyAccountId).toBe('pluggy-nubank-card');
    expect(found?.institution).toBe('Nubank');
    expect(found?.kind).toBe('credit_card');
    expect(found?.name).toBe('Nubank Ultravioleta');
  });

  it('finds saved accounts by Pluggy id', async () => {
    await repository.saveMany([buildNubankCard(), buildMercadoPagoChecking()]);

    const found = await repository.findByPluggyIds(['pluggy-mercado-pago-checking']);

    expect(found.map((account) => account.id)).toEqual([MERCADO_PAGO_CHECKING_ID]);
  });

  it('finds saved accounts by kind', async () => {
    await repository.saveMany([buildNubankCard(), buildMercadoPagoChecking()]);

    const cards = await repository.findByKind('credit_card');

    expect(cards.map((account) => account.id)).toEqual([NUBANK_CARD_ID]);
  });

  it('answers an empty list for unknown or no ids', async () => {
    expect(await repository.findByIds([NUBANK_CARD_ID])).toEqual([]);
    expect(await repository.findByPluggyIds([])).toEqual([]);
  });

  it('updates an account saved again', async () => {
    const account = buildNubankCard();
    await repository.saveMany([account]);

    account.updateDetails({ institution: 'Nu Pagamentos', name: 'Cartão' });
    await repository.saveMany([account]);

    const [found] = await repository.findByIds([NUBANK_CARD_ID]);
    expect(found?.institution).toBe('Nu Pagamentos');
    expect(found?.name).toBe('Cartão');
  });
}
