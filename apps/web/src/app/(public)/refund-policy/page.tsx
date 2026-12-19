import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND } from '@/constants/brand';
import { CONTACT_EMAIL, OPERATOR } from '@/constants/legal';
import { ROUTES } from '@/constants/routes';
import { LegalPage, type LegalSection } from '@/features/legal/components/legal-page';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description: `How cancellations, refunds and payments work for orders, bookings and listings on ${BRAND.name}.`,
};

const mail = CONTACT_EMAIL ? (
  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
) : (
  <Link href={ROUTES.grievance}>our Grievance Officer</Link>
);

const SECTIONS: LegalSection[] = [
  {
    id: 'how-payments-work',
    title: 'How payments work on CampusPin',
    body: (
      <>
        <p>
          {BRAND.name} connects you with businesses around your college: messes, cafés, PGs, print
          shops, libraries, gyms and more. <strong>{OPERATOR} does not collect payment</strong> for
          orders, bookings, enquiries or service requests. You pay the business directly, for
          example in cash, by UPI or by card at the counter, and the business issues your invoice.
        </p>
        <p>
          Accounts, browsing, reviews, the community and marketplace listing credits are free.
          Nothing on {BRAND.name} charges your card or bank account.
        </p>
        <p>
          If we start offering online payment or paid features, the price, what you get, and the
          cancellation and refund terms will be shown clearly <strong>before you pay</strong>, and
          this page will be updated first.
        </p>
      </>
    ),
  },
  {
    id: 'orders',
    title: 'Food and shop orders',
    body: (
      <ul>
        <li>
          You can cancel an order from your account while the business has not yet accepted it. Once
          it is accepted or being prepared, ask the business directly; food that is already made
          usually cannot be cancelled.
        </li>
        <li>
          A business can decline or cancel an order (for example when an item is sold out). You will
          see the new status straight away. Because nothing is paid through {BRAND.name}, there is
          nothing to refund from us.
        </li>
        <li>
          If you have already paid the business for an order that was cancelled, not delivered, or
          was wrong, the business refunds you, normally in the same way you paid. Businesses on{' '}
          {BRAND.name} agree to refund promptly; tell us if one does not.
        </li>
      </ul>
    ),
  },
  {
    id: 'bookings',
    title: 'Bookings, rooms, PGs and services',
    body: (
      <ul>
        <li>
          Booking a visit, a slot, a seat or a service through {BRAND.name} reserves time with the
          business. You can cancel a booking from your account at any time before it starts; please
          cancel as early as you can, so the slot can go to someone else.
        </li>
        <li>
          Deposits, advance rent, membership fees and their refund terms (for a PG, hostel, library
          or gym, for example) are agreed between you and the business. Ask for those terms in
          writing before you pay, and keep the receipt.
        </li>
        <li>
          A service request (a repair, for example) can be cancelled from your account until the
          business starts the work. After that, any charge for work already done is agreed with the
          business.
        </li>
      </ul>
    ),
  },
  {
    id: 'marketplace',
    title: 'The student marketplace',
    body: (
      <ul>
        <li>
          Marketplace deals are between two students. {BRAND.name} does not take part in the
          payment, so we cannot refund or reverse it.
        </li>
        <li>
          Check the item before you pay, and agree on any return or exchange with the seller in the
          chat, so you both have a record.
        </li>
        <li>
          A listing credit used for a listing that an admin removes for breaking the rules is not
          returned. A listing you delete yourself does not give the credit back either.
        </li>
        <li>
          Report a seller who took payment and did not deliver, using the <strong>Report</strong>{' '}
          button on the listing or chat. We can suspend their account and, where needed, help you
          take it to the police (cybercrime helpline 1930).
        </li>
      </ul>
    ),
  },
  {
    id: 'business-plans',
    title: 'Business plans',
    body: (
      <p>
        Business accounts and listings are free today; an admin may give a business a plan with
        extra features at no charge. If paid plans are introduced, each plan will show its price,
        billing period, cancellation and refund terms before you subscribe. You will always be able
        to cancel future renewals from your dashboard or by writing to {mail}.
      </p>
    ),
  },
  {
    id: 'problems',
    title: 'If something goes wrong',
    body: (
      <>
        <ul>
          <li>Contact the business first, using the contact details on its page.</li>
          <li>
            If that does not work, write to {mail} with the order or booking details. We acknowledge
            within 48 hours and work with the business to resolve it within one month at the latest.
          </li>
          <li>
            You can also contact the National Consumer Helpline: 1915, or{' '}
            <a href="https://consumerhelpline.gov.in" target="_blank" rel="noopener noreferrer">
              consumerhelpline.gov.in
            </a>
            .
          </li>
        </ul>
        <p>
          See the <Link href={ROUTES.grievance}>Grievance Officer page</Link> for how complaints are
          handled.
        </p>
      </>
    ),
  },
];

export default function RefundPolicyPage() {
  return (
    <LegalPage
      current={ROUTES.refunds}
      title="Refund & Cancellation Policy"
      intro={
        <p>
          How cancellations, refunds and payments work for orders, bookings, services and the
          student marketplace on {BRAND.name}, as required by the Consumer Protection (E-Commerce)
          Rules, 2020.
        </p>
      }
      summary={[
        `${BRAND.name} does not take payments: you pay the business directly, and it refunds you.`,
        'Cancel an order until the business accepts it, and a booking any time before it starts.',
        'Marketplace deals are between students; agree on returns before you pay.',
        'Any future paid feature will show its price and refund terms before you pay.',
      ]}
      sections={SECTIONS}
    />
  );
}
