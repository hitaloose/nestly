import { BillAssignment } from '../../domain/bill-assignment';

export const BILL_ASSIGNMENT_READER = Symbol('BillAssignmentReader');
export const BILL_ASSIGNMENT_WRITER = Symbol('BillAssignmentWriter');

export interface BillAssignmentReader {
  findByBillIds(cardBillIds: readonly string[]): Promise<BillAssignment[]>;
}

export interface BillAssignmentWriter {
  /** Places each purchase in its bill, moving it out of the bill it was in. */
  assignMany(assignments: readonly BillAssignment[]): Promise<void>;
}
