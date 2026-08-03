import { useEffect, useRef, useState } from 'react'
import { CameraOff } from 'lucide-react'
import { EmptyState, Spinner } from '@/components/ui'
import { cn } from '@/lib/cn'

const CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: { ideal: 'environment' },
    width: { ideal: 1920 },
    height: { ideal: 1080 },
    frameRate: { ideal: 30 },
  },
}

const STARTING_LABEL = 'Starting camera…'
const PREVIEW_LABEL = 'Live camera preview'
const SCAN_HINT = 'Fill the frame with the QR code'
const UNSUPPORTED_MESSAGE =
  'This browser does not support camera access.'
const PERMISSION_DENIED_MESSAGE =
  'Camera permission was denied. Allow access to receive files.'
const CAMERA_ERROR_MESSAGE =
  'Could not open the camera. Check that it is connected and available.'

type CameraPreviewProps = {
  className?: string
  onVideoReady?: (video: HTMLVideoElement | null) => void
}

/**
 * Opens the device camera via `getUserMedia` and renders a live viewfinder.
 *
 * Requests a high-resolution rear camera when available, letterboxes the feed
 * so the scanned frame matches what the user sees, and overlays a finder to
 * keep the QR centered.
 */
export const CameraPreview = ({
  className,
  onVideoReady,
}: CameraPreviewProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const onVideoReadyRef = useRef(onVideoReady)
  const [isStarting, setIsStarting] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    onVideoReadyRef.current = onVideoReady
  }, [onVideoReady])

  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setIsStarting(false)
      setErrorMessage(UNSUPPORTED_MESSAGE)
      onVideoReadyRef.current?.(null)
      return
    }

    const video = videoRef.current
    let stream: MediaStream | null = null
    let isCancelled = false

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS)

        if (isCancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        if (!video) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        video.srcObject = stream
        await video.play()

        if (!isCancelled) {
          setIsStarting(false)
          onVideoReadyRef.current?.(video)
        }
      } catch (error) {
        if (isCancelled) {
          return
        }

        setIsStarting(false)
        setErrorMessage(
          error instanceof DOMException && error.name === 'NotAllowedError'
            ? PERMISSION_DENIED_MESSAGE
            : CAMERA_ERROR_MESSAGE,
        )
        onVideoReadyRef.current?.(null)
      }
    }

    void startCamera()

    return () => {
      isCancelled = true
      onVideoReadyRef.current?.(null)

      if (video) {
        video.srcObject = null
      }

      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  const showOverlay = !isStarting && !errorMessage

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden bg-black',
        'aspect-square min-h-[55dvh] max-h-[75dvh]',
        className,
      )}
    >
      <video
        ref={videoRef}
        muted
        playsInline
        autoPlay
        aria-label={PREVIEW_LABEL}
        className={cn(
          'size-full object-contain',
          (isStarting || errorMessage) && 'invisible',
        )}
      />

      {showOverlay && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[12%] border border-white/35"
          >
            <span className="absolute top-0 left-0 size-6 border-t-2 border-l-2 border-white" />
            <span className="absolute top-0 right-0 size-6 border-t-2 border-r-2 border-white" />
            <span className="absolute bottom-0 left-0 size-6 border-b-2 border-l-2 border-white" />
            <span className="absolute right-0 bottom-0 size-6 border-r-2 border-b-2 border-white" />
          </div>
          <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-small text-white/90">
            {SCAN_HINT}
          </p>
        </>
      )}

      {isStarting && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface">
          <Spinner />
          <p className="text-small text-foreground-muted">{STARTING_LABEL}</p>
        </div>
      )}

      {errorMessage && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface">
          <EmptyState
            size="sm"
            icon={CameraOff}
            title="Camera unavailable"
            description={errorMessage}
          />
        </div>
      )}
    </div>
  )
}
