/** A successful sync, kept so the daily report can list the purchases it brought. */
export interface SyncRun {
  startedAt: Date;
  finishedAt: Date;
  createdTransactionIds: readonly string[];
  updated: number;
}
