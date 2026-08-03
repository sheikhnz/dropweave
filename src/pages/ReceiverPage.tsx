import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Download } from 'lucide-react'
import { CameraPreview } from '@/components/receiver/CameraPreview'
import { Button, Progress } from '@/components/ui'
import {
  useQrScan,
  type ChecksumStatus,
  type ReconstructedTransfer,
} from '@/hooks/useQrScan'
import { formatBytes } from '@/lib/formatBytes'
import { ICON_SIZES } from '@/lib/icons'

const PAGE_TITLE = 'Receive a file'
const PAGE_DESCRIPTION =
  'Point the camera at the sending screen to decode the QR stream.'
const BACK_HOME_LABEL = 'Back'
const WAITING_LABEL = 'Waiting for QR frames…'
const LAST_FRAME_LABEL = 'Last frame'
const RECEIVED_FRAMES_LABEL = 'Received frames'
const MISSING_FRAMES_LABEL = 'Missing frames'
const CHECKSUM_LABEL = 'Checksum'
const DOWNLOAD_LABEL = 'Download file'
const FILENAME_LABEL = 'Filename'
const SIZE_LABEL = 'Size'
const SHA256_LABEL = 'SHA-256'

const CHECKSUM_STATUS_LABELS: Record<ChecksumStatus, string> = {
  waiting: 'Waiting for frames',
  incomplete: 'Collecting frames',
  verifying: 'Verifying SHA-256…',
  verified: 'Verified',
  failed: 'Failed',
}

/**
 * Triggers a browser download for the reconstructed, checksum-verified file.
 */
const downloadTransfer = (transfer: ReconstructedTransfer) => {
  const bytes = new Uint8Array(transfer.bytes.byteLength)
  bytes.set(transfer.bytes)
  const blob = new Blob([bytes], {
    type: 'application/octet-stream',
  })
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = transfer.fileName
  anchor.rel = 'noopener'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(objectUrl)
}

/**
 * Receiver entry point: open the camera, collect QR chunks by index, reconstruct
 * the original file, verify SHA-256, and offer a download when intact.
 */
export const ReceiverPage = () => {
  const [video, setVideo] = useState<HTMLVideoElement | null>(null)
  const {
    lastFrameIndex,
    totalFrames,
    receivedCount,
    missingIndices,
    missingPreview,
    checksumStatus,
    transfer,
    errorMessage,
  } = useQrScan({
    video,
    enabled: video !== null,
  })

  const handleVideoReady = useCallback((nextVideo: HTMLVideoElement | null) => {
    setVideo(nextVideo)
  }, [])

  const handleDownload = useCallback(() => {
    if (!transfer) {
      return
    }

    downloadTransfer(transfer)
  }, [transfer])

  const hasDecodedFrame =
    lastFrameIndex !== null && totalFrames !== null
  const displayFrameNumber = hasDecodedFrame ? lastFrameIndex + 1 : null
  const progressValue =
    totalFrames !== null && totalFrames > 0
      ? Math.round((receivedCount / totalFrames) * 100)
      : null
  const progressTone =
    checksumStatus === 'verified'
      ? 'success'
      : checksumStatus === 'failed'
        ? 'danger'
        : 'primary'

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

      <div className="flex flex-col gap-3">
        <Progress
          value={progressValue}
          tone={progressTone}
          aria-label={RECEIVED_FRAMES_LABEL}
        />

        <div className="flex flex-col gap-2 text-small">
          <p className="text-mono text-foreground" aria-live="polite">
            {hasDecodedFrame
              ? `${LAST_FRAME_LABEL}: Frame ${displayFrameNumber} / ${totalFrames}`
              : WAITING_LABEL}
          </p>
          <p className="text-mono text-foreground-muted">
            {RECEIVED_FRAMES_LABEL}:{' '}
            {totalFrames !== null
              ? `${receivedCount.toLocaleString()} / ${totalFrames.toLocaleString()}`
              : receivedCount.toLocaleString()}
          </p>
          {missingIndices.length > 0 && (
            <p className="text-mono text-foreground-muted">
              {MISSING_FRAMES_LABEL} ({missingIndices.length.toLocaleString()}
              ): {missingPreview}
            </p>
          )}
          <p className="text-mono text-foreground-muted">
            {CHECKSUM_LABEL}: {CHECKSUM_STATUS_LABELS[checksumStatus]}
          </p>
        </div>
      </div>

      {transfer && checksumStatus === 'verified' && (
        <div className="flex flex-col gap-3">
          <dl className="flex flex-col gap-2 text-small">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-foreground-muted">{FILENAME_LABEL}</dt>
              <dd className="truncate text-right text-foreground">
                {transfer.fileName}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-foreground-muted">{SIZE_LABEL}</dt>
              <dd className="text-foreground">
                {formatBytes(transfer.fileSize)}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-foreground-muted">{SHA256_LABEL}</dt>
              <dd className="break-all text-mono text-caption text-foreground">
                {transfer.sha256Hex}
              </dd>
            </div>
          </dl>
          <Button
            leadingIcon={Download}
            onClick={handleDownload}
            className="w-fit"
          >
            {DOWNLOAD_LABEL}
          </Button>
        </div>
      )}

      {errorMessage && (
        <p className="text-small text-danger" role="alert">
          {errorMessage}
        </p>
      )}
    </main>
  )
}
