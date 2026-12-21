import type { TransactionResponse } from '@nestly/shared';
import { BottomSheet } from '../../../shared/ui/BottomSheet';
import { CategoryPicker } from './CategoryPicker';

interface CategorizeTransactionSheetProps {
  transaction: TransactionResponse;
  rememberByDefault: boolean;
  onClose: () => void;
}

export function CategorizeTransactionSheet({
  transaction,
  rememberByDefault,
  onClose,
}: CategorizeTransactionSheetProps) {
  return (
    <BottomSheet open title={`Categoria de ${transaction.displayName}`} onClose={onClose}>
      <CategoryPicker
        transaction={transaction}
        rememberByDefault={rememberByDefault}
        onDone={onClose}
      />
    </BottomSheet>
  );
}
