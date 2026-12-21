import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import {
  adminSiteAccessSchema,
  createSiteAccessIpSchema,
  siteAccessIpSchema,
  siteStatusSchema,
  updateSiteAccessSettingsSchema,
  uuidSchema,
  type AdminSiteAccess,
  type CreateSiteAccessIp,
  type SiteAccessIp,
  type SiteStatus,
  type UpdateSiteAccessSettings,
} from '@platform/contracts';
import { RequestClient, type ClientContext } from '../../common/http/request-client.decorator.js';
import { ResponseMessage } from '../../common/http/response-message.decorator.js';
import { ApiEnvelopeResponse, ApiErrorResponses } from '../../common/swagger/api-responses.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { SiteAccessService } from './site-access.service.js';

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
const idParam = { schema: uuidSchema } as const;

/** Whether the site is open: asked by the website before every page. */
@Public()
@ApiTags('Site access')
@Controller('site')
export class SiteStatusController {
  constructor(private readonly siteAccess: SiteAccessService) {}

  @Get('status')
  // The website asks for every visitor from its own server address; a rate limit per IP would
  // throttle all of them together. The answer comes from memory (see SiteAccessService).
  @SkipThrottle()
  @ResponseMessage('Site status retrieved')
  @ApiOperation({
    summary: 'Is the site open?',
    description:
      "The mode in force and whether a visitor gets the platform. `ip` is the visitor as the website saw them; without it, the caller's own address is used. `open` is true when the site is live or the address is on the allowed list.",
  })
  @ApiQuery({ name: 'ip', required: false, example: '49.36.12.7' })
  @ApiEnvelopeResponse(siteStatusSchema, {
    description: 'The status.',
    example: {
      message: 'Site status retrieved',
      data: {
        mode: 'LAUNCHING',
        open: false,
        allowed: false,
        launchAt: '2026-12-31T18:30:00.000Z',
        maintenanceUntil: null,
        message: null,
        now: '2026-12-20T10:00:00.000Z',
      },
    },
  })
  status(
    @Query('ip') ip: string | undefined,
    @RequestClient() client: ClientContext,
  ): Promise<SiteStatus> {
    const asked = typeof ip === 'string' && ip.trim() ? ip.trim().slice(0, 64) : client.ipAddress;
    return this.siteAccess.status(asked);
  }
}

/** Super admin: site mode and the allowed IP addresses (`settings.manage`). */
@ApiTags('Admin: Site access')
@ApiBearerAuth()
@Permissions('settings.manage')
@Controller('admin/site-access')
export class AdminSiteAccessController {
  constructor(private readonly siteAccess: SiteAccessService) {}

  @Get()
  @ResponseMessage('Site access retrieved')
  @ApiOperation({ summary: 'Site mode and allowed IP addresses' })
  @ApiEnvelopeResponse(adminSiteAccessSchema, { description: 'The settings and the list.' })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN)
  view(): Promise<AdminSiteAccess> {
    return this.siteAccess.adminView();
  }

  @Patch()
  @ResponseMessage('Site access updated')
  @ApiOperation({
    summary: 'Change the site mode',
    description:
      'Send only what changes. LAUNCHING needs `launchAt`; the site opens by itself at that time. Audited.',
  })
  @ApiEnvelopeResponse(adminSiteAccessSchema, { description: 'The new settings and the list.' })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN)
  update(
    @Body({ schema: updateSiteAccessSettingsSchema }) body: UpdateSiteAccessSettings,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<AdminSiteAccess> {
    return this.siteAccess.updateSettings(body, actor, client);
  }

  @Post('ips')
  @ResponseMessage('Address added')
  @ApiOperation({
    summary: 'Allow an IP address or range',
    description:
      'One address (49.36.12.7) or a CIDR range (49.36.12.0/24, 2405:201::/64). Audited.',
  })
  @ApiEnvelopeResponse(siteAccessIpSchema, { status: 201, description: 'The new entry.' })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN, {
    status: 409,
    code: 'CONFLICT',
    message: '49.36.12.7 is already on the list',
  })
  addIp(
    @Body({ schema: createSiteAccessIpSchema }) body: CreateSiteAccessIp,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<SiteAccessIp> {
    return this.siteAccess.addIp(body, actor, client);
  }

  @Delete('ips/:id')
  @HttpCode(200)
  @ResponseMessage('Address removed')
  @ApiOperation({ summary: 'Remove an allowed IP address' })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN, {
    status: 404,
    code: 'NOT_FOUND',
    message: 'That address is not on the list',
  })
  async removeIp(
    @Param('id', idParam) id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<null> {
    await this.siteAccess.removeIp(id, actor, client);
    return null;
  }
}
