import { Module } from '@nestjs/common';
import { BusinessModule } from '../business/business.module.js';
import { BusinessQuickPrintController, QuickPrintController } from './quick-print.controller.js';
import { QuickPrintSweeper } from './quick-print-sweeper.js';
import { QuickPrintService } from './quick-print.service.js';

/**
 * Quick Print (scan & print): sessions started from a shop's Quick Print QR code, files students
 * send, the shop's inbox, and the hourly expiry. Owns `quick_print_sessions` and
 * `quick_print_files`. Files go to the global private storage.
 */
@Module({
  imports: [BusinessModule],
  controllers: [QuickPrintController, BusinessQuickPrintController],
  providers: [QuickPrintService, QuickPrintSweeper],
})
export class QuickPrintModule {}
