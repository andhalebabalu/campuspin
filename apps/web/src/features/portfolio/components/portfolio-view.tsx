import type { PublicPortfolio } from '@platform/contracts';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';
import { Logo } from '@/components/ui/logo';
import { UserAvatar } from '@/components/ui/user-avatar';
import { BRAND } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import { env } from '@/lib/env';
import { PortfolioActions, ReportPortfolio } from './portfolio-actions';

const ORDINAL = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'];

/** "github.com/priya" from "https://www.github.com/priya/": what a link shows besides its name. */
function shortUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
}

function linkIcon(url: string): IconName {
  if (/instagram\.com/i.test(url)) return 'instagram';
  if (/wa\.me|whatsapp\.com/i.test(url)) return 'whatsapp';
  return 'link';
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 print:break-inside-avoid">
      <h2 className="flex items-center gap-3 font-display text-xs font-bold tracking-[0.18em] text-primary-700 uppercase">
        {title}
        <span aria-hidden className="h-px flex-1 bg-line" />
      </h2>
      {children}
    </section>
  );
}

/**
 * A student's published portfolio: a one-page CV that reads well on a phone, on a laptop and on
 * paper (the print styles make "Save as PDF" a clean A4 page without the buttons).
 */
export function PortfolioView({ portfolio }: { portfolio: PublicPortfolio }) {
  const p = portfolio;
  const study = [p.course, p.year ? `${ORDINAL[p.year] ?? `${p.year}th`} year` : null]
    .filter(Boolean)
    .join(' · ');
  const hasSide = p.skills.length > 0 || p.education.length > 0 || p.achievements.length > 0;
  const updated = new Date(p.updatedAt).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="flex min-h-dvh flex-col bg-[#f3f5f9] print:bg-white">
      <header className="sticky top-0 z-20 border-b border-line/70 bg-white/85 backdrop-blur print:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href={ROUTES.home} aria-label={`${BRAND.name} home`}>
            <Logo className="h-6" decorative />
          </Link>
          <PortfolioActions name={p.name} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-3 py-6 sm:px-6 sm:py-10 print:max-w-none print:p-0">
        <article className="overflow-hidden rounded-[28px] bg-white shadow-[0_24px_60px_-28px_rgb(11_74_40/0.35)] ring-1 ring-line/80 print:rounded-none print:shadow-none print:ring-0">
          {/* Cover band */}
          <div
            aria-hidden
            className="relative h-28 overflow-hidden bg-gradient-to-br from-primary-900 via-primary-700 to-[#1d6b4f] sm:h-36 print:h-16"
          >
            <div className="absolute -top-16 -right-10 size-64 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-accent-400/25 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(255_255_255/0.14)_1px,transparent_0)] [background-size:18px_18px]" />
          </div>

          {/* Who */}
          <div className="relative px-5 pb-8 sm:px-10">
            <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between print:mt-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6 print:items-center">
                <div className="w-fit rounded-full bg-white p-1.5 shadow-md print:shadow-none">
                  <UserAvatar
                    name={p.name}
                    url={p.avatarUrl}
                    className="size-24 text-3xl sm:size-28 sm:text-4xl"
                  />
                </div>
                {/* Below the cover band: the photo overlaps it, the name never does. */}
                <div className="flex min-w-0 flex-col gap-1 sm:pt-[4.5rem] print:pt-0">
                  <h1 className="font-display text-3xl leading-tight font-extrabold tracking-tight text-ink sm:text-4xl">
                    {p.name}
                  </h1>
                  {p.headline && <p className="text-base text-body sm:text-lg">{p.headline}</p>}
                </div>
              </div>
            </div>

            <ul className="mt-5 flex flex-wrap gap-2 text-sm">
              {p.verifiedCollege && (
                <li className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 font-medium text-accent-700 ring-1 ring-accent-600/20">
                  <Icon name="userCheck" className="size-4" />
                  Verified student · {p.verifiedCollege.name}
                </li>
              )}
              {study && (
                <li className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-3 py-1 text-ink">
                  <Icon name="graduation" className="size-4 text-muted" />
                  {study}
                </li>
              )}
              {p.location && (
                <li className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-3 py-1 text-ink">
                  <Icon name="pin" className="size-4 text-muted" />
                  {p.location}
                </li>
              )}
            </ul>

            {(p.contactEmail || p.contactPhone || p.links.length > 0) && (
              <div className="mt-5 flex flex-wrap gap-2">
                {p.contactEmail && (
                  <a
                    href={`mailto:${p.contactEmail}`}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-primary-800 px-4 text-sm font-semibold text-white hover:bg-primary-700 print:h-auto print:bg-transparent print:p-0 print:text-ink"
                  >
                    <Icon name="mail" className="size-4" />
                    {p.contactEmail}
                  </a>
                )}
                {p.contactPhone && (
                  <a
                    href={`tel:${p.contactPhone.replace(/[^\d+]/g, '')}`}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-control px-4 text-sm font-semibold text-ink hover:bg-subtle print:h-auto print:border-0 print:p-0"
                  >
                    <Icon name="phone" className="size-4" />
                    {p.contactPhone}
                  </a>
                )}
                {p.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow ugc"
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-control px-4 text-sm font-semibold text-ink hover:bg-subtle print:h-auto print:border-0 print:p-0"
                  >
                    <Icon name={linkIcon(link.url)} className="size-4 text-muted" />
                    {link.label}
                    <span className="hidden font-normal text-muted print:inline">
                      {shortUrl(link.url)}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* What */}
          <div
            className={`grid gap-10 border-t border-line px-5 py-8 sm:px-10 sm:py-10 ${
              hasSide
                ? 'lg:grid-cols-[minmax(0,1fr)_17rem] print:grid-cols-[minmax(0,1fr)_14rem]'
                : ''
            }`}
          >
            <div className="flex min-w-0 flex-col gap-10">
              {p.about && (
                <Section title="About">
                  <p className="text-[15px] leading-relaxed whitespace-pre-line text-body">
                    {p.about}
                  </p>
                </Section>
              )}

              {p.experience.length > 0 && (
                <Section title="Experience">
                  <ol className="flex flex-col gap-6 border-l-2 border-primary-100 pl-5">
                    {p.experience.map((item, index) => (
                      <li key={index} className="relative print:break-inside-avoid">
                        <span
                          aria-hidden
                          className="absolute top-1.5 -left-[27px] size-3 rounded-full bg-primary-700 ring-4 ring-white"
                        />
                        <p className="font-display text-base font-bold text-ink">{item.role}</p>
                        <p className="text-sm text-body">
                          {item.organisation}
                          {item.period && <span className="text-muted"> · {item.period}</span>}
                        </p>
                        {item.summary && (
                          <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-body">
                            {item.summary}
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                </Section>
              )}

              {p.projects.length > 0 && (
                <Section title="Projects">
                  <div className="grid gap-4 sm:grid-cols-2 print:grid-cols-2">
                    {p.projects.map((project, index) => (
                      <div
                        key={index}
                        className="flex flex-col gap-2 rounded-2xl border border-line bg-gradient-to-b from-white to-primary-50/40 p-4 print:break-inside-avoid print:bg-none"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display text-base font-bold text-ink">
                            {project.title}
                          </p>
                          {project.url && (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer nofollow ugc"
                              aria-label={`Open ${project.title}`}
                              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-primary-700 hover:bg-primary-50 print:hidden"
                            >
                              <Icon name="external" className="size-4" />
                            </a>
                          )}
                        </div>
                        {project.summary && (
                          <p className="text-sm leading-relaxed whitespace-pre-line text-body">
                            {project.summary}
                          </p>
                        )}
                        {project.url && (
                          <p className="hidden text-xs text-muted print:block">
                            {shortUrl(project.url)}
                          </p>
                        )}
                        {project.tools.length > 0 && (
                          <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
                            {project.tools.map((tool) => (
                              <li
                                key={tool}
                                className="rounded-md bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700"
                              >
                                {tool}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {!p.about && p.experience.length === 0 && p.projects.length === 0 && !hasSide && (
                <p className="text-sm text-muted">{p.name} has not added more details yet.</p>
              )}
            </div>

            {hasSide && (
              <aside className="flex flex-col gap-10">
                {p.skills.length > 0 && (
                  <Section title="Skills">
                    <ul className="flex flex-wrap gap-2">
                      {p.skills.map((skill) => (
                        <li
                          key={skill}
                          className="rounded-full border border-primary-200 bg-primary-50/60 px-3 py-1 text-sm font-medium text-primary-800"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </Section>
                )}

                {p.education.length > 0 && (
                  <Section title="Education">
                    <ul className="flex flex-col gap-4">
                      {p.education.map((item, index) => (
                        <li key={index} className="flex gap-3 print:break-inside-avoid">
                          <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                            <Icon name="graduation" className="size-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-ink">{item.institution}</p>
                            {item.qualification && (
                              <p className="text-sm text-body">{item.qualification}</p>
                            )}
                            {(item.period || item.score) && (
                              <p className="text-xs text-muted">
                                {[item.period, item.score].filter(Boolean).join(' · ')}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </Section>
                )}

                {p.achievements.length > 0 && (
                  <Section title="Achievements">
                    <ul className="flex flex-col gap-3">
                      {p.achievements.map((item, index) => (
                        <li key={index} className="flex gap-2.5 print:break-inside-avoid">
                          <Icon
                            name="sparkles"
                            className="mt-0.5 size-4 shrink-0 text-accent-600"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink">{item.title}</p>
                            {item.detail && <p className="text-xs text-muted">{item.detail}</p>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </Section>
                )}
              </aside>
            )}
          </div>
        </article>

        <footer className="mt-6 flex flex-col items-center gap-2 px-2 text-center text-xs text-muted sm:flex-row sm:justify-between sm:text-left print:hidden">
          <p>
            Updated {updated} ·{' '}
            <Link
              href={ROUTES.mePortfolio}
              className="font-semibold text-primary-700 hover:underline"
            >
              Make your own portfolio on {BRAND.name}
            </Link>
          </p>
          <ReportPortfolio slug={p.slug} />
        </footer>
        <p className="hidden pt-6 text-center text-[10px] text-muted print:block">
          {BRAND.name} portfolio ·{' '}
          {`${env.NEXT_PUBLIC_SITE_URL.replace(/^https?:\/\//, '')}/p/${p.slug}`}
        </p>
      </main>
    </div>
  );
}
