import { ConnectionStatus } from '@nestly/shared';

/** What a sync learned about a Pluggy Item. */
export interface ConnectionSnapshot {
  institution: string;
  status: ConnectionStatus;
  consentExpiresAt: Date | null;
  syncedAt: Date;
}

export interface ConnectionProps {
  itemId: string;
  institution: string;
  status: ConnectionStatus;
  consentExpiresAt: Date | null;
  lastSyncedAt: Date;
}

export class Connection {
  readonly itemId: string;
  private props: Omit<ConnectionProps, 'itemId'>;

  private constructor({ itemId, ...props }: ConnectionProps) {
    this.itemId = itemId;
    this.props = props;
  }

  static create(itemId: string, snapshot: ConnectionSnapshot): Connection {
    return new Connection({ itemId, ...toProps(snapshot) });
  }

  static restore(props: ConnectionProps): Connection {
    return new Connection(props);
  }

  get institution(): string {
    return this.props.institution;
  }

  get status(): ConnectionStatus {
    return this.props.status;
  }

  get consentExpiresAt(): Date | null {
    return this.props.consentExpiresAt;
  }

  get lastSyncedAt(): Date {
    return this.props.lastSyncedAt;
  }

  recordSync(snapshot: ConnectionSnapshot): void {
    this.props = toProps(snapshot);
  }
}

function toProps(snapshot: ConnectionSnapshot): Omit<ConnectionProps, 'itemId'> {
  return {
    institution: snapshot.institution,
    status: snapshot.status,
    consentExpiresAt: snapshot.consentExpiresAt,
    lastSyncedAt: snapshot.syncedAt,
  };
}
