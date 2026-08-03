import { useEffect, useRef, useState } from 'react'
import { CameraOff } from 'lucide-react'
import { EmptyState, Spinner } from '@/components/ui'
import { cn } from '@/lib/cn'

const CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: { ideal: 'environment' },
  },
}

const STARTING_LABEL = 'Starting camera…'
const PREVIEW_LABEL = 'Live camera preview'
const UNSUPPORTED_MESSAGE =
  'This browser does not support camera access.'
const PERMISSION_DENIED_MESSAGE =
  'Camera permission was denied. Allow access to receive files.'
const CAMERA_ERROR_MESSAGE =
  'Could not open the camera. Check that it is connected and available.'

type CameraPreviewProps = {
  className?: string
}

/**
 * Opens the device camera via `getUserMedia` and renders a live video preview.
 *
 * Stops all media tracks on unmount. Decoding is intentionally out of scope.
 */
export const CameraPreview = ({ className }: CameraPreviewProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isStarting, setIsStarting] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setIsStarting(false)
      setErrorMessage(UNSUPPORTED_MESSAGE)
      return
    }

    let stream: MediaStream | null = null
    let isCancelled = false

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS)

        if (isCancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        const video = videoRef.current
        if (!video) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        video.srcObject = stream
        await video.play()

        if (!isCancelled) {
          setIsStarting(false)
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
      }
    }

    void startCamera()

    return () => {
      isCancelled = true

      const video = videoRef.current
      if (video) {
        video.srcObject = null
      }

      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-md border border-border bg-surface aspect-video',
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
          'size-full object-cover',
          (isStarting || errorMessage) && 'invisible',
        )}
      />

      {isStarting && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          <Spinner />
          <p className="text-small text-foreground-muted">{STARTING_LABEL}</p>
        </div>
      )}

      {errorMessage && (
        <div className="absolute inset-0 flex items-center justify-center">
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
