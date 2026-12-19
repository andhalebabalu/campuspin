import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND } from '@/constants/brand';
import { CONTACT_EMAIL } from '@/constants/legal';
import { ROUTES } from '@/constants/routes';
import { LegalPage, type LegalSection } from '@/features/legal/components/legal-page';

export const metadata: Metadata = {
  title: 'Community Guidelines',
  description: `What you can and cannot post on ${BRAND.name}: reviews, community posts, chats and marketplace listings.`,
};

const mail = CONTACT_EMAIL ? (
  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
) : (
  <Link href={ROUTES.grievance}>our Grievance Officer</Link>
);

const SECTIONS: LegalSection[] = [
  {
    id: 'spirit',
    title: 'Be the classmate you would want',
    body: (
      <>
        <p>
          {BRAND.name} works because students and local businesses trust what they read here. These
          guidelines apply to everything you post or send: reviews and ratings, community posts and
          comments, college chats, marketplace listings and messages, photos, and places you
          suggest. They are part of our <Link href={ROUTES.terms}>Terms &amp; Conditions</Link>.
        </p>
        <ul>
          <li>Be respectful, even when you disagree. Criticise ideas and services, not people.</li>
          <li>Post only what is true and what you have the right to share.</li>
          <li>Keep other people&rsquo;s personal details private.</li>
          <li>Help keep your campus safe: report what looks wrong.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'not-allowed',
    title: 'Content that is never allowed',
    body: (
      <>
        <p>
          As required by Rule 3(1)(b) of the Information Technology (Intermediary Guidelines and
          Digital Media Ethics Code) Rules, 2021, you must not post, upload, share or send anything
          that:
        </p>
        <ul>
          <li>belongs to someone else and you have no right to share;</li>
          <li>
            is obscene, pornographic or paedophilic, or invades anyone&rsquo;s privacy, including
            bodily privacy;
          </li>
          <li>
            insults or harasses anyone on the basis of gender, or is racially, ethnically, casteist,
            communally or otherwise objectionable or hateful;
          </li>
          <li>encourages money laundering or gambling;</li>
          <li>is harmful to children;</li>
          <li>infringes a patent, trademark, copyright or other proprietary right;</li>
          <li>
            deceives or misleads about where a message comes from, or knowingly spreads false or
            misleading information;
          </li>
          <li>impersonates another person, college, business or official;</li>
          <li>
            threatens the unity, integrity, defence, security or sovereignty of India, friendly
            relations with other countries or public order, incites an offence, or prevents the
            investigation of one;
          </li>
          <li>
            contains a virus or any code meant to damage or interfere with a device or system;
          </li>
          <li>
            promotes an online game that is not permitted under Indian law, or its advertisements;
          </li>
          <li>breaks any other law in force in India.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'campus-rules',
    title: 'Campus rules',
    body: (
      <ul>
        <li>
          <strong>No bullying, ragging or threats.</strong> Ragging is a punishable offence. If you
          are being ragged, also contact the national Anti-Ragging Helpline: 1800-180-5522.
        </li>
        <li>
          <strong>No sharing of other people&rsquo;s personal data</strong>: phone numbers,
          addresses, ID cards, marks or photos of someone without their consent.
        </li>
        <li>
          <strong>No exam malpractice</strong>: leaked papers, answers or offers to sit an exam for
          someone.
        </li>
        <li>
          <strong>No spam</strong>: repeated posts, chain messages, referral codes or unrelated
          promotions in community chats.
        </li>
      </ul>
    ),
  },
  {
    id: 'reviews',
    title: 'Honest reviews',
    body: (
      <ul>
        <li>Review only places you have actually used, based on your own experience.</li>
        <li>
          Do not post a review in exchange for money, a discount, free food or any other reward, and
          do not review your own business or a competitor&rsquo;s.
        </li>
        <li>
          Owners may reply to reviews but may not pressure anyone to change or remove one. Report a
          review you believe is fake; do not answer it with another.
        </li>
        <li>
          We may remove reviews that are fake, paid, abusive or about something other than the
          place.
        </li>
      </ul>
    ),
  },
  {
    id: 'marketplace',
    title: 'Marketplace listings',
    body: (
      <>
        <p>
          List only things you own and may lawfully sell, with honest photos and descriptions. Not
          allowed:
        </p>
        <ul>
          <li>weapons, explosives, drugs, alcohol, tobacco and vapes, and medicines;</li>
          <li>stolen, counterfeit or pirated goods, including copied textbooks or software;</li>
          <li>exam papers, answer sheets, assignments written for sale, or fake documents;</li>
          <li>animals, personal data, accounts, SIM cards or ID cards;</li>
          <li>anything else that is illegal to sell in India.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'ai-content',
    title: 'AI-generated and edited images',
    body: (
      <ul>
        <li>
          If a photo or video you post was created or substantially changed with AI, say so in the
          post.
        </li>
        <li>
          Never post AI-generated or morphed content that shows a real person in a sexual or
          intimate way, puts words in their mouth, or makes it look like they did something they did
          not. This is treated as the most serious kind of violation.
        </li>
      </ul>
    ),
  },
  {
    id: 'reporting',
    title: 'Reporting a problem',
    body: (
      <>
        <p>
          Use the <strong>Report</strong> button on a review, post, comment, listing, member or
          chat. Reports are private: the person you report is not told who reported them. For
          anything else, or if you are in a hurry, write to {mail}. See the{' '}
          <Link href={ROUTES.grievance}>Grievance Officer page</Link> for response times, including
          removal of intimate images within 2 hours.
        </p>
        <p>
          If someone is in immediate danger, call <strong>112</strong>. For online fraud or
          cybercrime, call <strong>1930</strong> or report it at{' '}
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">
            cybercrime.gov.in
          </a>
          . Women in distress can call <strong>181</strong>, and children can reach Childline on{' '}
          <strong>1098</strong>.
        </p>
      </>
    ),
  },
  {
    id: 'enforcement',
    title: 'What happens if the rules are broken',
    body: (
      <>
        <p>Depending on how serious it is, and whether it has happened before, we may:</p>
        <ul>
          <li>remove or hide the content;</li>
          <li>warn you;</li>
          <li>suspend your account for a while, or close it.</li>
        </ul>
        <p>
          Breaking these rules can also be an offence under Indian law, including the Information
          Technology Act, 2000, the Bharatiya Nyaya Sanhita, 2023 and the Protection of Children
          from Sexual Offences Act, 2012. Where the law requires it, we report offences to the
          authorities, keep the relevant records, and share information with them when lawfully
          asked.
        </p>
        <p>
          If you think we got it wrong, write to {mail} within 30 days and we will look at it again.
          You can also appeal to the Government&rsquo;s Grievance Appellate Committee (see the{' '}
          <Link href={ROUTES.grievance}>Grievance Officer page</Link>).
        </p>
      </>
    ),
  },
];

export default function CommunityGuidelinesPage() {
  return (
    <LegalPage
      current={ROUTES.communityGuidelines}
      title="Community Guidelines"
      intro={
        <p>
          The rules for everything you post or send on {BRAND.name}, so the community, the
          marketplace and the reviews stay useful and safe for every student.
        </p>
      }
      summary={[
        'Be respectful, honest and keep other people’s personal details private.',
        'No harassment, ragging, hate, sexual content, impersonation or misinformation.',
        'Review only places you have used, and never for a reward.',
        'Label AI-generated images; morphed images of real people are never allowed.',
        'Use the Report button; serious harm can lead to account closure and police action.',
      ]}
      sections={SECTIONS}
    />
  );
}
