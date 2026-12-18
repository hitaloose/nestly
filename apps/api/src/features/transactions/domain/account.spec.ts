import { Account } from './account';

function createNubankCard(): Account {
  return Account.create({
    id: 'account-1',
    pluggyAccountId: 'pluggy-account-1',
    institution: 'Nubank',
    kind: 'credit_card',
    name: 'Nubank Ultravioleta',
  });
}

describe('Account', () => {
  it('keeps the Pluggy account data', () => {
    const account = createNubankCard();

    expect(account.pluggyAccountId).toBe('pluggy-account-1');
    expect(account.institution).toBe('Nubank');
    expect(account.kind).toBe('credit_card');
    expect(account.name).toBe('Nubank Ultravioleta');
  });

  it('updates the institution and the name reported by Pluggy', () => {
    const account = createNubankCard();

    account.updateDetails({ institution: 'Nu Pagamentos', name: 'Cartão Nubank' });

    expect(account.institution).toBe('Nu Pagamentos');
    expect(account.name).toBe('Cartão Nubank');
  });
});
