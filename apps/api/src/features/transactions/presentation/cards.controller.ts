import { Controller, Get } from '@nestjs/common';
import { CardResponse } from '@nestly/shared';
import { ListCardAccountsUseCase } from '../application/list-card-accounts.use-case';

@Controller('cards')
export class CardsController {
  constructor(private readonly listCardAccounts: ListCardAccountsUseCase) {}

  @Get()
  async list(): Promise<CardResponse[]> {
    const cards = await this.listCardAccounts.execute();
    return cards.map(({ id, institution, name }) => ({ id, institution, name }));
  }
}
