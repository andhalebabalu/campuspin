import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import {
  appReleaseSchema,
  updateAppReleaseSchema,
  type AppRelease,
  type UpdateAppRelease,
} from '@platform/contracts';
import { RequestClient, type ClientContext } from '../../common/http/request-client.decorator.js';
import { ResponseMessage } from '../../common/http/response-message.decorator.js';
import { ApiEnvelopeResponse, ApiErrorResponses } from '../../common/swagger/api-responses.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { AppReleaseService } from './app-release.service.js';

const UNAUTHORIZED = {
  status: 401,
  code: 'UNAUTHORIZED',
  message: 'Authentication required',
} as const;
const FORBIDDEN = {
  status: 403,
  code: 'FORBIDDEN',
  message: 'You do not have permission to perform this action',
} as const;

/** Asked by the mobile app when it starts and when it comes back to the foreground. */
@Public()
@ApiTags('App release')
@Controller('app')
export class AppReleaseController {
  constructor(private readonly releases: AppReleaseService) {}

  @Get('release')
  @SkipThrottle()
  @ResponseMessage('App release retrieved')
  @ApiOperation({
    summary: 'The newest mobile app version',
    description:
      'An installed app older than `minimumVersion` must update; one older than `latestVersion` is offered the update.',
  })
  @ApiEnvelopeResponse(appReleaseSchema, {
    description: 'The release.',
    example: {
      message: 'App release retrieved',
      data: {
        latestVersion: '1.1.0',
        minimumVersion: '1.0.0',
        notes: 'Faster maps and a new community tab.',
        downloadUrl: null,
      },
    },
  })
  current(): Promise<AppRelease> {
    return this.releases.current();
  }
}

/** Super admin: record a new app version (`settings.manage`). */
@ApiTags('Admin: App release')
@ApiBearerAuth()
@Permissions('settings.manage')
@Controller('admin/app-release')
export class AdminAppReleaseController {
  constructor(private readonly releases: AppReleaseService) {}

  @Get()
  @ResponseMessage('App release retrieved')
  @ApiOperation({ summary: 'The recorded app versions' })
  @ApiEnvelopeResponse(appReleaseSchema, { description: 'The release.' })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN)
  view(): Promise<AppRelease> {
    return this.releases.current();
  }

  @Patch()
  @ResponseMessage('App release updated')
  @ApiOperation({
    summary: 'Record a new app version',
    description:
      'Send only what changes. `minimumVersion` cannot be newer than `latestVersion`. Audited.',
  })
  @ApiEnvelopeResponse(appReleaseSchema, { description: 'The new release.' })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN)
  update(
    @Body({ schema: updateAppReleaseSchema }) body: UpdateAppRelease,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<AppRelease> {
    return this.releases.update(body, actor, client);
  }
}
