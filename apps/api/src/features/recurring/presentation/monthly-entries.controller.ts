import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { MonthlyEntryListResponse, YearMonth } from '@nestly/shared';
import { ListMonthlyEntriesUseCase } from '../application/list-monthly-entries.use-case';
import { ReopenMonthlyEntryUseCase } from '../application/reopen-monthly-entry.use-case';
import { SettleMonthlyEntryUseCase } from '../application/settle-monthly-entry.use-case';
import { ListMonthlyEntriesQueryDto } from './dto/list-monthly-entries-query.dto';
import { SettleMonthlyEntryDto } from './dto/settle-monthly-entry.dto';
import { toMonthlyEntryListResponse } from './monthly-entry.presenter';

@Controller('monthly-entries')
export class MonthlyEntriesController {
  constructor(
    private readonly listMonthlyEntries: ListMonthlyEntriesUseCase,
    private readonly settleMonthlyEntry: SettleMonthlyEntryUseCase,
    private readonly reopenMonthlyEntry: ReopenMonthlyEntryUseCase,
  ) {}

  @Get()
  async list(@Query() query: ListMonthlyEntriesQueryDto): Promise<MonthlyEntryListResponse> {
    const month = await this.listMonthlyEntries.execute(YearMonth.parse(query.month));
    return toMonthlyEntryListResponse(month);
  }

  @Post(':id/settle')
  @HttpCode(HttpStatus.NO_CONTENT)
  async settle(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: SettleMonthlyEntryDto,
  ): Promise<void> {
    await this.settleMonthlyEntry.execute({ id, actualCents: body.actualCents ?? null });
  }

  @Post(':id/reopen')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reopen(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.reopenMonthlyEntry.execute(id);
  }
}
