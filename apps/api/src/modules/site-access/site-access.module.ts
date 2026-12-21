import { Module } from '@nestjs/common';
import { AdminSiteAccessController, SiteStatusController } from './site-access.controller.js';
import {
  AdminSiteAccessRequestsController,
  SiteAccessRequestsController,
} from './site-access-requests.controller.js';
import { SiteAccessRequestsService } from './site-access-requests.service.js';
import { SiteAccessService } from './site-access.service.js';
import { AdminWaitlistController, WaitlistController } from './waitlist.controller.js';
import { WaitlistService } from './waitlist.service.js';

@Module({
  controllers: [
    SiteStatusController,
    AdminSiteAccessController,
    WaitlistController,
    AdminWaitlistController,
    SiteAccessRequestsController,
    AdminSiteAccessRequestsController,
  ],
  providers: [SiteAccessService, WaitlistService, SiteAccessRequestsService],
})
export class SiteAccessModule {}
