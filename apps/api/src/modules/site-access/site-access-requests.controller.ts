import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  adminSiteAccessRequestSchema,
  adminSiteAccessRequestsQuerySchema,
  approveSiteAccessRequestSchema,
  createSiteAccessRequestSchema,
  rejectSiteAccessRequestSchema,
  siteAccessRequestReceiptSchema,
  uuidSchema,
  type AdminSiteAccessRequest,
  type AdminSiteAccessRequestsQuery,
  type ApproveSiteAccessRequest,
  type CreateSiteAccessRequest,
  type RejectSiteAccessRequest,
  type SiteAccessRequestReceipt,
} from '@platform/contracts';
import { z } from 'zod';
import { RequestClient, type ClientContext } from '../../common/http/request-client.decorator.js';
import { ResponseMessage } from '../../common/http/response-message.decorator.js';
import { ApiEnvelopeResponse, ApiErrorResponses } from '../../common/swagger/api-responses.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { SiteAccessRequestsService } from './site-access-requests.service.js';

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

const EXAMPLE_RECEIPT = {
  id: '01a0cd43-97e5-76be-bc3a-8f8eaaf0f911',
  status: 'PENDING',
  ip: '49.36.12.7',
  note: null,
  createdAt: '2026-12-22T10:00:00.000Z',
  decidedAt: null,
} as const;
const EXAMPLE_ADMIN = {
  ...EXAMPLE_RECEIPT,
  name: 'Asha',
  contact: 'asha@example.com',
  reason: 'Student at Ahmednagar College',
  userAgent: 'Mozilla/5.0 (Linux; Android 14)',
  allowedNow: false,
  decidedBy: null,
} as const;

/** "Request early access" from the closed page: ask, then check the answer. */
@Public()
@ApiTags('Site access')
@Controller('site/access-requests')
export class SiteAccessRequestsController {
  constructor(private readonly requests: SiteAccessRequestsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 10 * 60_000 } })
  @ResponseMessage('Request sent')
  @ApiOperation({
    summary: 'Request early access',
    description:
      '`ip` is the visitor as the website sees them (the page reads it from the website). One open request per address: asking again updates it. An address that is already allowed comes back APPROVED at once.',
  })
  @ApiEnvelopeResponse(siteAccessRequestReceiptSchema, {
    description: 'The request, to check later by its id.',
    example: { message: 'Request sent', data: EXAMPLE_RECEIPT },
  })
  @ApiErrorResponses({
    status: 400,
    code: 'VALIDATION_ERROR',
    message: 'Validation failed',
  })
  create(
    @Body({ schema: createSiteAccessRequestSchema }) body: CreateSiteAccessRequest,
    @RequestClient() client: ClientContext,
  ): Promise<SiteAccessRequestReceipt> {
    return this.requests.create(body, client);
  }

  @Get(':id')
  @Throttle({ default: { limit: 120, ttl: 10 * 60_000 } })
  @ResponseMessage('Request retrieved')
  @ApiOperation({
    summary: 'Check an early access request',
    description: 'The page asks every few seconds until staff decide.',
  })
  @ApiEnvelopeResponse(siteAccessRequestReceiptSchema, {
    description: 'The request.',
    example: { message: 'Request retrieved', data: EXAMPLE_RECEIPT },
  })
  @ApiErrorResponses(404)
  receipt(@Param('id', idParam) id: string): Promise<SiteAccessRequestReceipt> {
    return this.requests.receiptOf(id);
  }
}

/** Staff: early access requests, approve or decline (`settings.manage`). */
@ApiTags('Admin: Site access')
@ApiBearerAuth()
@Permissions('settings.manage')
@Controller('admin/site-access/requests')
export class AdminSiteAccessRequestsController {
  constructor(private readonly requests: SiteAccessRequestsService) {}

  @Get()
  @ResponseMessage('Requests retrieved')
  @ApiOperation({ summary: 'Early access requests', description: 'Newest first, at most 200.' })
  @ApiEnvelopeResponse(z.array(adminSiteAccessRequestSchema), {
    description: 'The requests.',
    example: { message: 'Requests retrieved', data: [EXAMPLE_ADMIN] },
  })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN)
  list(
    @Query({ schema: adminSiteAccessRequestsQuerySchema }) query: AdminSiteAccessRequestsQuery,
  ): Promise<AdminSiteAccessRequest[]> {
    return this.requests.list(query.status);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Request approved')
  @ApiOperation({
    summary: 'Approve: let this visitor in',
    description:
      'Adds the address to the allowed list (or its /24 or /64 network with `network: true`). The site opens for them within a few seconds.',
  })
  @ApiEnvelopeResponse(adminSiteAccessRequestSchema, {
    description: 'The request afterwards.',
    example: {
      message: 'Request approved',
      data: { ...EXAMPLE_ADMIN, status: 'APPROVED', allowedNow: true },
    },
  })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN, 404, {
    status: 409,
    code: 'CONFLICT',
    message: 'This request is already approved',
  })
  approve(
    @Param('id', idParam) id: string,
    @Body({ schema: approveSiteAccessRequestSchema }) body: ApproveSiteAccessRequest,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<AdminSiteAccessRequest> {
    return this.requests.approve(id, body, actor, client);
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Request declined')
  @ApiOperation({
    summary: 'Decline a waiting request',
    description: 'The visitor sees "not approved", with the note if one is given.',
  })
  @ApiEnvelopeResponse(adminSiteAccessRequestSchema, {
    description: 'The request afterwards.',
    example: { message: 'Request declined', data: { ...EXAMPLE_ADMIN, status: 'REJECTED' } },
  })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN, 404, {
    status: 409,
    code: 'CONFLICT',
    message: 'Only a waiting request can be declined',
  })
  reject(
    @Param('id', idParam) id: string,
    @Body({ schema: rejectSiteAccessRequestSchema }) body: RejectSiteAccessRequest,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<AdminSiteAccessRequest> {
    return this.requests.reject(id, body, actor, client);
  }
}
