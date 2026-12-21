import { Module } from '@nestjs/common';
import { AdminSiteAccessController, SiteStatusController } from './site-access.controller.js';
import { SiteAccessService } from './site-access.service.js';
import { AdminWaitlistController, WaitlistController } from './waitlist.controller.js';
import { WaitlistService } from './waitlist.service.js';

@Module({
  controllers: [
    SiteStatusController,
    AdminSiteAccessController,
    WaitlistController,
    AdminWaitlistController,
  ],
  providers: [SiteAccessService, WaitlistService],
})
export class SiteAccessModule {}
