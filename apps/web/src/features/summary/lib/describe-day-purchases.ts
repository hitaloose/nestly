import type { TransactionResponse } from '@nestly/shared';
import { institutionsOf } from '../../transactions/lib/institutions-of';

const BANK_LIST = new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' });

/** "3 compras · Mercado Pago e Nubank". */
export function describeDayPurchases(purchases: readonly TransactionResponse[]): string {
  if (purchases.length === 0) {
    return 'Nenhuma compra';
  }
  return `${countPurchases(purchases.length)} · ${BANK_LIST.format(institutionsOf(purchases))}`;
}

export function countPurchases(count: number): string {
  return count === 1 ? '1 compra' : `${count} compras`;
}
