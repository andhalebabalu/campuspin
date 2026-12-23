import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  QUICK_PRINT_MAX_BYTES,
  businessQuickPrintInboxSchema,
  businessQuickPrintQuerySchema,
  quickPrintFileSchema,
  quickPrintSessionSchema,
  quickPrintUploadFieldsSchema,
  startQuickPrintSchema,
  updateQuickPrintFileSchema,
  uuidSchema,
  type BusinessQuickPrintInbox,
  type BusinessQuickPrintQuery,
  type QuickPrintFile,
  type QuickPrintSession,
  type QuickPrintUploadFields,
  type StartQuickPrintRequest,
  type UpdateQuickPrintFileRequest,
} from '@platform/contracts';
import type { Response } from 'express';
import { z } from 'zod';
import { RequestClient, type ClientContext } from '../../common/http/request-client.decorator.js';
import { ResponseMessage } from '../../common/http/response-message.decorator.js';
import { ApiEnvelopeResponse, ApiErrorResponses } from '../../common/swagger/api-responses.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RequiresCapability } from '../capabilities/requires-capability.js';
import { sendPrivateFile } from '../uploads/send-private-file.js';
import { QuickPrintService } from './quick-print.service.js';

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
const NOT_FOUND = { status: 404, code: 'NOT_FOUND', message: 'File not found' } as const;
const idParam = { schema: uuidSchema } as const;
const FILE_CONTENT = {
  'application/pdf': {},
  'image/jpeg': {},
  'image/png': {},
} as const;

interface IncomingFile {
  buffer: Buffer;
  size: number;
  originalname?: string;
}

/** Students: scan a shop's Quick Print code, send files, see when they are printed. */
@ApiTags('Quick Print')
@ApiBearerAuth()
@Roles('STUDENT')
@Controller('quick-print')
export class QuickPrintController {
  constructor(private readonly quickPrint: QuickPrintService) {}

  @Post('sessions')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 30, ttl: 10 * 60_000 } })
  @ResponseMessage('Quick Print ready')
  @ApiOperation({
    summary: 'Start Quick Print at a shop',
    description:
      'From a scanned Quick Print code. Continues your open session at that shop (one hour after the ' +
      'scan) or starts a new one. 404 for a code that is not a Quick Print code, 410 `QR_INACTIVE` ' +
      'when it was switched off or replaced, 409 when the shop does not take Quick Print files.',
  })
  @ApiEnvelopeResponse(quickPrintSessionSchema, { description: 'The session and its files.' })
  @ApiErrorResponses(
    UNAUTHORIZED,
    FORBIDDEN,
    { status: 404, code: 'NOT_FOUND', message: 'This is not a Quick Print code' },
    { status: 409, code: 'SERVICE_UNAVAILABLE_NOW', message: 'The shop does not take files.' },
    { status: 410, code: 'QR_INACTIVE', message: 'This code is no longer in use.' },
    429,
  )
  start(
    @Body({ schema: startQuickPrintSchema }) dto: StartQuickPrintRequest,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<QuickPrintSession> {
    return this.quickPrint.start(actor, dto, client);
  }

  @Get('sessions/:id')
  @ResponseMessage('Quick Print session retrieved')
  @ApiOperation({
    summary: 'My Quick Print session',
    description:
      'Its files with their status (waiting, printed, deleted). Poll it while it is open.',
  })
  @ApiEnvelopeResponse(quickPrintSessionSchema, { description: 'The session.' })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN, { ...NOT_FOUND, message: 'Session not found' })
  session(
    @Param('id', idParam) id: string,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<QuickPrintSession> {
    return this.quickPrint.mySession(actor, id);
  }

  @Post('sessions/:id/files')
  @Throttle({ default: { limit: 40, ttl: 10 * 60_000 } })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: QUICK_PRINT_MAX_BYTES, files: 1, fields: 2, parts: 3 },
    }),
  )
  @ResponseMessage('File sent to the shop')
  @ApiOperation({
    summary: 'Send a file to the shop',
    description:
      'Multipart: `file` (a PDF, JPG or PNG up to 20 MB; the type is read from the bytes), ' +
      '`allowDownload` (`true` lets the shop download it; default `false`: print only) and ' +
      '`fileName` (the name to show, optional). At most 10 files at once per session. The file is ' +
      'deleted one hour after upload.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
        allowDownload: { type: 'string', enum: ['true', 'false'] },
        fileName: { type: 'string' },
      },
    },
  })
  @ApiEnvelopeResponse(quickPrintFileSchema, { status: 201, description: 'The file.' })
  @ApiErrorResponses(
    UNAUTHORIZED,
    400,
    { ...NOT_FOUND, message: 'Session not found' },
    { status: 409, code: 'SERVICE_UNAVAILABLE_NOW', message: 'The session has ended.' },
    { status: 413, code: 'PAYLOAD_TOO_LARGE', message: 'File too large' },
    { status: 415, code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Send a PDF, JPG or PNG file.' },
    429,
  )
  upload(
    @Param('id', idParam) id: string,
    @UploadedFile() file: IncomingFile | undefined,
    @Body({ schema: quickPrintUploadFieldsSchema }) fields: QuickPrintUploadFields,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<QuickPrintFile> {
    return this.quickPrint.upload(actor, id, file, fields, client);
  }

  @Patch('files/:id')
  @ResponseMessage('File updated')
  @ApiOperation({
    summary: 'Print only, or allow download',
    description: 'Change whether the shop may download one of your files.',
  })
  @ApiEnvelopeResponse(quickPrintFileSchema, { description: 'The file.' })
  @ApiErrorResponses(UNAUTHORIZED, 400, NOT_FOUND)
  update(
    @Param('id', idParam) id: string,
    @Body({ schema: updateQuickPrintFileSchema }) dto: UpdateQuickPrintFileRequest,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<QuickPrintFile> {
    return this.quickPrint.updateMine(actor, id, dto, client);
  }

  @Delete('files/:id')
  @ResponseMessage('File deleted')
  @ApiOperation({ summary: 'Delete one of your files now', description: 'Before its hour is up.' })
  @ApiEnvelopeResponse(z.null(), { description: 'Deleted.' })
  @ApiErrorResponses(UNAUTHORIZED, NOT_FOUND)
  async remove(
    @Param('id', idParam) id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<null> {
    await this.quickPrint.deleteMine(actor, id, client);
    return null;
  }
}

/** The shop's Quick Print inbox: preview, print, download when allowed, delete. */
@ApiTags('Business: Quick Print')
@ApiBearerAuth()
@Roles('BUSINESS_OWNER')
@RequiresCapability('QUICK_PRINT')
@Controller('business/quick-print')
export class BusinessQuickPrintController {
  constructor(private readonly quickPrint: QuickPrintService) {}

  @Get()
  @ResponseMessage('Quick Print files retrieved')
  @ApiOperation({
    summary: 'Files students sent',
    description:
      'Sessions of the last two hours with their files, newest first; `placeId` narrows to one ' +
      'listing. Poll every few seconds. Deleted files stay listed (status `DELETED`) until purged.',
  })
  @ApiEnvelopeResponse(businessQuickPrintInboxSchema, { description: 'The inbox.' })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN)
  inbox(
    @Query({ schema: businessQuickPrintQuerySchema }) query: BusinessQuickPrintQuery,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<BusinessQuickPrintInbox> {
    return this.quickPrint.inbox(actor, query);
  }

  @Get('files/:id/preview')
  @ApiOperation({
    summary: 'Preview a file (to print it)',
    description:
      'The file itself (not JSON), inline and never cached. Only for the shop it was sent to, and ' +
      'only within its hour. Each opening is audited.',
  })
  @ApiOkResponse({ description: 'The file.', content: FILE_CONTENT })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN, NOT_FOUND)
  async preview(
    @Param('id', idParam) id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
    @Res() res: Response,
  ): Promise<void> {
    sendPrivateFile(res, await this.quickPrint.preview(actor, id, client), 'inline');
  }

  @Get('files/:id/download')
  @ApiOperation({
    summary: 'Download a file',
    description: '403 unless the student allowed downloads for this file. Audited.',
  })
  @ApiOkResponse({ description: 'The file, as an attachment.', content: FILE_CONTENT })
  @ApiErrorResponses(
    UNAUTHORIZED,
    { ...FORBIDDEN, message: 'The student chose print only' },
    NOT_FOUND,
  )
  async download(
    @Param('id', idParam) id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
    @Res() res: Response,
  ): Promise<void> {
    sendPrivateFile(res, await this.quickPrint.download(actor, id, client), 'attachment');
  }

  @Post('files/:id/printed')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Marked as printed')
  @ApiOperation({ summary: 'Mark a file printed', description: 'The student sees it as printed.' })
  @ApiEnvelopeResponse(quickPrintFileSchema, { description: 'The file.' })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN, NOT_FOUND)
  printed(
    @Param('id', idParam) id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<QuickPrintFile> {
    return this.quickPrint.markPrinted(actor, id, client);
  }

  @Delete('files/:id')
  @ResponseMessage('File deleted')
  @ApiOperation({ summary: 'Delete a file now', description: 'When the job is done.' })
  @ApiEnvelopeResponse(z.null(), { description: 'Deleted.' })
  @ApiErrorResponses(UNAUTHORIZED, FORBIDDEN, NOT_FOUND)
  async remove(
    @Param('id', idParam) id: string,
    @CurrentUser() actor: AuthenticatedUser,
    @RequestClient() client: ClientContext,
  ): Promise<null> {
    await this.quickPrint.deleteForShop(actor, id, client);
    return null;
  }
}
