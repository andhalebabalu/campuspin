import { Module } from '@nestjs/common';
import { MyPortfolioController, PortfoliosController } from './portfolios.controller.js';
import { PortfoliosService } from './portfolios.service.js';

/** Student portfolios: the one-page CV a student publishes at /p/<slug> and shares. */
@Module({
  controllers: [MyPortfolioController, PortfoliosController],
  providers: [PortfoliosService],
})
export class PortfoliosModule {}
