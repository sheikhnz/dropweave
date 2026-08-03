import { useEffect, useRef, useState } from 'react'
import { decodeQrImageData } from '@/lib/qr/decodeQr'
import {
  addChunk,
  createChunkStore,
  getMissingIndices,
  reconstructFile,
  type ChunkStore,
} from '@/lib/transfer/collectChunks'
import { unpackFrame } from '@/lib/transfer/frameCodec'
import { digestsEqual, digestToHex, hashFile } from '@/lib/transfer/hashFile'
import {
  unpackMetadata,
  type TransferMetadata,
} from '@/lib/transfer/metadataCodec'

const FALLBACK_FILE_NAME = 'received.bin'
const MISSING_INDICES_PREVIEW_LIMIT = 12

export type ChecksumStatus =
  | 'waiting'
  | 'incomplete'
  | 'verifying'
  | 'verified'
  | 'failed'

export type ReconstructedTransfer = {
  fileName: string
  fileSize: number
  bytes: Uint8Array
  sha256Hex: string
}

export type QrScanStatus = {
  lastFrameIndex: number | null
  totalFrames: number | null
  receivedCount: number
  missingIndices: number[]
  missingPreview: string
  checksumStatus: ChecksumStatus
  transfer: ReconstructedTransfer | null
  errorMessage: string | null
}

type UseQrScanOptions = {
  video: HTMLVideoElement | null
  enabled?: boolean
}

const INITIAL_STATUS: QrScanStatus = {
  lastFrameIndex: null,
  totalFrames: null,
  receivedCount: 0,
  missingIndices: [],
  missingPreview: '',
  checksumStatus: 'waiting',
  transfer: null,
  errorMessage: null,
}

const METADATA_ERROR_MESSAGE = 'Could not read transfer metadata from frame 0.'
const SIZE_MISMATCH_MESSAGE =
  'Reconstructed file size does not match the sender metadata.'
const CHECKSUM_FAILED_MESSAGE =
  'SHA-256 checksum does not match the sender. The file was not accepted.'
const VERIFY_ERROR_MESSAGE = 'Could not verify the reconstructed file.'

/**
 * Formats a short human-readable list of missing frame indices for the UI.
 */
const formatMissingPreview = (missingIndices: number[]): string => {
  if (missingIndices.length === 0) {
    return ''
  }

  const preview = missingIndices
    .slice(0, MISSING_INDICES_PREVIEW_LIMIT)
    .map((index) => String(index))
  const suffix =
    missingIndices.length > MISSING_INDICES_PREVIEW_LIMIT
      ? `, +${missingIndices.length - MISSING_INDICES_PREVIEW_LIMIT} more`
      : ''

  return `${preview.join(', ')}${suffix}`
}

const toScanStatus = (
  store: ChunkStore,
  lastFrameIndex: number | null,
  extras: Pick<
    QrScanStatus,
    'checksumStatus' | 'transfer' | 'errorMessage'
  >,
): QrScanStatus => {
  const totalFrames = store.totalFrames
  const missingIndices =
    totalFrames === null ? [] : getMissingIndices(store, totalFrames)

  return {
    lastFrameIndex,
    totalFrames,
    receivedCount: store.chunks.size,
    missingIndices,
    missingPreview: formatMissingPreview(missingIndices),
    ...extras,
  }
}

/**
 * Continuously samples a live camera video, collects framed QR payloads by
 * index, reconstructs the file when complete, and verifies the SHA-256 digest.
 */
export const useQrScan = ({
  video,
  enabled = true,
}: UseQrScanOptions): QrScanStatus => {
  const [status, setStatus] = useState<QrScanStatus>(INITIAL_STATUS)
  const storeRef = useRef<ChunkStore | null>(null)
  const verifyGenerationRef = useRef(0)

  useEffect(() => {
    storeRef.current = createChunkStore()
    verifyGenerationRef.current += 1
    setStatus(INITIAL_STATUS)

    if (!enabled || !video) {
      return
    }

    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { willReadFrequently: true })

    if (!context) {
      return
    }

    let animationFrameId = 0
    let isCancelled = false

    const verifyCompleteTransfer = async (
      store: ChunkStore,
      lastFrameIndex: number,
    ) => {
      const totalFrames = store.totalFrames

      if (totalFrames === null) {
        return
      }

      const generation = verifyGenerationRef.current

      try {
        const metadataPayload = store.chunks.get(0)

        if (!metadataPayload) {
          if (verifyGenerationRef.current !== generation || isCancelled) {
            return
          }

          setStatus(
            toScanStatus(store, lastFrameIndex, {
              checksumStatus: 'failed',
              transfer: null,
              errorMessage: METADATA_ERROR_MESSAGE,
            }),
          )
          return
        }

        const metadata: TransferMetadata | null =
          unpackMetadata(metadataPayload)

        if (!metadata) {
          if (verifyGenerationRef.current !== generation || isCancelled) {
            return
          }

          setStatus(
            toScanStatus(store, lastFrameIndex, {
              checksumStatus: 'failed',
              transfer: null,
              errorMessage: METADATA_ERROR_MESSAGE,
            }),
          )
          return
        }

        const bytes = reconstructFile(store, totalFrames)

        if (!bytes) {
          if (verifyGenerationRef.current !== generation || isCancelled) {
            return
          }

          setStatus(
            toScanStatus(store, lastFrameIndex, {
              checksumStatus: 'incomplete',
              transfer: null,
              errorMessage: null,
            }),
          )
          return
        }

        if (bytes.byteLength !== metadata.fileSize) {
          if (verifyGenerationRef.current !== generation || isCancelled) {
            return
          }

          setStatus(
            toScanStatus(store, lastFrameIndex, {
              checksumStatus: 'failed',
              transfer: null,
              errorMessage: SIZE_MISMATCH_MESSAGE,
            }),
          )
          return
        }

        const digest = await hashFile(bytes)

        if (verifyGenerationRef.current !== generation || isCancelled) {
          return
        }

        if (!digestsEqual(digest, metadata.sha256)) {
          setStatus(
            toScanStatus(store, lastFrameIndex, {
              checksumStatus: 'failed',
              transfer: null,
              errorMessage: CHECKSUM_FAILED_MESSAGE,
            }),
          )
          return
        }

        const fileName =
          metadata.fileName.trim().length > 0
            ? metadata.fileName
            : FALLBACK_FILE_NAME

        setStatus(
          toScanStatus(store, lastFrameIndex, {
            checksumStatus: 'verified',
            transfer: {
              fileName,
              fileSize: metadata.fileSize,
              bytes,
              sha256Hex: digestToHex(digest),
            },
            errorMessage: null,
          }),
        )
      } catch {
        if (verifyGenerationRef.current !== generation || isCancelled) {
          return
        }

        setStatus(
          toScanStatus(store, lastFrameIndex, {
            checksumStatus: 'failed',
            transfer: null,
            errorMessage: VERIFY_ERROR_MESSAGE,
          }),
        )
      }
    }

    const scanFrame = () => {
      if (isCancelled) {
        return
      }

      const { videoWidth, videoHeight, readyState } = video

      if (
        readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
        videoWidth > 0 &&
        videoHeight > 0
      ) {
        if (canvas.width !== videoWidth || canvas.height !== videoHeight) {
          canvas.width = videoWidth
          canvas.height = videoHeight
        }

        context.drawImage(video, 0, 0, videoWidth, videoHeight)
        const imageData = context.getImageData(0, 0, videoWidth, videoHeight)
        const decodedBytes = decodeQrImageData(imageData)

        if (decodedBytes) {
          const frame = unpackFrame(decodedBytes)

          if (frame) {
            const previousStore = storeRef.current ?? createChunkStore()
            const nextStore = addChunk(previousStore, frame)

            if (nextStore !== previousStore) {
              storeRef.current = nextStore
              verifyGenerationRef.current += 1

              const missing =
                nextStore.totalFrames === null
                  ? []
                  : getMissingIndices(nextStore, nextStore.totalFrames)

              if (missing.length === 0 && nextStore.totalFrames !== null) {
                setStatus(
                  toScanStatus(nextStore, frame.frameIndex, {
                    checksumStatus: 'verifying',
                    transfer: null,
                    errorMessage: null,
                  }),
                )
                void verifyCompleteTransfer(nextStore, frame.frameIndex)
              } else {
                setStatus(
                  toScanStatus(nextStore, frame.frameIndex, {
                    checksumStatus: 'incomplete',
                    transfer: null,
                    errorMessage: null,
                  }),
                )
              }
            }
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(scanFrame)
    }

    animationFrameId = window.requestAnimationFrame(scanFrame)

    return () => {
      isCancelled = true
      verifyGenerationRef.current += 1
      window.cancelAnimationFrame(animationFrameId)
    }
  }, [enabled, video])

  return status
}
