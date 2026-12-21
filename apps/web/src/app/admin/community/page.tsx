import { COMMUNITY_CATEGORIES, type CommunityCategory, uuidSchema } from '@platform/contracts';
import type { Metadata } from 'next';
import { CommunityModerationScreen } from '@/features/admin/components/community-moderation-screen';
import type { AdminSearchParams } from '@/features/admin/lib/params';

export const metadata: Metadata = { title: 'Community moderation' };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** `?college=` opens one college's community, `&c=` one of its sections. */
export default async function AdminCommunityPage({
  searchParams,
}: {
  searchParams: AdminSearchParams;
}) {
  const params = await searchParams;
  const college = uuidSchema.safeParse(one(params.college));
  const section = one(params.c);
  const category = COMMUNITY_CATEGORIES.includes(section as CommunityCategory)
    ? (section as CommunityCategory)
    : null;
  const collegeId = college.success ? college.data : null;
  return (
    <CommunityModerationScreen
      collegeId={collegeId}
      category={collegeId ? category : null}
      initialReported={one(params.reported) === 'true'}
    />
  );
}
