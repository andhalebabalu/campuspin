import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/shared/skeleton';

/** Matches PlaceCard: `layout="list"` is a compact row on phones, the tall card from 640px. */
export function PlaceCardSkeleton({ layout = 'card' }: { layout?: 'card' | 'list' }) {
  const list = layout === 'list';
  return (
    <Card className={`flex overflow-hidden ${list ? 'flex-row sm:flex-col' : 'flex-col'}`}>
      <Skeleton
        className={
          list
            ? 'm-2.5 aspect-square w-24 shrink-0 rounded-lg sm:m-0 sm:aspect-[4/3] sm:w-full sm:rounded-none'
            : 'aspect-[4/3] w-full rounded-none'
        }
      />
      <div className={`flex flex-1 flex-col gap-2 ${list ? 'py-3 pr-4 pl-1 sm:p-4' : 'p-4'}`}>
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </Card>
  );
}
