import { Skeleton } from '@/components/ui'
import { cn } from '@/lib/cn'

const QR_SKELETON_LABEL = 'Building QR stream'

type QrEncodeSkeletonProps = {
  className?: string
  label?: string
}

/**
 * Draws a static QR-like finder pattern in one corner of the skeleton.
 */
const FinderCorner = ({ className }: { className?: string }) => (
  <div
    className={cn(
      'absolute size-[18%] rounded-[2px] border-[3px] border-foreground/25 p-[3%]',
      className,
    )}
  >
    <div className="size-full rounded-[1px] bg-foreground/25" />
  </div>
)

/**
 * Placeholder shown while the first QR matrix is still being encoded.
 *
 * Mimics the QR canvas footprint (square, white field, finder corners) with a
 * shimmering module grid so the send page does not feel blank after upload.
 */
export const QrEncodeSkeleton = ({
  className,
  label = QR_SKELETON_LABEL,
}: QrEncodeSkeletonProps) => {
  return (
    <div
      className={cn(
        'relative mx-auto aspect-square w-full max-w-lg overflow-hidden bg-white',
        className,
      )}
      role="status"
      aria-busy="true"
      aria-label={label}
    >
      <Skeleton className="absolute inset-[12%] rounded-none bg-black/5" />
      <div
        className="absolute inset-[12%] grid grid-cols-8 grid-rows-8 gap-[2px] opacity-40"
        aria-hidden="true"
      >
        {Array.from({ length: 64 }, (_, index) => (
          <Skeleton
            key={index}
            className="rounded-none bg-black/10"
            style={{ animationDelay: `${(index % 8) * 40}ms` }}
          />
        ))}
      </div>
      <FinderCorner className="left-[6%] top-[6%]" />
      <FinderCorner className="right-[6%] top-[6%]" />
      <FinderCorner className="bottom-[6%] left-[6%]" />
    </div>
  )
}
