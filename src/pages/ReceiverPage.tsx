import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { CameraPreview } from '@/components/receiver/CameraPreview'
import { Button } from '@/components/ui'
import { useQrScan } from '@/hooks/useQrScan'
import { ICON_SIZES } from '@/lib/icons'

const PAGE_TITLE = 'Receive a file'
const PAGE_DESCRIPTION =
  'Point the camera at the sending screen to decode the QR stream.'
const BACK_HOME_LABEL = 'Back'
const WAITING_LABEL = 'Waiting for QR frames…'
const LAST_FRAME_LABEL = 'Last frame'
const UNIQUE_FRAMES_LABEL = 'Unique frames'

/**
 * Receiver entry point: open the camera, continuously decode QR frames, and
 * surface the latest unique frame index from the optical stream.
 */
export const ReceiverPage = () => {
  const [video, setVideo] = useState<HTMLVideoElement | null>(null)
  const { lastFrameIndex, lastTotalFrames, uniqueCount } = useQrScan({
    video,
    enabled: video !== null,
  })

  const handleVideoReady = useCallback((nextVideo: HTMLVideoElement | null) => {
    setVideo(nextVideo)
  }, [])

  const hasDecodedFrame =
    lastFrameIndex !== null && lastTotalFrames !== null
  const displayFrameNumber = hasDecodedFrame ? lastFrameIndex + 1 : null

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-6 px-6 py-10">
      <div className="flex flex-col gap-3">
        <Button asChild variant="ghost" size="sm" className="w-fit">
          <Link to="/">
            <ArrowLeft
              size={ICON_SIZES.sm}
              aria-hidden="true"
              className="shrink-0"
            />
            {BACK_HOME_LABEL}
          </Link>
        </Button>

        <div className="flex flex-col gap-1">
          <h1 className="text-title text-foreground">{PAGE_TITLE}</h1>
          <p className="text-small text-foreground-muted">{PAGE_DESCRIPTION}</p>
        </div>
      </div>

      <CameraPreview onVideoReady={handleVideoReady} />

      <div className="flex flex-col gap-2 text-small">
        <p
          className="text-mono text-foreground"
          aria-live="polite"
        >
          {hasDecodedFrame
            ? `${LAST_FRAME_LABEL}: Frame ${displayFrameNumber} / ${lastTotalFrames}`
            : WAITING_LABEL}
        </p>
        <p className="text-mono text-foreground-muted">
          {UNIQUE_FRAMES_LABEL}: {uniqueCount.toLocaleString()}
        </p>
      </div>
    </main>
  )
}
