import { Inject, Injectable } from '@nestjs/common';
import { Connection, ConnectionSnapshot } from '../domain/connection';
import { CONNECTION_READER, ConnectionReader } from './ports/connection.reader';
import { CONNECTION_WRITER, ConnectionWriter } from './ports/connection.writer';

@Injectable()
export class ConnectionRecorder {
  constructor(
    @Inject(CONNECTION_READER) private readonly reader: ConnectionReader,
    @Inject(CONNECTION_WRITER) private readonly writer: ConnectionWriter,
  ) {}

  async record(itemId: string, snapshot: ConnectionSnapshot): Promise<void> {
    const existing = await this.reader.findByItemId(itemId);
    if (!existing) {
      await this.writer.save(Connection.create(itemId, snapshot));
      return;
    }
    existing.recordSync(snapshot);
    await this.writer.save(existing);
  }
}
