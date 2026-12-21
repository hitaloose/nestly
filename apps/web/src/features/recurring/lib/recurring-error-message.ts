import { RECURRING_NAME_MAX_LENGTH } from '@nestly/shared';
import { ApiError } from '../../../shared/lib/http-client';

const GENERIC_MESSAGE = 'Não foi possível salvar. Tente de novo.';

const MESSAGES_BY_ERROR: Record<string, string> = {
  InvalidRecurringNameError: `O nome precisa ter de 1 a ${RECURRING_NAME_MAX_LENGTH} caracteres.`,
  InvalidDueDayError: 'O dia de vencimento precisa ser de 1 a 31.',
  InvalidRecurringAmountError: 'Informe um valor maior que zero.',
  InvalidRecurringPeriodError: 'O mês de fim não pode ser antes do mês de início.',
  InvalidAdjustmentMonthError: 'O reajuste precisa valer a partir de um mês futuro.',
  RecurringExpenseNotStartedError: 'Essa recorrente ainda não começou.',
  InactiveCategoryError: 'Escolha uma categoria ativa.',
  MissingActualAmountError: 'Informe o valor da conta.',
  RecurringExpenseNotFoundError: 'Essa recorrente não existe mais.',
  RecurringExpenseHasSettledEntriesError:
    'Essa recorrente já teve conta paga. Encerre em vez de excluir.',
  MonthlyEntryNotFoundError: 'Esse lançamento não existe mais.',
  RecurringCardNotFoundError: 'Esse cartão não existe mais.',
  ChargePurchaseNotOnCardError: 'Escolha uma compra feita nesse cartão.',
  PurchaseAlreadyPaysAnotherBillError: 'Essa compra já pagou outra conta.',
  PaymentPurchaseNotEligibleError: 'Escolha uma compra do mês da conta ou de um mês vizinho.',
  PaymentPurchaseNotFoundError: 'Essa compra não existe mais.',
};

export function recurringErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return MESSAGES_BY_ERROR[error.error] ?? GENERIC_MESSAGE;
  }
  return GENERIC_MESSAGE;
}
