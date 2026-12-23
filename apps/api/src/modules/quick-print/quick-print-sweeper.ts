import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { AppConfig } from '../../infra/config/app-config.js';
import { QUICK_PRINT_SWEEP_MS } from './quick-print-rules.js';
import { QuickPrintService } from './quick-print.service.js';

/**
 * Runs the Quick Print expiry every minute, and once shortly after start (a server that slept, as
 * Render's free plan does, catches up as soon as it wakes). Reads refuse an expired file anyway, so
 * a late sweep only delays the deletion of bytes nobody can open. Off in tests, which call
 * `QuickPrintService.sweep` directly.
 */
@Injectable()
export class QuickPrintSweeper implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QuickPrintSweeper.name);
  private timers: NodeJS.Timeout[] = [];
  private running = false;

  constructor(
    private readonly quickPrint: QuickPrintService,
    private readonly config: AppConfig,
  ) {}

  onModuleInit(): void {
    if (this.config.nodeEnv === 'test') return;
    const first = setTimeout(() => void this.run(), 10_000);
    const every = setInterval(() => void this.run(), QUICK_PRINT_SWEEP_MS);
    first.unref();
    every.unref();
    this.timers = [first, every];
  }

  onModuleDestroy(): void {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers = [];
  }

  private async run(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      await this.quickPrint.sweep();
    } catch (error) {
      // The database may be briefly unreachable; the next minute tries again.
      this.logger.warn(
        `Quick Print sweep failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      this.running = false;
    }
  }
}
