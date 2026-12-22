import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  type CommunityReportRequest,
  type MyPortfolio,
  type PortfolioSlugCheck,
  type PublicPortfolio,
  type ReportReceipt,
  type SavePortfolio,
  communityReportRequestSchema,
  myPortfolioSchema,
  portfolioSlugCheckSchema,
  portfolioSlugQuerySchema,
  portfolioSlugSchema,
  publicPortfolioSchema,
  reportReceiptSchema,
  savePortfolioSchema,
} from '@platform/contracts';
import { RequestClient, type ClientContext } from '../../common/http/request-client.decorator.js';
import { ResponseMessage } from '../../common/http/response-message.decorator.js';
import { ApiEnvelopeResponse, ApiErrorResponses } from '../../common/swagger/api-responses.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { PortfoliosService } from './portfolios.service.js';

const slugParam = { schema: portfolioSlugSchema };

const EXAMPLE_SECTIONS = {
  headline: 'Computer engineering student · Web developer',
  about: 'Final-year student who builds small web apps for local shops.',
  location: 'Pune, Maharashtra',
  contactEmail: 'priya.portfolio@example.com',
  contactPhone: null,
  skills: ['React', 'Node.js', 'SQL'],
  links: [{ label: 'GitHub', url: 'https://github.com/example' }],
  projects: [
    {
      title: 'Canteen pre-order app',
      summary: 'Students order before the break; the canteen sees one list.',
      url: null,
      tools: ['React', 'Firebase'],
    },
  ],
  experience: [],
  education: [
    {
      institution: 'Example College of Engineering',
      qualification: 'B.E. Computer Engineering',
      period: '2023 – 2027',
      score: '8.4 CGPA',
    },
  ],
  achievements: [],
};

/** My portfolio: the editor reads, checks a link and saves the whole page. Students only. */
@ApiTags('Me: Portfolio')
@ApiBearerAuth()
@Roles('STUDENT')
@Controller('me/portfolio')
export class MyPortfolioController {
  constructor(private readonly portfolios: PortfoliosService) {}

  @Get()
  @ResponseMessage('Portfolio retrieved')
  @ApiOperation({
    summary: 'My portfolio',
    description:
      'An empty draft with a suggested link (`saved: false`) until the first save. Nothing is public until `published` is saved as true.',
  })
  @ApiEnvelopeResponse(myPortfolioSchema, {
    description: 'The portfolio.',
    example: {
      message: 'Portfolio retrieved',
      data: {
        slug: 'priya-sharma',
        published: true,
        saved: true,
        updatedAt: '2026-12-22T10:00:00.000Z',
        ...EXAMPLE_SECTIONS,
      },
    },
  })
  @ApiErrorResponses(401, 403)
  mine(@CurrentUser() actor: AuthenticatedUser): Promise<MyPortfolio> {
    return this.portfolios.mine(actor.id);
  }

  @Put()
  @Throttle({ default: { limit: 60, ttl: 10 * 60_000 } })
  @ResponseMessage('Portfolio saved')
  @ApiOperation({
    summary: 'Save my portfolio',
    description:
      'The whole page at once. `slug` is the link (`/p/<slug>`); 409 when another student uses it. Publishing needs a headline or an about text.',
  })
  @ApiEnvelopeResponse(myPortfolioSchema, { description: 'The saved portfolio.' })
  @ApiErrorResponses(
    400,
    401,
    403,
    {
      status: 409,
      code: 'CONFLICT',
      message: 'Someone already uses this link.',
      details: { fields: { slug: ['Someone already uses this link. Try another.'] } },
    },
    429,
  )
  save(
    @Body({ schema: savePortfolioSchema }) body: SavePortfolio,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<MyPortfolio> {
    return this.portfolios.save(actor.id, body);
  }

  @Get('slug')
  @Throttle({ default: { limit: 120, ttl: 10 * 60_000 } })
  @ResponseMessage('Link checked')
  @ApiOperation({
    summary: 'Is this portfolio link free?',
    description: 'My own link counts as free.',
  })
  @ApiEnvelopeResponse(portfolioSlugCheckSchema, { description: 'Whether I can use it.' })
  @ApiErrorResponses(400, 401, 403)
  checkSlug(
    @Query({ schema: portfolioSlugQuerySchema }) query: { slug: string },
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<PortfolioSlugCheck> {
    return this.portfolios.checkSlug(query.slug, actor.id);
  }
}

/** Published portfolios, for anyone with the link. */
@ApiTags('Portfolios')
@Controller('portfolios')
export class PortfoliosController {
  constructor(private readonly portfolios: PortfoliosService) {}

  @Public()
  @Get(':slug')
  @Throttle({ default: { limit: 300, ttl: 10 * 60_000 } })
  @ResponseMessage('Portfolio retrieved')
  @ApiOperation({
    summary: 'A published portfolio',
    description:
      'Only what the student wrote, with their name, photo and (while verified) college.',
  })
  @ApiEnvelopeResponse(publicPortfolioSchema, {
    description: 'The portfolio.',
    example: {
      message: 'Portfolio retrieved',
      data: {
        slug: 'priya-sharma',
        name: 'Priya Sharma',
        avatarUrl: null,
        verifiedCollege: { name: 'Example College of Engineering', slug: 'example-college' },
        course: 'B.E. Computer Engineering',
        year: 3,
        updatedAt: '2026-12-22T10:00:00.000Z',
        ...EXAMPLE_SECTIONS,
      },
    },
  })
  @ApiErrorResponses(404)
  get(@Param('slug', slugParam) slug: string): Promise<PublicPortfolio> {
    return this.portfolios.publicBySlug(slug);
  }

  @ApiBearerAuth()
  @Post(':slug/report')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 10 * 60_000 } })
  @ResponseMessage('Report sent')
  @ApiOperation({
    summary: 'Report a portfolio',
    description: 'Signed-in members. Staff see it with the member reports.',
  })
  @ApiEnvelopeResponse(reportReceiptSchema, { description: 'The report.' })
  @ApiErrorResponses(400, 401, 404, 429)
  report(
    @Param('slug', slugParam) slug: string,
    @Body({ schema: communityReportRequestSchema }) body: CommunityReportRequest,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<ReportReceipt> {
    return this.portfolios.report(slug, actor.id, body, client);
  }
}
