import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import {
  CategoryResponse,
  MonthlyEntryListResponse,
  RecurringExpenseResponse,
} from '@nestly/shared';
import { CLOCK } from '../src/shared/domain/clock';
import { FakeClock } from '../src/shared/testing/fake-clock';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp } from './create-test-app';

/** 2026-12-19 in São Paulo: the current month is December 2026. */
const NOW = new Date('2026-12-19T12:00:00.000Z');
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe('recurring expenses (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;
  let homeId: string;
  let rentId: string;
  let energyId: string;

  beforeAll(async () => {
    container = await startPostgresContainer();
    app = await createTestApp(container.getConnectionUri(), (builder) =>
      builder.overrideProvider(CLOCK).useValue(new FakeClock(NOW)),
    );
    const categories: CategoryResponse[] = (await api().get('/api/categories')).body;
    homeId = categories.find((category) => category.name === 'Moradia')?.id ?? '';
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());
  const listExpenses = async (): Promise<RecurringExpenseResponse[]> =>
    (await api().get('/api/recurring')).body;
  const listMonth = async (month: string): Promise<MonthlyEntryListResponse> =>
    (await api().get(`/api/monthly-entries?month=${month}`)).body;

  it('creates a fixed and an estimated recurring expense', async () => {
    const rent = await api().post('/api/recurring').send({
      name: 'Aluguel',
      kind: 'fixed',
      categoryId: homeId,
      dueDay: 5,
      startMonth: '2026-03',
      amountCents: 180000,
    });
    const energy = await api().post('/api/recurring').send({
      name: 'Energia',
      kind: 'estimated',
      categoryId: homeId,
      dueDay: 20,
      startMonth: '2026-01',
      endMonth: null,
      amountCents: 23000,
    });

    expect(rent.status).toBe(201);
    expect(energy.status).toBe(201);
    rentId = rent.body.id;
    energyId = energy.body.id;
  });

  it('lists the recurring expenses with their category and current amount', async () => {
    const expenses = await listExpenses();

    expect(expenses).toEqual([
      {
        id: rentId,
        name: 'Aluguel',
        kind: 'fixed',
        category: { id: homeId, name: 'Moradia', color: '#0F5E54' },
        dueDay: 5,
        startMonth: '2026-03',
        endMonth: null,
        currentAmountCents: 180000,
        card: null,
        valueVersions: [{ effectiveFrom: '2026-03', effectiveUntil: null, amountCents: 180000 }],
        recentSettlements: [],
      },
      expect.objectContaining({ id: energyId, kind: 'estimated', currentAmountCents: 23000 }),
    ]);
  });

  it('answers 422 for an invalid due day and 400 for a malformed month', async () => {
    const base = {
      name: 'X',
      kind: 'fixed',
      categoryId: homeId,
      startMonth: '2026-12',
      amountCents: 100,
    };

    const invalidDay = await api()
      .post('/api/recurring')
      .send({ ...base, dueDay: 32 });
    const malformedMonth = await api()
      .post('/api/recurring')
      .send({ ...base, dueDay: 5, startMonth: '2026-13' });

    expect(invalidDay.status).toBe(422);
    expect(invalidDay.body.error).toBe('InvalidDueDayError');
    expect(malformedMonth.status).toBe(400);
  });

  it('generates the entries of the current month as open', async () => {
    const december = await listMonth('2026-12');

    expect(december.month).toBe('2026-12');
    expect(december.totalCents).toBe(203000);
    expect(december.openCount).toBe(2);
    expect(december.entries[0]).toEqual({
      id: expect.any(String),
      recurringExpenseId: rentId,
      name: 'Aluguel',
      kind: 'fixed',
      category: { id: homeId, name: 'Moradia', color: '#0F5E54' },
      dueDate: '2026-12-05',
      expectedCents: 180000,
      actualCents: null,
      status: 'open',
      projected: false,
      card: null,
      awaitingCharge: false,
      payment: null,
    });
  });

  it('pays a fixed entry and settles an estimated one with the bill amount', async () => {
    const december = await listMonth('2026-12');
    const [rentEntry, energyEntry] = december.entries;

    const paid = await api().post(`/api/monthly-entries/${rentEntry?.id}/settle`).send({});
    const settled = await api()
      .post(`/api/monthly-entries/${energyEntry?.id}/settle`)
      .send({ actualCents: 25130 });

    expect(paid.status).toBe(204);
    expect(settled.status).toBe(204);
    const after = await listMonth('2026-12');
    expect(after.totalCents).toBe(180000 + 25130);
    expect(after.openCount).toBe(0);
  });

  it('answers 422 when a fixed entry gets an amount', async () => {
    const [rentEntry] = (await listMonth('2026-12')).entries;

    const response = await api()
      .post(`/api/monthly-entries/${rentEntry?.id}/settle`)
      .send({ actualCents: 1 });

    expect(response.status).toBe(422);
    expect(response.body.error).toBe('FixedEntryAmountNotAllowedError');
  });

  it('reopens an entry', async () => {
    const [rentEntry] = (await listMonth('2026-12')).entries;

    const response = await api().post(`/api/monthly-entries/${rentEntry?.id}/reopen`);

    expect(response.status).toBe(204);
    expect((await listMonth('2026-12')).entries[0]?.status).toBe('open');
  });

  it('adjusts the rent from a future month without changing December', async () => {
    const response = await api()
      .post(`/api/recurring/${rentId}/value-versions`)
      .send({ amountCents: 195000, effectiveFrom: '2027-03' });

    expect(response.status).toBe(204);
    const rent = (await listExpenses()).find((expense) => expense.id === rentId);
    expect(rent?.valueVersions).toEqual([
      { effectiveFrom: '2026-03', effectiveUntil: '2027-02', amountCents: 180000 },
      { effectiveFrom: '2027-03', effectiveUntil: null, amountCents: 195000 },
    ]);
    expect((await listMonth('2026-12')).entries[0]?.expectedCents).toBe(180000);
  });

  it('projects future months with the new value and the estimated average', async () => {
    const march = await listMonth('2027-03');

    expect(march.entries.map((entry) => [entry.projected, entry.id, entry.expectedCents])).toEqual([
      [true, null, 195000],
      [true, null, 25130],
    ]);
    expect(march.openCount).toBe(0);
  });

  it('answers 422 for an adjustment in the current month', async () => {
    const response = await api()
      .post(`/api/recurring/${rentId}/value-versions`)
      .send({ amountCents: 195000, effectiveFrom: '2026-12' });

    expect(response.status).toBe(422);
    expect(response.body.error).toBe('InvalidAdjustmentMonthError');
  });

  it('updates the registration and ends an expense', async () => {
    const updated = await api()
      .patch(`/api/recurring/${energyId}`)
      .send({ name: 'Luz', dueDay: 22 });
    const ended = await api().post(`/api/recurring/${energyId}/end`);

    expect(updated.status).toBe(204);
    expect(ended.status).toBe(204);
    const energy = (await listExpenses()).find((expense) => expense.id === energyId);
    expect(energy).toEqual(
      expect.objectContaining({ name: 'Luz', dueDay: 22, endMonth: '2026-12' }),
    );
    expect((await listMonth('2027-01')).entries.map((entry) => entry.name)).toEqual(['Aluguel']);
  });

  it('deletes an expense registered by mistake together with its open bill', async () => {
    const created = await api().post('/api/recurring').send({
      name: 'Academia',
      kind: 'fixed',
      categoryId: homeId,
      dueDay: 10,
      startMonth: '2026-12',
      amountCents: 11990,
    });
    expect((await listMonth('2026-12')).entries.map(({ name }) => name)).toContain('Academia');

    const deleted = await api().delete(`/api/recurring/${created.body.id}`);

    expect(deleted.status).toBe(204);
    expect((await listExpenses()).map(({ name }) => name)).not.toContain('Academia');
    expect((await listMonth('2026-12')).entries.map(({ name }) => name)).not.toContain('Academia');
  });

  it('answers 409 when deleting an expense that already had a bill paid', async () => {
    const response = await api().delete(`/api/recurring/${energyId}`);

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('RecurringExpenseHasSettledEntriesError');
    expect((await listExpenses()).map(({ id }) => id)).toContain(energyId);
  });

  it('answers 404 for unknown ids and 400 for a missing month', async () => {
    expect((await api().post(`/api/recurring/${UNKNOWN_ID}/end`)).status).toBe(404);
    expect((await api().delete(`/api/recurring/${UNKNOWN_ID}`)).status).toBe(404);
    expect((await api().post(`/api/monthly-entries/${UNKNOWN_ID}/reopen`)).status).toBe(404);
    expect((await api().get('/api/monthly-entries')).status).toBe(400);
  });
});
