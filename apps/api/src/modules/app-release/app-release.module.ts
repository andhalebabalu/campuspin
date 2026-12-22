import { Module } from '@nestjs/common';
import { AdminAppReleaseController, AppReleaseController } from './app-release.controller.js';
import { AppReleaseService } from './app-release.service.js';

@Module({
  controllers: [AppReleaseController, AdminAppReleaseController],
  providers: [AppReleaseService],
})
export class AppReleaseModule {}
