import {
  adminCommunityChannelsSchema,
  adminCommunityCollegeSchema,
  adminCommunityPostSchema,
  type AdminListCommunitiesQuery,
  type AdminListCommunityPostsQuery,
} from '@platform/contracts';
import { z } from 'zod';
import { apiClient } from '@/lib/api';

const id = (value: string) => encodeURIComponent(value);

/** Staff: one community per college, its sections, and moderating its messages. */
export const adminService = {
  communities: (query: Partial<AdminListCommunitiesQuery>, signal?: AbortSignal) =>
    apiClient.get('/admin/community/colleges', {
      query: { ...query },
      schema: z.array(adminCommunityCollegeSchema),
      signal,
    }),
  communityChannels: (collegeId: string, signal?: AbortSignal) =>
    apiClient.get(`/admin/community/colleges/${id(collegeId)}/channels`, {
      schema: adminCommunityChannelsSchema,
      signal,
    }),
  communityPosts: (query: Partial<AdminListCommunityPostsQuery>, signal?: AbortSignal) =>
    apiClient.get('/admin/community/posts', {
      query: { ...query },
      schema: z.array(adminCommunityPostSchema),
      signal,
    }),
  communityPostAction: (postId: string, action: 'hide' | 'restore' | 'remove', reason?: string) =>
    apiClient.post(`/admin/community/posts/${id(postId)}/${action}`, {
      body: reason ? { reason } : {},
      schema: adminCommunityPostSchema,
    }),
};
