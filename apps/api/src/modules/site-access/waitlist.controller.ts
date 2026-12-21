import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  adminWaitlistSchema,
  joinWaitlistResponseSchema,
  joinWaitlistSchema,
  type AdminWaitlist,
  type JoinWaitlist,
  type JoinWaitlistResponse,
} from '@platform/contracts';
import { ResponseMessage } from '../../common/http/response-message.decorator.js';
import { ApiEnvelopeResponse, ApiErrorResponses } from '../../common/swagger/api-responses.js';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { WaitlistService } from './waitlist.service.js';

/** "Get notified at launch": anyone may join, a few times per address per ten minutes. */
@Public()
@ApiTags('Site access')
@Controller('waitlist')
export class WaitlistController {
  constructor(private readonly waitlist: WaitlistService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 8, ttl: 10 * 60_000 } })
  @ResponseMessage('Waitlist updated')
  @ApiOperation({
    summary: 'Join the launch waitlist',
    description:
      '`contact` is an email or an Indian mobile number. Joining again with the same contact is not an error: the answer is `already` and nothing changes.',
  })
  @ApiEnvelopeResponse(joinWaitlistResponseSchema, {
    description: 'Joined, or already on the list.',
    example: { message: 'Waitlist updated', data: { status: 'joined' } },
  })
  @ApiErrorResponses({
    status: 400,
    code: 'VALIDATION_ERROR',
    message: 'Enter a valid email, or a 10-digit mobile number.',
  })
  join(@Body({ schema: joinWaitlistSchema }) body: JoinWaitlist): Promise<JoinWaitlistResponse> {
    return this.waitlist.join(body);
  }
}

/** Super admin: who is waiting for the launch (`settings.manage`). */
@ApiTags('Admin: Site access')
@ApiBearerAuth()
@Permissions('settings.manage')
@Controller('admin/waitlist')
export class AdminWaitlistController {
  constructor(private readonly waitlist: WaitlistService) {}

  @Get()
  @ResponseMessage('Waitlist retrieved')
  @ApiOperation({ summary: 'The launch waitlist, newest first (up to 500) with totals' })
  @ApiEnvelopeResponse(adminWaitlistSchema, { description: 'Totals and entries.' })
  @ApiErrorResponses(
    { status: 401, code: 'UNAUTHORIZED', message: 'Authentication required' },
    {
      status: 403,
      code: 'FORBIDDEN',
      message: 'You do not have permission to perform this action',
    },
  )
  view(): Promise<AdminWaitlist> {
    return this.waitlist.adminView();
  }
}
