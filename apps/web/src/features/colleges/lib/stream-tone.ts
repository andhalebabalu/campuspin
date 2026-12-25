import type { CollegeStream } from '@platform/contracts';
import type { IconTone } from '@/features/landing/components/icon-3d';

/** The colour of each stream's 3D icon on the Colleges page (always next to its name). */
export const STREAM_TONE: Readonly<Record<CollegeStream, IconTone>> = {
  engineering: 'blue',
  pharmacy: 'green',
  'arts-science-commerce': 'violet',
  computer: 'teal',
  management: 'pink',
  education: 'orange',
  law: 'amber',
  other: 'green',
};

/** 'r g b' of each tone, for soft washes behind an icon. */
export const TONE_RGB: Readonly<Record<IconTone, string>> = {
  green: '20 149 63',
  blue: '37 99 235',
  orange: '242 104 26',
  violet: '116 68 224',
  pink: '222 47 125',
  amber: '242 154 11',
  teal: '13 148 136',
};
