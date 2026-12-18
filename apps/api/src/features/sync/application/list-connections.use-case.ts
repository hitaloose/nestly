import { Inject, Injectable } from '@nestjs/common';
import { Connection } from '../domain/connection';
import { CONNECTION_READER, ConnectionReader } from './ports/connection.reader';

const PT_BR = 'pt-BR';

@Injectable()
export class ListConnectionsUseCase {
  constructor(@Inject(CONNECTION_READER) private readonly reader: ConnectionReader) {}

  async execute(): Promise<Connection[]> {
    const connections = await this.reader.findAll();
    return connections.sort((first, second) =>
      first.institution.localeCompare(second.institution, PT_BR),
    );
  }
}
