import { YearMonth } from '@nestly/shared';
import { FakeClock } from '../../../shared/testing/fake-clock';
import { AccountUpserter } from '../../transactions/application/account-upserter';
import { IgnoreBillPaymentsUseCase } from '../../transactions/application/ignore-bill-payments.use-case';
import { ImportTransactionsUseCase } from '../../transactions/application/import-transactions.use-case';
import { CardBillsTestWorld } from '../../card-bills/testing/card-bills-test-world';
import { InMemoryTransactionRepository } from '../../transactions/testing/in-memory-transaction.repository';
import { SyncAlreadyRunningError } from '../domain/sync-errors';
import { mercadoPagoItem, nubankItem } from '../testing/bank-fixtures';
import { FakeBankDataSource } from '../testing/fake-bank-data-source';
import { InMemoryConnectionRepository } from '../testing/in-memory-connection.repository';
import { InMemorySyncRunRepository } from '../testing/in-memory-sync-run.repository';
import { RecordingCardChargeLinker } from '../testing/recording-card-charge-linker';
import { RecordingSyncCompletedListener } from '../testing/recording-sync-completed-listener';
import { AllItemsSynchronizer } from './all-items-synchronizer';
import { BankDataImporter } from './bank-data-importer';
import { ConnectionRecorder } from './connection-recorder';
import { ItemSynchronizer } from './item-synchronizer';
import { RecordedSyncRunner } from './recorded-sync-runner';
import { SyncConnectionsUseCase } from './sync-connections.use-case';

const NOW = new Date('2026-12-18T10:00:00.000Z');

describe('SyncConnectionsUseCase', () => {
  let bank: FakeBankDataSource;
  let transactions: InMemoryTransactionRepository;
  let connections: InMemoryConnectionRepository;
  let clock: FakeClock;
  let listener: RecordingSyncCompletedListener;
  let chargeLinker: RecordingCardChargeLinker;
  let syncRuns: InMemorySyncRunRepository;
  let syncConnections: SyncConnectionsUseCase;
  let cardBills: CardBillsTestWorld;
  let importTransactions: ImportTransactionsUseCase;

  beforeEach(() => {
    bank = new FakeBankDataSource();
    bank.addItem(nubankItem());
    bank.addItem(mercadoPagoItem());
    cardBills = new CardBillsTestWorld();
    const { accounts } = cardBills;
    transactions = cardBills.transactions;
    connections = new InMemoryConnectionRepository();
    clock = new FakeClock(NOW);
    importTransactions = new ImportTransactionsUseCase(
      new AccountUpserter(accounts, accounts),
      transactions,
      transactions,
    );
    chargeLinker = new RecordingCardChargeLinker();
    listener = new RecordingSyncCompletedListener();
    syncRuns = new InMemorySyncRunRepository();
    syncConnections = buildSyncConnections();
  });

  function buildSyncConnections(): SyncConnectionsUseCase {
    return new SyncConnectionsUseCase(
      new RecordedSyncRunner(
        new AllItemsSynchronizer(
          {
            items: [
              { itemId: 'item-nubank', institution: null },
              { itemId: 'item-mercado-pago', institution: 'Mercado Pago (configurado)' },
            ],
          },
          new ItemSynchronizer(
            bank,
            new BankDataImporter(
              importTransactions,
              cardBills.recordCardBillingUseCase(),
              new IgnoreBillPaymentsUseCase(transactions, transactions),
            ),
            clock,
          ),
          new ConnectionRecorder(connections, connections),
        ),
        syncRuns,
        clock,
      ),
      chargeLinker,
      listener,
    );
  }

  async function importedIds(): Promise<string[]> {
    const december = await transactions.findByMonth(YearMonth.parse('2026-12'));
    return december.map((transaction) => transaction.pluggyTransactionId).sort();
  }

  it('imports only the purchases of every configured item', async () => {
    const result = await syncConnections.execute();

    expect(result).toEqual({ createdIds: expect.any(Array), updated: 0, syncedAt: NOW });
    expect(result.createdIds).toHaveLength(2);
    expect(await importedIds()).toEqual(['mp-shell', 'nubank-ifood']);
  });

  it('records the sync with the purchases it created', async () => {
    const result = await syncConnections.execute();

    expect(await syncRuns.findLatest()).toEqual({
      startedAt: NOW,
      finishedAt: NOW,
      createdTransactionIds: result.createdIds,
      updated: 0,
    });
  });

  it('records nothing when the sync fails', async () => {
    bank.failNextFetch(new Error('Pluggy is down'));

    await expect(syncConnections.execute()).rejects.toThrow('Pluggy is down');

    expect(await syncRuns.findLatest()).toBeNull();
  });

  it('stores checking debits as positive amounts', async () => {
    await syncConnections.execute();

    const [shell] = await transactions.findByPluggyIds(['mp-shell']);
    expect(shell?.facts.amount.cents).toBe(10000);
  });

  it('reads the last 90 days of every account', async () => {
    await syncConnections.execute();

    expect(bank.transactionRequests).toEqual([
      { pluggyAccountId: 'nubank-card', from: '2026-09-19' },
      { pluggyAccountId: 'mp-checking', from: '2026-09-19' },
    ]);
  });

  it('places each card purchase in its bill and reads bills of card accounts only', async () => {
    await syncConnections.execute();

    const [card] = await cardBills.accounts.findByPluggyIds(['nubank-card']);
    const [january] = await cardBills.bills.findByAccountId(card!.id);
    expect(january?.month.toString()).toBe('2027-01');
    const [ifood] = await transactions.findByPluggyIds(['nubank-ifood']);
    expect(await cardBills.assignments.findByBillIds([january!.id])).toEqual([
      { transactionId: ifood!.id, cardBillId: january!.id },
    ]);
    expect(bank.billRequests).toEqual(['nubank-card']);
  });

  it('records each connection with its institution and status', async () => {
    await syncConnections.execute();

    const nubank = await connections.findByItemId('item-nubank');
    const mercadoPago = await connections.findByItemId('item-mercado-pago');
    expect(nubank?.institution).toBe('Nubank');
    expect(nubank?.lastSyncedAt).toEqual(NOW);
    expect(mercadoPago?.status).toBe('needs_action');
  });

  it('names the bank as configured instead of by the Pluggy connector', async () => {
    await syncConnections.execute();

    const mercadoPago = await connections.findByItemId('item-mercado-pago');
    const [shell] = await transactions.findByPluggyIds(['mp-shell']);
    const [account] = await cardBills.accounts.findByIds([shell?.facts.accountId ?? '']);
    expect(mercadoPago?.institution).toBe('Mercado Pago (configurado)');
    expect(account?.institution).toBe('Mercado Pago (configurado)');
  });

  it('leaves out the debit that paid a card bill of another bank', async () => {
    const nubank = nubankItem();
    nubank.bills = [
      {
        pluggyBillId: 'pluggy-bill-dec',
        pluggyAccountId: 'nubank-card',
        dueDate: '2026-12-04',
        closingDate: '2026-11-27',
        totalCents: 150000,
        paidCents: 150000,
        payments: [{ amountCents: 150000, paidOn: '2026-12-02' }],
      },
    ];
    const mercadoPago = mercadoPagoItem();
    mercadoPago.transactions.push({
      ...mercadoPago.transactions[0]!,
      pluggyTransactionId: 'mp-pays-nubank-bill',
      description: 'Pix enviado Nu Pagamentos',
      merchantName: null,
      amountCents: -150000,
      occurredOn: '2026-12-02',
      receiverDocument: '18.236.120/0001-58',
    });
    bank = new FakeBankDataSource();
    bank.addItem(nubank);
    bank.addItem(mercadoPago);
    syncConnections = buildSyncConnections();

    await syncConnections.execute();

    expect(await importedIds()).toEqual(['mp-shell', 'nubank-ifood']);
  });

  it('ignores a stored debit once a later sync shows it paid a card bill', async () => {
    const nubank = nubankItem();
    const mercadoPago = mercadoPagoItem();
    mercadoPago.transactions.push({
      ...mercadoPago.transactions[0]!,
      pluggyTransactionId: 'mp-pays-nubank-bill',
      merchantName: null,
      amountCents: -150000,
      occurredOn: '2026-12-02',
    });
    bank = new FakeBankDataSource();
    bank.addItem(nubank);
    bank.addItem(mercadoPago);
    syncConnections = buildSyncConnections();
    await syncConnections.execute();
    nubank.bills = [
      {
        pluggyBillId: 'pluggy-bill-dec',
        pluggyAccountId: 'nubank-card',
        dueDate: '2026-12-04',
        closingDate: '2026-11-27',
        totalCents: 150000,
        paidCents: 150000,
        payments: [{ amountCents: 150000, paidOn: '2026-12-02' }],
      },
    ];

    await syncConnections.execute();

    const [payment] = await transactions.findByPluggyIds(['mp-pays-nubank-bill']);
    expect(payment?.ignored).toBe(true);
  });

  it('never duplicates when synced twice', async () => {
    await syncConnections.execute();
    clock.setNow(new Date('2026-12-19T10:00:00.000Z'));

    const result = await syncConnections.execute();

    expect(result.createdIds).toEqual([]);
    expect(await importedIds()).toEqual(['mp-shell', 'nubank-ifood']);
    expect((await connections.findByItemId('item-nubank'))?.lastSyncedAt).toEqual(
      new Date('2026-12-19T10:00:00.000Z'),
    );
  });

  it('refuses to start while another sync is running', async () => {
    let release: () => void = () => undefined;
    bank.holdFetchesUntil(new Promise((resolve) => (release = resolve)));

    const first = syncConnections.execute();
    await expect(syncConnections.execute()).rejects.toThrow(SyncAlreadyRunningError);

    release();
    await first;
  });

  it('allows a new sync after a failed one', async () => {
    bank.failNextFetch(new Error('Pluggy is down'));
    await expect(syncConnections.execute()).rejects.toThrow('Pluggy is down');

    await expect(syncConnections.execute()).resolves.toMatchObject({
      createdIds: [expect.any(String), expect.any(String)],
    });
  });

  it('links the card charges once the purchases are imported', async () => {
    await syncConnections.execute();

    expect(chargeLinker.runs).toBe(1);
  });

  it('tells the listener when a sync completes', async () => {
    await syncConnections.execute();

    expect(listener.completions).toBe(1);
  });

  it('does not tell the listener when the sync fails', async () => {
    bank.failNextFetch(new Error('Pluggy is down'));

    await expect(syncConnections.execute()).rejects.toThrow('Pluggy is down');
    expect(listener.completions).toBe(0);
  });
});
