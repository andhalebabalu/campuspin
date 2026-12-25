import { describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../infra/database/prisma.service.js';
import type { AuditService } from '../audit/audit.service.js';
import { ReviewsService } from './reviews.service.js';

describe('ReviewsService.recent', () => {
  it('asks only for visible 4-5 star reviews with a comment, on active places, newest first', async () => {
    const findMany = vi.fn().mockResolvedValue([
      {
        id: 'r1',
        rating: 5,
        comment: 'Clean rooms and good food',
        user: { name: 'Asha Kulkarni' },
        ratings: [],
        createdAt: new Date('2026-12-01T10:00:00Z'),
        updatedAt: new Date('2026-12-01T10:00:00Z'),
        place: { id: 'p1', slug: 'sai-mess', name: 'Sai Mess' },
      },
    ]);
    const service = new ReviewsService(
      { review: { findMany } } as unknown as PrismaService,
      {} as AuditService,
    );

    const result = await service.recent({ limit: 3 });

    const args = findMany.mock.calls[0]?.[0] as {
      where: Record<string, unknown>;
      take: number;
      orderBy: unknown[];
    };
    expect(args.take).toBe(3);
    expect(args.where).toMatchObject({
      rating: { gte: 4 },
      comment: { not: null },
      place: { status: 'ACTIVE' },
    });
    expect(args.orderBy[0]).toEqual({ createdAt: 'desc' });
    expect(result).toEqual([
      expect.objectContaining({
        id: 'r1',
        authorName: 'Asha K.',
        place: { id: 'p1', slug: 'sai-mess', name: 'Sai Mess' },
      }),
    ]);
    expect(JSON.stringify(result)).not.toContain('Kulkarni');
  });
});
