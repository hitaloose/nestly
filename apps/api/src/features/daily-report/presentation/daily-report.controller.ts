import { Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { DailyReportDeliveryResponse, DailyReportStatusResponse } from '@nestly/shared';
import { GetDailyReportStatusUseCase } from '../application/get-daily-report-status.use-case';
import { SendDailyReportUseCase } from '../application/send-daily-report.use-case';

@Controller('daily-report')
export class DailyReportController {
  constructor(
    private readonly sendDailyReport: SendDailyReportUseCase,
    private readonly getDailyReportStatus: GetDailyReportStatusUseCase,
  ) {}

  @Post('send')
  @HttpCode(HttpStatus.OK)
  send(): Promise<DailyReportDeliveryResponse> {
    return this.sendDailyReport.execute();
  }

  @Get('status')
  status(): DailyReportStatusResponse {
    const { configured, recipientCount } = this.getDailyReportStatus.execute();
    return { configured, chatCount: recipientCount };
  }
}
