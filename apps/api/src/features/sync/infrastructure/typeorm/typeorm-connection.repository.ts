import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConnectionReader } from '../../application/ports/connection.reader';
import { ConnectionWriter } from '../../application/ports/connection.writer';
import { Connection } from '../../domain/connection';
import { toConnection, toConnectionOrmEntity } from './connection.mapper';
import { ConnectionOrmEntity } from './connection.orm-entity';

@Injectable()
export class TypeormConnectionRepository implements ConnectionReader, ConnectionWriter {
  constructor(
    @InjectRepository(ConnectionOrmEntity)
    private readonly repository: Repository<ConnectionOrmEntity>,
  ) {}

  async findAll(): Promise<Connection[]> {
    const entities = await this.repository.find();
    return entities.map(toConnection);
  }

  async findByItemId(itemId: string): Promise<Connection | null> {
    const entity = await this.repository.findOneBy({ itemId });
    return entity ? toConnection(entity) : null;
  }

  async save(connection: Connection): Promise<void> {
    await this.repository.save(toConnectionOrmEntity(connection));
  }
}
