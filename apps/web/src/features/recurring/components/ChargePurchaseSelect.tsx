import { formatMoney, type PaymentCandidateResponse } from '@nestly/shared';
import { useId } from 'react';
import { formatDayAndMonth } from '../../../shared/lib/dates';
import { useCardCharges } from '../hooks/useCardCharges';
import { FIELD_CLASS, LABEL_CLASS } from './fields';

const SEPARATOR = ' · ';

interface ChargePurchaseSelectProps {
  cardAccountId: string;
  value: PaymentCandidateResponse | null;
  onChange: (charge: PaymentCandidateResponse | null) => void;
  /** The merchant already known, kept unless another purchase is chosen. */
  merchantName?: string | null;
}

/** Pointing at an earlier charge teaches the app the merchant to look for in the next months. */
export function ChargePurchaseSelect({
  cardAccountId,
  value,
  onChange,
  merchantName = null,
}: ChargePurchaseSelectProps) {
  const id = useId();
  const { data: charges = [], isError } = useCardCharges(cardAccountId);
  const choose = (transactionId: string) =>
    onChange(charges.find((charge) => charge.transactionId === transactionId) ?? null);

  return (
    <div className={LABEL_CLASS}>
      <label htmlFor={id}>Qual compra é essa cobrança?</label>
      <select
        id={id}
        value={value?.transactionId ?? ''}
        onChange={(event) => choose(event.target.value)}
        className={FIELD_CLASS}
      >
        <option value="">
          {merchantName ? `Manter ${merchantName}` : 'Ainda não foi cobrada'}
        </option>
        {charges.map((charge) => (
          <option key={charge.transactionId} value={charge.transactionId}>
            {chargeLabel(charge)}
          </option>
        ))}
      </select>
      {isError && (
        <p className="text-xs font-normal text-danger">
          Não foi possível carregar as compras do cartão.
        </p>
      )}
      <p className="text-xs font-normal text-muted">{hintFor(value !== null || !!merchantName)}</p>
    </div>
  );
}

/** "NETFLIX.COM · 10/11 · R$ 44,90". */
function chargeLabel(charge: PaymentCandidateResponse): string {
  return [
    charge.displayName,
    formatDayAndMonth(charge.occurredOn),
    formatMoney(charge.amountCents),
  ].join(SEPARATOR);
}

function hintFor(isMerchantKnown: boolean): string {
  return isMerchantKnown
    ? 'As próximas cobranças dessa loja entram sozinhas.'
    : 'Vincule a 1ª cobrança em Contas do mês, e as próximas entram sozinhas.';
}
