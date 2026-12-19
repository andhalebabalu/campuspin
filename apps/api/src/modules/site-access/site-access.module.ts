import { Module } from '@nestjs/common';
import { AdminSiteAccessController, SiteStatusController } from './site-access.controller.js';
import { SiteAccessService } from './site-access.service.js';

@Module({
  controllers: [SiteStatusController, AdminSiteAccessController],
  providers: [SiteAccessService],
})
export class SiteAccessModule {}
