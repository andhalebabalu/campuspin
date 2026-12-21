import { HttpStatus, Injectable } from '@nestjs/common';
import {
  parseWaitlistContact,
  type AdminWaitlist,
  type JoinWaitlist,
  type JoinWaitlistResponse,
} from '@platform/contracts';
import { AppException } from '../../common/http/app-exception.js';
import { PrismaService } from '../../infra/database/prisma.service.js';
import { isUniqueConstraintError } from '../../infra/database/prisma-errors.js';

/** How many entries the admin list shows (the total is always counted in full). */
const ADMIN_LIST_LIMIT = 500;

/**
 * The launch waitlist. Joining twice is not an error: the visitor is told they are already on the
 * list, and nothing changes. Nothing is sent to them now; the list is for the launch-day message.
 */
@Injectable()
export class WaitlistService {
  constructor(private readonly prisma: PrismaService) {}

  async join(input: JoinWaitlist): Promise<JoinWaitlistResponse> {
    const contact = parseWaitlistContact(input.contact);
    if (!contact) {
      throw new AppException(
        'VALIDATION_ERROR',
        'Enter a valid email, or a 10-digit mobile number.',
        HttpStatus.BAD_REQUEST,
      );
    }
    const where = contact.kind === 'email' ? { email: contact.value } : { phone: contact.value };
    const existing = await this.prisma.waitlistSignup.findUnique({ where, select: { id: true } });
    if (existing) return { status: 'already' };
    try {
      await this.prisma.waitlistSignup.create({
        data: {
          ...where,
          role: input.role,
          city: input.city?.trim() || null,
          source: input.source,
        },
      });
      return { status: 'joined' };
    } catch (error) {
      // Two submissions racing: the second one finds the first.
      if (isUniqueConstraintError(error)) return { status: 'already' };
      throw error;
    }
  }

  async adminView(): Promise<AdminWaitlist> {
    const [total, businesses, rows] = await Promise.all([
      this.prisma.waitlistSignup.count(),
      this.prisma.waitlistSignup.count({ where: { role: 'BUSINESS' } }),
      this.prisma.waitlistSignup.findMany({
        orderBy: { createdAt: 'desc' },
        take: ADMIN_LIST_LIMIT,
      }),
    ]);
    return {
      total,
      businesses,
      students: total - businesses,
      entries: rows.map((row) => ({
        id: row.id,
        email: row.email,
        phone: row.phone,
        role: row.role === 'BUSINESS' ? 'BUSINESS' : 'STUDENT',
        city: row.city,
        source: row.source,
        createdAt: row.createdAt.toISOString(),
      })),
    };
  }
}
