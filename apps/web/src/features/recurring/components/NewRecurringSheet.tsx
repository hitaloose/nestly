import { RECURRING_NAME_MAX_LENGTH, YearMonth } from '@nestly/shared';
import type { FormEvent } from 'react';
import { currentMonthOf } from '../../../shared/lib/dates';
import { BottomSheet } from '../../../shared/ui/BottomSheet';
import { FormError } from '../../categories/components/FormError';
import { useCreateRecurringExpense } from '../hooks/useCreateRecurringExpense';
import { useNewRecurringForm } from '../hooks/useNewRecurringForm';
import { endMonthOptions, startMonthOptions } from '../lib/month-options';
import { recurringErrorMessage } from '../lib/recurring-error-message';
import { dueDayFieldLabel } from '../lib/card-labels';
import { CardChoice } from './CardChoice';
import { CategoryChoice } from './CategoryChoice';
import { ChargePurchaseSelect } from './ChargePurchaseSelect';
import { PRIMARY_BUTTON_CLASS } from './fields';
import { KindSelector } from './KindSelector';
import { MonthSelect } from './MonthSelect';
import { TextField } from './TextField';

interface NewRecurringSheetProps {
  onClose: () => void;
}

export function NewRecurringSheet({ onClose }: NewRecurringSheetProps) {
  const { fields, change, chooseCard, chooseCharge, request } = useNewRecurringForm();
  const createRecurring = useCreateRecurringExpense();

  function save(event: FormEvent) {
    event.preventDefault();
    if (request) {
      createRecurring.mutate(request, { onSuccess: onClose });
    }
  }

  return (
    <BottomSheet open title="Nova recorrente" onClose={onClose}>
      <form onSubmit={save} className="flex max-h-[75dvh] flex-col gap-4 overflow-y-auto">
        <TextField
          label="Nome"
          placeholder="Ex.: Condomínio"
          maxLength={RECURRING_NAME_MAX_LENGTH}
          value={fields.name}
          onChange={(name) => change('name', name)}
        />
        <KindSelector value={fields.kind} onChange={(kind) => change('kind', kind)} />
        <CardChoice value={fields.cardAccountId} onChange={chooseCard} />
        {fields.cardAccountId !== null && (
          <ChargePurchaseSelect
            cardAccountId={fields.cardAccountId}
            value={fields.charge}
            onChange={chooseCharge}
          />
        )}
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label={fields.kind === 'fixed' ? 'Valor mensal' : 'Valor médio inicial'}
            inputMode="decimal"
            placeholder="R$ 0,00"
            className="font-display tabular-nums"
            value={fields.amount}
            onChange={(amount) => change('amount', amount)}
          />
          <TextField
            label={dueDayFieldLabel(fields.cardAccountId !== null)}
            inputMode="numeric"
            placeholder="10"
            className="font-display tabular-nums"
            value={fields.dueDay}
            onChange={(dueDay) => change('dueDay', dueDay)}
          />
        </div>
        <CategoryChoice
          value={fields.categoryId}
          onChange={(categoryId) => change('categoryId', categoryId)}
        />
        <div className="grid grid-cols-2 gap-3">
          <MonthSelect
            label="Começa em"
            value={fields.startMonth}
            months={startMonthOptions(currentMonthOf(new Date()))}
            onChange={(month) => change('startMonth', month)}
          />
          <MonthSelect
            label="Termina em"
            value={fields.endMonth}
            months={endMonthOptions(YearMonth.parse(fields.startMonth))}
            emptyLabel="Sem data"
            onChange={(month) => change('endMonth', month)}
          />
        </div>
        <FormError
          message={createRecurring.isError ? recurringErrorMessage(createRecurring.error) : null}
        />
        <button
          type="submit"
          disabled={request === null || createRecurring.isPending}
          className={PRIMARY_BUTTON_CLASS}
        >
          Salvar recorrente
        </button>
      </form>
    </BottomSheet>
  );
}
