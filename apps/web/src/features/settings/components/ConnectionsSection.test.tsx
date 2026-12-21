import type { ConnectionResponse } from '@nestly/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createTestQueryClient } from '../../../test/render-with-providers';
import { stubFetch } from '../../../test/stub-fetch';
import { FakeClassificationApi } from '../testing/fake-classification-api';
import { FakeSyncApi } from '../testing/fake-sync-api';
import { ConnectionsSection } from './ConnectionsSection';

// 17 dez 2026, 10:00 in São Paulo.
const NOW = new Date('2026-12-17T13:00:00.000Z');

const NUBANK: ConnectionResponse = {
  itemId: 'item-nubank',
  institution: 'Nubank',
  status: 'active',
  lastSyncedAt: '2026-12-17T10:02:00.000Z',
  consentExpiresAt: '2027-03-12T12:00:00.000Z',
};
const MERCADO_PAGO: ConnectionResponse = {
  itemId: 'item-mercado-pago',
  institution: 'Mercado Pago',
  status: 'needs_action',
  lastSyncedAt: '2026-12-16T10:01:00.000Z',
  consentExpiresAt: null,
};

const NOTHING_CLASSIFIED = { classified: 0, needsReview: 0, failed: 0 };

function createApi(connections: ConnectionResponse[] = [MERCADO_PAGO, NUBANK]) {
  return new FakeSyncApi({
    connections,
    schedule: { time: '07:00', nextRunAt: '2026-12-18T10:00:00.000Z' },
    syncResult: { created: 3, updated: 1, syncedAt: '2026-12-17T13:00:00.000Z' },
    connectionsAfterSync: [
      { ...MERCADO_PAGO, lastSyncedAt: '2026-12-17T13:00:00.000Z' },
      { ...NUBANK, lastSyncedAt: '2026-12-17T13:00:00.000Z' },
    ],
  });
}

function renderSection(
  api = createApi(),
  classification = new FakeClassificationApi({ classified: 12, needsReview: 2, failed: 0 }),
) {
  stubFetch((request) =>
    classification.handles(request.path) ? classification.handle(request) : api.handle(request),
  );
  const queryClient = createTestQueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <ConnectionsSection />
    </QueryClientProvider>,
  );
  return { api, classification, queryClient };
}

function connectionRow(institution: string) {
  return screen.getByText(institution).closest('li')!;
}

describe('ConnectionsSection', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows each connection with its status and last sync', async () => {
    renderSection();

    await screen.findByText('Nubank');
    const nubank = connectionRow('Nubank');
    expect(within(nubank).getByText('Atualizado hoje às 07:02')).toBeInTheDocument();
    expect(within(nubank).getByText('Ativa')).toBeInTheDocument();
    const mercadoPago = connectionRow('Mercado Pago');
    expect(within(mercadoPago).getByText('Atualizado ontem às 07:01')).toBeInTheDocument();
    expect(within(mercadoPago).getByText('Rever')).toBeInTheDocument();
  });

  it('tells when nothing was synced yet', async () => {
    renderSection(createApi([]));

    expect(await screen.findByText('Nenhuma busca feita ainda.')).toBeInTheDocument();
  });

  it('shows the consent expiry', async () => {
    renderSection();

    expect(
      await screen.findByText('A Pluggy atualiza 1x por dia · consentimento vence em 12/03/2027'),
    ).toBeInTheDocument();
  });

  it('syncs on demand, tells what changed and refreshes the connections', async () => {
    const { api, queryClient } = renderSection();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    await screen.findByText('Atualizado ontem às 07:01');

    await userEvent.click(screen.getByRole('button', { name: 'Buscar agora' }));

    expect(await screen.findByRole('status')).toHaveTextContent('3 novas · 1 atualizada');
    expect(api.syncRequests).toBe(1);
    expect(await screen.findAllByText('Atualizado hoje às 10:00')).toHaveLength(2);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['transactions'] });
    // The sync links the card charges to the month's bills.
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['monthly-entries'] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['recurring'] });
  });

  it('explains when a sync is already running', async () => {
    const api = createApi();
    api.failSyncWith = {
      status: 409,
      body: { error: 'SyncAlreadyRunningError', message: 'running' },
    };
    renderSection(api);

    await userEvent.click(screen.getByRole('button', { name: 'Buscar agora' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Já existe uma busca em andamento.');
  });

  it('explains when the sync fails', async () => {
    const api = createApi();
    api.failSyncWith = { status: 500, body: { error: 'Error', message: 'boom' } };
    renderSection(api);

    await userEvent.click(screen.getByRole('button', { name: 'Buscar agora' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível buscar agora. Tente de novo.',
    );
  });

  it('classifies on demand and refreshes the purchases', async () => {
    const { classification, queryClient } = renderSection();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    await userEvent.click(screen.getByRole('button', { name: 'Classificar agora' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '12 classificadas · 2 para revisar',
    );
    expect(classification.runRequests).toBe(1);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['transactions'] });
  });

  it('explains when a classification is already running', async () => {
    const classification = new FakeClassificationApi(NOTHING_CLASSIFIED);
    classification.failRunWith = {
      status: 409,
      body: { error: 'ClassificationAlreadyRunningError', message: 'running' },
    };
    renderSection(createApi(), classification);

    await userEvent.click(screen.getByRole('button', { name: 'Classificar agora' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'A classificação já está em andamento.',
    );
  });

  it('shows the daily time and the next run', async () => {
    renderSection();

    await waitFor(() =>
      expect(screen.getByLabelText('Buscar dados todo dia às')).toHaveValue('07:00'),
    );
    expect(screen.getByText('Próxima: amanhã às 07:00')).toBeInTheDocument();
  });

  it('saves a new daily time', async () => {
    const { api } = renderSection();
    await waitFor(() =>
      expect(screen.getByLabelText('Buscar dados todo dia às')).toHaveValue('07:00'),
    );

    fireEvent.change(screen.getByLabelText('Buscar dados todo dia às'), {
      target: { value: '21:30' },
    });

    await waitFor(() => expect(api.schedule.time).toBe('21:30'));
    await waitFor(() =>
      expect(screen.getByLabelText('Buscar dados todo dia às')).toHaveValue('21:30'),
    );
  });
});
