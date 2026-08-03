import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, Download, FileCheck2 } from 'lucide-react'
import { CameraPreview } from '@/components/receiver/CameraPreview'
import { Button, Progress } from '@/components/ui'
import {
  useQrScan,
  type ChecksumStatus,
  type ReconstructedTransfer,
} from '@/hooks/useQrScan'
import { formatBytes } from '@/lib/formatBytes'
import { ICON_SIZES } from '@/lib/icons'
import { FOUNTAIN_OVERHEAD } from '@/lib/transfer/constants'

const PAGE_TITLE = 'Receive a file'
const PAGE_DESCRIPTION =
  'Point the camera at the sending screen to decode the QR stream.'
const BACK_HOME_LABEL = 'Back'
const WAITING_LABEL = 'Waiting for QR frames…'
const LAST_PACKET_LABEL = 'Last packet ESI'
const RECEIVED_PACKETS_LABEL = 'Unique LT packets'
const CHECKSUM_LABEL = 'Checksum'
const FILE_INFO_LABEL = 'File info'
const DOWNLOAD_LABEL = 'Download file'
const RECEIVED_TITLE = 'File received'
const SHA256_LABEL = 'SHA-256'
const PREVIEW_ALT_PREFIX = 'Received file preview:'

const CHECKSUM_STATUS_LABELS: Record<ChecksumStatus, string> = {
  waiting: 'Waiting for frames',
  incomplete: 'Collecting packets',
  verifying: 'Verifying SHA-256…',
  verified: 'Verified',
  failed: 'Failed',
}

/**
 * Infers a download MIME type from a filename so images open correctly.
 */
const mimeTypeForFileName = (fileName: string): string => {
  const extension = fileName.split('.').pop()?.toLowerCase()

  switch (extension) {
    case 'png':
      return 'image/png'
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg'
    case 'gif':
      return 'image/gif'
    case 'webp':
      return 'image/webp'
    case 'svg':
      return 'image/svg+xml'
    case 'pdf':
      return 'application/pdf'
    case 'txt':
      return 'text/plain'
    default:
      return 'application/octet-stream'
  }
}

/**
 * Returns true when the transfer should be previewed as an image.
 */
const isImageFileName = (fileName: string): boolean =>
  mimeTypeForFileName(fileName).startsWith('image/')

/**
 * Builds a Blob for a verified transfer.
 */
const transferToBlob = (transfer: ReconstructedTransfer): Blob => {
  const bytes = new Uint8Array(transfer.bytes.byteLength)
  bytes.set(transfer.bytes)
  return new Blob([bytes], {
    type: mimeTypeForFileName(transfer.fileName),
  })
}

/**
 * Triggers a browser download for the reconstructed, checksum-verified file.
 */
const downloadTransfer = (transfer: ReconstructedTransfer) => {
  const blob = transferToBlob(transfer)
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
 * Expected unique LT symbols for one full fountain cycle.
 */
const expectedSymbolCountFor = (sourceBlockCount: number): number =>
  sourceBlockCount === 0 ? 0 : Math.ceil(sourceBlockCount * FOUNTAIN_OVERHEAD)

/**
 * Receiver entry point: open the camera, collect LT fountain packets, decode
 * when enough unique symbols arrive, verify SHA-256, and offer a download.
 */
export const ReceiverPage = () => {
  const [video, setVideo] = useState<HTMLVideoElement | null>(null)
  const [completedTransfer, setCompletedTransfer] =
    useState<ReconstructedTransfer | null>(null)
  const isComplete = completedTransfer !== null

  const {
    lastEsi,
    sourceBlockCount,
    uniqueSymbolCount,
    hasMetadata,
    checksumStatus,
    transfer,
    errorMessage,
  } = useQrScan({
    video,
    enabled: video !== null && !isComplete,
  })

  useEffect(() => {
    if (checksumStatus === 'verified' && transfer) {
      setCompletedTransfer(transfer)
    }
  }, [checksumStatus, transfer])

  const previewUrl = useMemo(() => {
    if (!completedTransfer || !isImageFileName(completedTransfer.fileName)) {
      return null
    }

    return URL.createObjectURL(transferToBlob(completedTransfer))
  }, [completedTransfer])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const handleVideoReady = useCallback((nextVideo: HTMLVideoElement | null) => {
    setVideo(nextVideo)
  }, [])

  const handleDownload = useCallback(() => {
    if (!completedTransfer) {
      return
    }

    downloadTransfer(completedTransfer)
  }, [completedTransfer])

  const hasDecodedFrame = lastEsi !== null && sourceBlockCount !== null
  const expectedSymbols =
    sourceBlockCount !== null
      ? expectedSymbolCountFor(sourceBlockCount)
      : 0
  const progressValue =
    checksumStatus === 'verified'
      ? 100
      : sourceBlockCount !== null && expectedSymbols > 0
        ? Math.min(
            99,
            Math.round((uniqueSymbolCount / expectedSymbols) * 100),
          )
        : sourceBlockCount === 0 && checksumStatus !== 'waiting'
          ? 100
          : null
  const progressTone =
    checksumStatus === 'verified'
      ? 'success'
      : checksumStatus === 'failed'
        ? 'danger'
        : 'primary'

  return (
    <main className="mx-auto flex h-dvh w-full max-w-xl flex-col gap-4 overflow-hidden px-4 py-6 sm:px-6">
      <div className="flex shrink-0 flex-col gap-3">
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

        {!isComplete && (
          <div className="flex flex-col gap-1">
            <h1 className="text-title text-foreground">{PAGE_TITLE}</h1>
            <p className="text-small text-foreground-muted">{PAGE_DESCRIPTION}</p>
          </div>
        )}
      </div>

      {isComplete && completedTransfer ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-5">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`${PREVIEW_ALT_PREFIX} ${completedTransfer.fileName}`}
              className="max-h-[45dvh] w-full object-contain"
            />
          ) : (
            <div className="flex size-20 items-center justify-center rounded-md border border-border bg-surface text-foreground-subtle">
              <FileCheck2 size={ICON_SIZES.xl} aria-hidden="true" />
            </div>
          )}

          <div className="flex w-full max-w-sm flex-col items-center gap-3 text-center">
            <h2 className="text-title text-foreground">{RECEIVED_TITLE}</h2>
            <p className="w-full truncate text-small text-foreground">
              {completedTransfer.fileName}
            </p>
            <p className="text-small text-foreground-muted">
              {formatBytes(completedTransfer.fileSize)} ·{' '}
              {CHECKSUM_STATUS_LABELS.verified}
            </p>
            <p className="break-all text-mono text-caption text-foreground-muted">
              {SHA256_LABEL}: {completedTransfer.sha256Hex}
            </p>
            <Button leadingIcon={Download} onClick={handleDownload}>
              {DOWNLOAD_LABEL}
            </Button>
          </div>
        </div>
      ) : (
        <>
          <CameraPreview
            onVideoReady={handleVideoReady}
            className="min-h-0 w-full flex-1 rounded-md"
          />

          <div className="flex shrink-0 flex-col gap-3 pb-[env(safe-area-inset-bottom)]">
            <Progress
              value={progressValue}
              tone={progressTone}
              aria-label={RECEIVED_PACKETS_LABEL}
            />

            <div className="flex flex-col gap-2 text-small">
              <p className="text-mono text-foreground" aria-live="polite">
                {hasDecodedFrame
                  ? `${LAST_PACKET_LABEL}: ${lastEsi.toLocaleString()}`
                  : WAITING_LABEL}
              </p>
              <p className="text-mono text-foreground-muted">
                {RECEIVED_PACKETS_LABEL}:{' '}
                {sourceBlockCount !== null
                  ? `${uniqueSymbolCount.toLocaleString()} / ${expectedSymbols.toLocaleString()}`
                  : uniqueSymbolCount.toLocaleString()}
              </p>
              <p className="text-mono text-foreground-muted">
                {FILE_INFO_LABEL}: {hasMetadata ? 'Received' : 'Waiting…'}
              </p>
              <p className="text-mono text-foreground-muted">
                {CHECKSUM_LABEL}: {CHECKSUM_STATUS_LABELS[checksumStatus]}
              </p>
            </div>

            {errorMessage && (
              <p className="text-small text-danger" role="alert">
                {errorMessage}
              </p>
            )}
          </div>
        </>
      )}
    </main>
  )
}
