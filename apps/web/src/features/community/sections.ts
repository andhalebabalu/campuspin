import type { CommunityCategory } from '@platform/contracts';

/** The one-line purpose of each chat section of a college community (students and admin). */
export const SECTION_HINTS: Record<CommunityCategory, string> = {
  DISCUSSION: 'Talk about anything on campus',
  QUESTION: 'Ask your classmates',
  ANNOUNCEMENT: 'Important updates for everyone',
  EVENT: 'Fests, workshops, meetups',
  STUDY: 'Notes, doubts, study groups',
  JOB: 'Internships and part-time work',
  LOST_FOUND: 'Lost something? Found something?',
  STUDENT_UPDATE: 'Share what you are up to',
};
