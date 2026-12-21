import { Inject, Injectable } from '@nestjs/common';
import {
  CONNECTIONS_NEEDING_ATTENTION_READER,
  ConnectionsNeedingAttentionReader,
} from './ports/connections-needing-attention.reader';
import { REPORT_CHANNEL, ReportChannel, ReportDelivery } from './ports/report-channel';

/** Warns that the daily sync failed. Null when nothing was sent. */
@Injectable()
export class SendSyncFailureAlertUseCase {
  constructor(
    @Inject(CONNECTIONS_NEEDING_ATTENTION_READER)
    private readonly connections: ConnectionsNeedingAttentionReader,
    @Inject(REPORT_CHANNEL) private readonly channel: ReportChannel,
  ) {}

  async execute(): Promise<ReportDelivery | null> {
    if (this.channel.recipientCount() === 0) {
      return null;
    }
    return this.channel.deliverSyncFailure({ connections: await this.connections.read() });
  }
}
