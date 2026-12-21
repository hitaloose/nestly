import { ConnectionNeedingAttention } from '../../domain/daily-report';

export const CONNECTIONS_NEEDING_ATTENTION_READER = Symbol('ConnectionsNeedingAttentionReader');

export interface ConnectionsNeedingAttentionReader {
  /** The bank connections that are not active, by bank name. */
  read(): Promise<ConnectionNeedingAttention[]>;
}
