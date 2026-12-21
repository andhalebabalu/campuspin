import { COVERAGE } from '@/constants/brand';
import { Container, Eyebrow } from '@/features/landing/components/primitives';
import { WaitlistForm } from '@/features/site-access/components/waitlist-form';

/**
 * The closing band of the home page: early access for the first students. A real signup (the
 * launch waitlist), not a mailing-list promise: see Admin → Site access for the list.
 */
export function EarlyAccessSection() {
  return (
    <section aria-labelledby="early-title" className="section-y bg-ink text-white">
      <Container className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div data-reveal className="flex flex-col gap-4">
          <Eyebrow dark>Early access</Eyebrow>
          <h2
            id="early-title"
            className="text-3xl leading-[1.15] font-extrabold tracking-tight !text-white sm:text-4xl lg:text-[2.75rem]"
          >
            Be one of the first 500 students on CampusPin.
          </h2>
          <p className="measure text-base leading-relaxed text-primary-100 sm:text-lg">
            Opening 1 January 2027 across {COVERAGE}. Leave your email or mobile number and we’ll
            tell you the moment it opens. One message, no spam.
          </p>
        </div>
        <div data-reveal className="w-full max-w-lg lg:justify-self-end">
          <WaitlistForm source="home" showRole dark submitLabel="Join waitlist" />
        </div>
      </Container>
    </section>
  );
}
