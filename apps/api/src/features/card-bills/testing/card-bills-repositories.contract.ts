import { YearMonth } from '@nestly/shared';
import { CalendarDate } from '../../../shared/domain/calendar-date';
import { Money } from '../../../shared/domain/money';
import { AccountWriter } from '../../transactions/application/ports/account.writer';
import { TransactionWriter } from '../../transactions/application/ports/transaction.writer';
import { Transaction } from '../../transactions/domain/transaction';
import {
  buildNubankCard,
  NUBANK_CARD_ID,
} from '../../transactions/testing/account-repository.contract';
import {
  BillAssignmentReader,
  BillAssignmentWriter,
} from '../application/ports/bill-assignment.repository';
import {
  BillingCycleReader,
  BillingCycleWriter,
} from '../application/ports/billing-cycle.repository';
import { CardBillReader, CardBillWriter } from '../application/ports/card-bill.repository';
import {
  InstallmentPlanReader,
  InstallmentPlanWriter,
} from '../application/ports/installment-plan.repository';
import { BillingCycle } from '../domain/billing-cycle';
import { CardBill } from '../domain/card-bill';
import { BilledInstallment, InstallmentPlan } from '../domain/installment-plan';

export interface CardBillsRepositoriesFixture {
  cycles: BillingCycleReader & BillingCycleWriter;
  bills: CardBillReader & CardBillWriter;
  assignments: BillAssignmentReader & BillAssignmentWriter;
  plans: InstallmentPlanReader & InstallmentPlanWriter;
  accounts: AccountWriter;
  transactions: TransactionWriter;
}

const DECEMBER_BILL_ID = '0d1e2f30-4152-4637-8899-aabbccddee01';
const JANUARY_BILL_ID = '1e2f3041-5263-4748-99aa-bbccddeeff02';
const MAGALU_3_ID = '2f304152-6374-4859-aabb-ccddeeff0003';
const MAGALU_4_ID = '30415263-7485-496a-bbcc-ddeeff001104';
const PLAN_ID = '41526374-8596-4a7b-ccdd-eeff00112205';
const OTHER_PLAN_ID = '52637485-96a7-4b8c-ddee-ff0011223306';

const date = (value: string) => CalendarDate.parse(value);
const month = (value: string) => YearMonth.parse(value);
const NUBANK_CYCLE = BillingCycle.fromDates(date('2026-12-27'), date('2027-01-03'));

function buildPurchase(id: string): Transaction {
  return Transaction.create({
    id,
    pluggyTransactionId: `pluggy-${id}`,
    facts: {
      accountId: NUBANK_CARD_ID,
      description: 'MAGAZINELUIZA',
      merchantName: 'Magazine Luiza',
      amount: Money.fromCents(3990),
      occurredOn: date('2026-12-16'),
      installment: null,
      pluggyStatus: 'posted',
      details: null,
    },
  });
}

function buildBill(id: string, billMonth: string): CardBill {
  return CardBill.open({
    id,
    accountId: NUBANK_CARD_ID,
    month: month(billMonth),
    cycle: NUBANK_CYCLE,
  });
}

function magaluInstallment(transactionId: string, number: number): BilledInstallment {
  return {
    transactionId,
    accountId: NUBANK_CARD_ID,
    merchantKey: 'magazine luiza',
    displayName: 'Magazine Luiza',
    number,
    total: 10,
    amount: Money.fromCents(3990),
    billMonth: month('2026-12').plusMonths(number - 3),
  };
}

export function describeCardBillsRepositoriesContract(
  createFixture: () => Promise<CardBillsRepositoriesFixture>,
): void {
  let fixture: CardBillsRepositoriesFixture;

  beforeEach(async () => {
    fixture = await createFixture();
    await fixture.accounts.saveMany([buildNubankCard()]);
    await fixture.transactions.saveMany([buildPurchase(MAGALU_3_ID), buildPurchase(MAGALU_4_ID)]);
  });

  describe('billing cycles', () => {
    it('keeps one cycle per account, replaced when saved again', async () => {
      await fixture.cycles.save(NUBANK_CARD_ID, NUBANK_CYCLE);
      const moved = BillingCycle.fromDates(date('2026-12-05'), date('2026-12-12'));

      await fixture.cycles.save(NUBANK_CARD_ID, moved);

      const found = await fixture.cycles.findAll();
      expect([...found.keys()]).toEqual([NUBANK_CARD_ID]);
      expect(found.get(NUBANK_CARD_ID)?.toProps()).toEqual(moved.toProps());
    });
  });

  describe('card bills', () => {
    it('finds a saved bill with its whole state', async () => {
      const bill = buildBill(DECEMBER_BILL_ID, '2026-12');
      bill.confirm({
        pluggyBillId: 'pluggy-bill-dec',
        dueDate: date('2026-12-03'),
        closingDate: date('2026-11-26'),
        total: Money.fromCents(128460),
        paid: Money.fromCents(100000),
      });
      await fixture.bills.saveMany([bill]);

      const [found] = await fixture.bills.findByAccountId(NUBANK_CARD_ID);

      expect(found?.toProps()).toEqual(bill.toProps());
    });

    it('finds an open bill without dates or totals', async () => {
      const bill = CardBill.open({
        id: JANUARY_BILL_ID,
        accountId: NUBANK_CARD_ID,
        month: month('2027-01'),
        cycle: null,
      });
      await fixture.bills.saveMany([bill]);

      const [found] = await fixture.bills.findByMonth(month('2027-01'));

      expect(found?.toProps()).toEqual(bill.toProps());
    });

    it('finds the bills of a month only', async () => {
      await fixture.bills.saveMany([
        buildBill(DECEMBER_BILL_ID, '2026-12'),
        buildBill(JANUARY_BILL_ID, '2027-01'),
      ]);

      const found = await fixture.bills.findByMonth(month('2027-01'));

      expect(found.map((bill) => bill.id)).toEqual([JANUARY_BILL_ID]);
    });
  });

  describe('bill assignments', () => {
    beforeEach(async () => {
      await fixture.bills.saveMany([
        buildBill(DECEMBER_BILL_ID, '2026-12'),
        buildBill(JANUARY_BILL_ID, '2027-01'),
      ]);
    });

    it('finds the purchases placed in the given bills', async () => {
      await fixture.assignments.assignMany([
        { transactionId: MAGALU_3_ID, cardBillId: DECEMBER_BILL_ID },
        { transactionId: MAGALU_4_ID, cardBillId: JANUARY_BILL_ID },
      ]);

      expect(await fixture.assignments.findByBillIds([DECEMBER_BILL_ID])).toEqual([
        { transactionId: MAGALU_3_ID, cardBillId: DECEMBER_BILL_ID },
      ]);
      expect(await fixture.assignments.findByBillIds([])).toEqual([]);
    });

    it('moves a purchase to its new bill', async () => {
      await fixture.assignments.assignMany([
        { transactionId: MAGALU_3_ID, cardBillId: JANUARY_BILL_ID },
      ]);

      await fixture.assignments.assignMany([
        { transactionId: MAGALU_3_ID, cardBillId: DECEMBER_BILL_ID },
      ]);

      expect(await fixture.assignments.findByBillIds([DECEMBER_BILL_ID, JANUARY_BILL_ID])).toEqual([
        { transactionId: MAGALU_3_ID, cardBillId: DECEMBER_BILL_ID },
      ]);
    });
  });

  describe('installment plans', () => {
    it('finds a saved plan with its installments', async () => {
      const plan = InstallmentPlan.start(PLAN_ID, magaluInstallment(MAGALU_3_ID, 3));
      plan.record(magaluInstallment(MAGALU_4_ID, 4));
      await fixture.plans.saveMany([plan]);

      const [found] = await fixture.plans.findByAccountId(NUBANK_CARD_ID);

      expect(found?.toProps()).toEqual(plan.toProps());
      expect(await fixture.plans.findAll()).toHaveLength(1);
    });

    it('keeps two purchases made at the same merchant on the same day', async () => {
      const purchasedOn = date('2026-10-20');
      const cheaper = InstallmentPlan.start(PLAN_ID, {
        ...magaluInstallment(MAGALU_3_ID, 3),
        purchasedOn,
      });
      const pricier = InstallmentPlan.start(OTHER_PLAN_ID, {
        ...magaluInstallment(MAGALU_4_ID, 3),
        amount: Money.fromCents(8990),
        purchasedOn,
      });

      await fixture.plans.saveMany([cheaper, pricier]);

      expect(await fixture.plans.findByAccountId(NUBANK_CARD_ID)).toHaveLength(2);
    });

    it('moves an installment from one plan to another saved together', async () => {
      const oldPlan = InstallmentPlan.start(PLAN_ID, magaluInstallment(MAGALU_3_ID, 3));
      await fixture.plans.saveMany([oldPlan]);
      const newPlan = InstallmentPlan.start(OTHER_PLAN_ID, {
        ...magaluInstallment(MAGALU_3_ID, 3),
        billMonth: month('2027-01'),
      });
      oldPlan.release(MAGALU_3_ID);

      await fixture.plans.saveMany([newPlan, oldPlan]);

      const found = await fixture.plans.findAll();
      const byId = new Map(found.map((plan) => [plan.id, plan]));
      expect(byId.get(PLAN_ID)?.transactionIds).toEqual([]);
      expect(byId.get(OTHER_PLAN_ID)?.transactionIds).toEqual([MAGALU_3_ID]);
    });
  });
}
