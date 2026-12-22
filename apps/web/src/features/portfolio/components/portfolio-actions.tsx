'use client';

import { COMMUNITY_REPORT_REASONS } from '@platform/contracts';
import Link from 'next/link';
import { useState } from 'react';
import { ReportDialog } from '@/components/shared/report-dialog';
import { Icon } from '@/components/ui/icon';
import { useToast } from '@/components/ui/toast';
import { ROUTES } from '@/constants/routes';
import { useSession } from '@/lib/auth/session-context';
import { portfolioService } from '@/services/portfolio.service';

const BUTTON =
  'inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors';

/** Share the link (the phone's share sheet, else copied) and "Save as PDF" (the print dialog). */
export function PortfolioActions({ name }: { name: string }) {
  const toast = useToast();

  async function share() {
    const url = window.location.href.split('#')[0]!;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${name} · Portfolio`, url });
        return;
      } catch (error) {
        // Closing the share sheet is not an error worth a message.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.show('Link copied. Paste it in your application or message.');
    } catch {
      toast.show(url, 'info');
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => window.print()}
        className={`${BUTTON} text-ink hover:bg-subtle`}
      >
        <Icon name="file" className="size-4" />
        <span>
          Save <span className="hidden sm:inline">as </span>PDF
        </span>
      </button>
      <button
        type="button"
        onClick={() => void share()}
        className={`${BUTTON} bg-primary-800 text-white hover:bg-primary-700`}
      >
        <Icon name="share" className="size-4" />
        Share
      </button>
    </div>
  );
}

/** "Report this page", for signed-in members; signed-out visitors are asked to sign in first. */
export function ReportPortfolio({ slug }: { slug: string }) {
  const { status } = useSession();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  if (status !== 'authenticated') {
    return (
      <Link
        href={`${ROUTES.signIn}?next=${encodeURIComponent(ROUTES.portfolio(slug))}`}
        className="hover:text-ink hover:underline"
      >
        Report this page
      </Link>
    );
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hover:text-ink hover:underline"
      >
        Report this page
      </button>
      <ReportDialog
        open={open}
        title="Report this portfolio"
        reasons={COMMUNITY_REPORT_REASONS}
        onClose={() => setOpen(false)}
        onSubmit={async (report) => {
          await portfolioService.report(slug, report);
          toast.show('Thanks. Our team will look at it.');
        }}
      />
    </>
  );
}
