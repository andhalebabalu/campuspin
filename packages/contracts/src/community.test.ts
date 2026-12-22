import { describe, expect, it } from 'vitest';
import { createCommunityPostSchema } from './community.js';

const base = { category: 'DISCUSSION' as const };
const photo = 'https://api.campuspin.online/uploads/0195d8a2-0000-7000-8000-000000000000.jpg';

describe('createCommunityPostSchema', () => {
  it('takes a text message, a photo-only message, or both', () => {
    expect(createCommunityPostSchema.safeParse({ ...base, body: 'Hello' }).success).toBe(true);
    expect(createCommunityPostSchema.safeParse({ ...base, imageUrl: photo }).success).toBe(true);
    expect(
      createCommunityPostSchema.safeParse({ ...base, body: 'Look', imageUrl: photo }).success,
    ).toBe(true);
  });

  it('refuses a message with neither text nor a photo', () => {
    const result = createCommunityPostSchema.safeParse({ ...base, body: '   ' });
    expect(result.success).toBe(false);
    const empty = createCommunityPostSchema.safeParse(base);
    expect(empty.error?.issues[0]).toMatchObject({
      path: ['body'],
      message: 'Write a message or add a photo',
    });
  });

  it('only takes web links as a photo', () => {
    const result = createCommunityPostSchema.safeParse({
      ...base,
      imageUrl: 'javascript:alert(1)',
    });
    expect(result.success).toBe(false);
  });
});
