import { Inject, Injectable } from '@nestjs/common';
import { findMonthlyEntryOrFail } from './find-monthly-entry-or-fail';
import { MONTHLY_ENTRY_READER, MonthlyEntryReader } from './ports/monthly-entry.reader';
import { MONTHLY_ENTRY_WRITER, MonthlyEntryWriter } from './ports/monthly-entry.writer';

/** The bill stays settled: only the link to the purchase goes away. */
@Injectable()
export class UnlinkEntryPaymentUseCase {
  constructor(
    @Inject(MONTHLY_ENTRY_READER) private readonly entries: MonthlyEntryReader,
    @Inject(MONTHLY_ENTRY_WRITER) private readonly writer: MonthlyEntryWriter,
  ) {}

  async execute(entryId: string): Promise<void> {
    const entry = await findMonthlyEntryOrFail(this.entries, entryId);
    entry.unlinkPayment();
    await this.writer.save(entry);
  }
}
