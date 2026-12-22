import Link from 'next/link';
import { COVERAGE } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import { Container, Eyebrow } from '@/features/landing/components/primitives';
import { WaitlistForm } from '@/features/site-access/components/waitlist-form';

/**
 * The closing band of the home page. Before launch: early access for the first students, a real
 * signup (the launch waitlist, see Admin → Site access). After launch: create an account.
 */
export function EarlyAccessSection() {
  return (
    <section
      aria-labelledby="early-title"
      className="section-y relative isolate overflow-hidden bg-ink text-white"
    >
      {/* Stock photo (CREDITS.md) under a navy wash: the text always reads on solid colour. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- static stock photo with an 800 px copy */}
      <img
        src="/images/life/friends-outdoors-800.jpg"
        srcSet="/images/life/friends-outdoors-800.jpg 800w, /images/life/friends-outdoors.jpg 1600w"
        sizes="100vw"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-20 size-full object-cover object-[70%_40%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/92 to-ink/82"
      />
      <Container className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div data-reveal className="prelaunch-only flex flex-col gap-4">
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
        <div data-reveal className="prelaunch-only w-full max-w-lg lg:justify-self-end">
          <WaitlistForm source="home" showRole dark submitLabel="Join waitlist" />
        </div>

        {/* After launch: the same band asks for an account instead. */}
        <div data-reveal className="launched-only flex flex-col gap-4">
          <Eyebrow dark>Get started</Eyebrow>
          <h2 className="text-3xl leading-[1.15] font-extrabold tracking-tight !text-white sm:text-4xl lg:text-[2.75rem]">
            Your campus, sorted in a minute.
          </h2>
          <p className="measure text-base leading-relaxed text-primary-100 sm:text-lg">
            Free for students across {COVERAGE}. Pick your college and see what is around it.
          </p>
        </div>
        <div data-reveal className="launched-only flex flex-wrap gap-3 lg:justify-self-end">
          <Link href={ROUTES.registerStudent} data-magnetic className="btn-primary">
            Create your free account
          </Link>
          <Link href={ROUTES.search} className="btn-on-dark">
            Explore places
          </Link>
        </div>
      </Container>
    </section>
  );
}
