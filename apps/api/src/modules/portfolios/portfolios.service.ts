import { HttpStatus, Injectable } from '@nestjs/common';
import type {
  CommunityReportRequest,
  MyPortfolio,
  PortfolioSlugCheck,
  PublicPortfolio,
  ReportReceipt,
  SavePortfolio,
} from '@platform/contracts';
import { AppException } from '../../common/http/app-exception.js';
import type { ClientContext } from '../../common/http/request-client.decorator.js';
import { PrismaService } from '../../infra/database/prisma.service.js';
import { isUniqueConstraintError } from '../../infra/database/prisma-errors.js';
import { ReportsService } from '../safety/reports.service.js';
import { studentBadge } from '../students/student-rules.js';
import {
  draftPortfolio,
  numberedSlug,
  readSections,
  slugFromName,
  type PortfolioSections,
} from './portfolio-rules.js';

type PortfolioRow = NonNullable<
  Awaited<ReturnType<PrismaService['studentPortfolio']['findUnique']>>
>;

/**
 * Student portfolios: each student has at most one, edited as a whole and public at `/p/<slug>`
 * only while published and while the account is active (a suspended member's page disappears).
 */
@Injectable()
export class PortfoliosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reports: ReportsService,
  ) {}

  async mine(userId: string): Promise<MyPortfolio> {
    const row = await this.prisma.studentPortfolio.findUnique({ where: { userId } });
    if (row) return this.toMine(row);
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { name: true },
    });
    return draftPortfolio(await this.freeSlug(slugFromName(user.name)));
  }

  async save(userId: string, dto: SavePortfolio): Promise<MyPortfolio> {
    if (!(await this.isFree(dto.slug, userId))) throw this.slugTaken();
    const existing = await this.prisma.studentPortfolio.findUnique({
      where: { userId },
      select: { publishedAt: true },
    });
    const sections: PortfolioSections = {
      skills: dto.skills,
      links: dto.links,
      projects: dto.projects,
      experience: dto.experience,
      education: dto.education,
      achievements: dto.achievements,
    };
    const fields = {
      slug: dto.slug,
      published: dto.published,
      headline: dto.headline,
      about: dto.about,
      location: dto.location,
      contactEmail: dto.contactEmail,
      contactPhone: dto.contactPhone,
      sections,
      // The first time it goes public; kept when it is hidden and published again.
      publishedAt: existing?.publishedAt ?? (dto.published ? new Date() : null),
    };
    try {
      const row = await this.prisma.studentPortfolio.upsert({
        where: { userId },
        create: { userId, ...fields },
        update: fields,
      });
      return this.toMine(row);
    } catch (error) {
      // Another student took the link between the check and the save.
      if (isUniqueConstraintError(error)) throw this.slugTaken();
      throw error;
    }
  }

  async checkSlug(slug: string, userId: string): Promise<PortfolioSlugCheck> {
    return { slug, available: await this.isFree(slug, userId) };
  }

  async publicBySlug(slug: string): Promise<PublicPortfolio> {
    const row = await this.prisma.studentPortfolio.findUnique({
      where: { slug },
      include: {
        user: {
          select: {
            name: true,
            avatarUrl: true,
            status: true,
            course: true,
            year: true,
            studentVerifiedUntil: true,
            verifiedCollege: { select: { id: true, slug: true, name: true } },
          },
        },
      },
    });
    if (!row || !row.published || row.user.status !== 'ACTIVE') {
      throw AppException.notFound('Portfolio not found.');
    }
    const badge = studentBadge(row.user);
    return {
      slug: row.slug,
      name: row.user.name,
      avatarUrl: row.user.avatarUrl,
      verifiedCollege: badge.college
        ? { name: badge.college.name, slug: badge.college.slug }
        : null,
      course: row.user.course,
      year: row.user.year,
      headline: row.headline,
      about: row.about,
      location: row.location,
      contactEmail: row.contactEmail,
      contactPhone: row.contactPhone,
      ...readSections(row.sections),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  /** A signed-in member reports a published portfolio; staff see it with the member reports. */
  async report(
    slug: string,
    reporterId: string,
    dto: CommunityReportRequest,
    client: ClientContext,
  ): Promise<ReportReceipt> {
    const row = await this.prisma.studentPortfolio.findUnique({
      where: { slug },
      select: { userId: true, published: true },
    });
    if (!row || !row.published) throw AppException.notFound('Portfolio not found.');
    if (row.userId === reporterId) {
      throw new AppException(
        'VALIDATION_ERROR',
        'You cannot report your own page.',
        HttpStatus.BAD_REQUEST,
      );
    }
    const note = `Portfolio /p/${slug}`;
    return this.reports.create(
      {
        reporterId,
        targetType: 'USER',
        targetId: row.userId,
        reason: dto.reason,
        description: dto.description ? `${note}: ${dto.description}` : note,
      },
      client,
    );
  }

  // ── Helpers ────────────────────────────────────────────────────────────────────────────────────

  private async isFree(slug: string, userId: string): Promise<boolean> {
    const owner = await this.prisma.studentPortfolio.findUnique({
      where: { slug },
      select: { userId: true },
    });
    return !owner || owner.userId === userId;
  }

  /** `base` if nobody has it, else `base-<number>`: the suggestion for a first portfolio. */
  private async freeSlug(base: string): Promise<string> {
    const candidates = [
      base,
      ...Array.from({ length: 6 }, () => numberedSlug(base, 100 + Math.floor(Math.random() * 900))),
    ];
    const taken = new Set(
      (
        await this.prisma.studentPortfolio.findMany({
          where: { slug: { in: candidates } },
          select: { slug: true },
        })
      ).map((row) => row.slug),
    );
    return candidates.find((slug) => !taken.has(slug)) ?? numberedSlug(base, Date.now() % 100_000);
  }

  private slugTaken(): AppException {
    return new AppException('CONFLICT', 'Someone already uses this link.', HttpStatus.CONFLICT, {
      fields: { slug: ['Someone already uses this link. Try another.'] },
    });
  }

  private toMine(row: PortfolioRow): MyPortfolio {
    return {
      slug: row.slug,
      published: row.published,
      saved: true,
      updatedAt: row.updatedAt.toISOString(),
      headline: row.headline,
      about: row.about,
      location: row.location,
      contactEmail: row.contactEmail,
      contactPhone: row.contactPhone,
      ...readSections(row.sections),
    };
  }
}
