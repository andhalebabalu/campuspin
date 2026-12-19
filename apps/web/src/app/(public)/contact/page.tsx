import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';
import { BRAND } from '@/constants/brand';
import {
  APP_DOWNLOAD_SITE,
  CONTACT_EMAIL,
  LEGAL,
  OPERATOR,
  OPERATOR_ADDRESS,
  OPERATOR_STATUS,
} from '@/constants/legal';
import { ROUTES } from '@/constants/routes';
import { Detail, LegalPage, type LegalSection } from '@/features/legal/components/legal-page';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: `How to reach ${BRAND.name}: support, the Grievance Officer, and who runs the service.`,
};

function Card({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-xl border border-line bg-surface p-5 shadow-xs">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
        <Icon name={icon} className="size-5" />
      </span>
      <div className="flex min-w-0 flex-col gap-1 text-sm">
        <h3 className="text-base font-bold text-primary-800">{title}</h3>
        {children}
      </div>
    </div>
  );
}

function MailLink({ address }: { address: string | null }) {
  return (
    <Detail value={address}>{address ? <a href={`mailto:${address}`}>{address}</a> : null}</Detail>
  );
}

const SECTIONS: LegalSection[] = [
  {
    id: 'reach-us',
    title: 'Reach us',
    body: (
      <div className="grid gap-4 sm:grid-cols-2">
        <Card icon="mail" title="Help & support">
          <p>Questions about your account, a listing or how something works.</p>
          <p>
            <MailLink address={LEGAL.supportEmail ?? CONTACT_EMAIL} />
          </p>
        </Card>
        <Card icon="help" title="Grievance Officer">
          <p>
            Complaints, content to remove, and your personal data.{' '}
            <Link href={ROUTES.grievance}>How complaints are handled</Link>.
          </p>
          {LEGAL.grievance.name && (
            <p>
              <strong>Name:</strong> {LEGAL.grievance.name}
            </p>
          )}
          <p>
            <strong>Designation:</strong> Grievance Officer, {BRAND.name}
          </p>
          <p>
            <strong>Email:</strong> <MailLink address={LEGAL.grievance.email} />
          </p>
          {LEGAL.grievance.phone && (
            <p>
              <strong>Phone:</strong>{' '}
              <a href={`tel:${LEGAL.grievance.phone.replace(/\s+/g, '')}`}>
                {LEGAL.grievance.phone}
              </a>
            </p>
          )}
        </Card>
        <Card icon="store" title="For businesses">
          <p>
            List your mess, café, PG, shop or service for free and manage it from your dashboard.
          </p>
          <p>
            <Link href={ROUTES.registerBusiness}>Create a business account</Link>
          </p>
        </Card>
        <Card icon="pin" title="Something missing or wrong?">
          <p>Suggest a place, or tell us about wrong details on an existing one.</p>
          <p>
            <Link href={ROUTES.suggestPlace}>Suggest a place</Link>
          </p>
        </Card>
      </div>
    ),
  },
  {
    id: 'operator',
    title: 'Who runs CampusPin',
    body: (
      <>
        <p>
          {BRAND.name} is the website <strong>{APP_DOWNLOAD_SITE}</strong> and the {BRAND.name}{' '}
          Android app, which you can download only from this website.
        </p>
        <div className="rounded-xl border border-line bg-surface p-5 shadow-xs">
          <p>
            <strong>{OPERATOR}</strong>
          </p>
          <p>{OPERATOR_ADDRESS}</p>
          <p>
            Email: <MailLink address={CONTACT_EMAIL} />
          </p>
        </div>
        {OPERATOR_STATUS ? <p>{OPERATOR_STATUS}</p> : null}
        <p>
          Each business on {BRAND.name} is independent. Its own name, address and contact details
          are on its page, and orders and bookings are agreed with it directly (see the{' '}
          <Link href={ROUTES.refunds}>Refund &amp; Cancellation Policy</Link>).
        </p>
      </>
    ),
  },
  {
    id: 'response',
    title: 'When we reply',
    body: (
      <p>
        We read every message. Support questions are usually answered within 2 working days.
        Complaints sent to the Grievance Officer are acknowledged within 24 hours and resolved
        within 7 days. Urgent safety issues are handled faster; if someone is in immediate danger,
        call <strong>112</strong>.
      </p>
    ),
  },
];

export default function ContactPage() {
  return (
    <LegalPage
      current={ROUTES.contact}
      title="Contact Us"
      intro={
        <p>
          Have a question, found something wrong, or want to list your business? Here is how to
          reach {BRAND.name}.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
