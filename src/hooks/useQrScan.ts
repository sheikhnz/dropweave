import { useEffect, useRef, useState } from 'react'
import { decodeQrImageData } from '@/lib/qr/decodeQr'
import {
  addFountainFrame,
  createFountainStore,
  tryReconstructFile,
  type FountainStore,
} from '@/lib/transfer/collectFountain'
import { unpackFrame } from '@/lib/transfer/frameCodec'
import { digestsEqual, digestToHex, hashFile } from '@/lib/transfer/hashFile'
import {
  unpackMetadata,
  type TransferMetadata,
} from '@/lib/transfer/metadataCodec'

const FALLBACK_FILE_NAME = 'received.bin'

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
  lastEsi: number | null
  sourceBlockCount: number | null
  receivedCount: number
  uniqueSymbolCount: number
  checksumStatus: ChecksumStatus
  transfer: ReconstructedTransfer | null
  errorMessage: string | null
}

type UseQrScanOptions = {
  video: HTMLVideoElement | null
  enabled?: boolean
}

const INITIAL_STATUS: QrScanStatus = {
  lastEsi: null,
  sourceBlockCount: null,
  receivedCount: 0,
  uniqueSymbolCount: 0,
  checksumStatus: 'waiting',
  transfer: null,
  errorMessage: null,
}

const METADATA_ERROR_MESSAGE = 'Could not read transfer metadata.'
const SIZE_MISMATCH_MESSAGE =
  'Reconstructed file size does not match the sender metadata.'
const CHECKSUM_FAILED_MESSAGE =
  'SHA-256 checksum does not match the sender. The file was not accepted.'
const VERIFY_ERROR_MESSAGE = 'Could not verify the reconstructed file.'
const DECODE_FAILED_MESSAGE =
  'Could not decode the file from the collected fountain packets yet.'

/** Target scan cadence — keeps jsQR from starving the UI on high-res feeds. */
const SCAN_INTERVAL_MS = 80

/** Longest edge for decode samples; enough detail for ~V8–V12 QRs. */
const MAX_SCAN_EDGE = 1280

/**
 * LT often needs a little more than k symbols before belief propagation finishes.
 * Wait past this factor before surfacing a soft decode warning.
 */
const DECODE_WARN_OVERHEAD = 1.15

/**
 * Builds the public scan status snapshot from the current fountain store.
 */
const toScanStatus = (
  store: FountainStore,
  lastEsi: number | null,
  extras: Pick<
    QrScanStatus,
    'checksumStatus' | 'transfer' | 'errorMessage'
  >,
): QrScanStatus => ({
  lastEsi,
  sourceBlockCount: store.sourceBlockCount,
  receivedCount:
    store.symbols.size + (store.metadataPayload !== null ? 1 : 0),
  uniqueSymbolCount: store.symbols.size,
  ...extras,
})

/**
 * Continuously samples a live camera video, collects LT fountain QR payloads,
 * reconstructs the file when enough unique symbols arrive, and verifies SHA-256.
 */
export const useQrScan = ({
  video,
  enabled = true,
}: UseQrScanOptions): QrScanStatus => {
  const [status, setStatus] = useState<QrScanStatus>(INITIAL_STATUS)
  const storeRef = useRef<FountainStore | null>(null)
  const verifyGenerationRef = useRef(0)
  const verifiedSessionRef = useRef<number | null>(null)

  useEffect(() => {
    storeRef.current = createFountainStore()
    verifyGenerationRef.current += 1
    verifiedSessionRef.current = null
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
    let lastScanAt = 0

    const verifyCompleteTransfer = async (
      store: FountainStore,
      lastEsi: number,
      metadata: TransferMetadata,
    ) => {
      const generation = verifyGenerationRef.current

      try {
        const bytes = tryReconstructFile(store, metadata.fileSize)

        if (!bytes) {
          if (verifyGenerationRef.current !== generation || isCancelled) {
            return
          }

          const k = store.sourceBlockCount ?? 0
          const shouldWarn =
            k > 0 && store.symbols.size >= Math.ceil(k * DECODE_WARN_OVERHEAD)

          setStatus(
            toScanStatus(store, lastEsi, {
              checksumStatus: 'incomplete',
              transfer: null,
              errorMessage: shouldWarn ? DECODE_FAILED_MESSAGE : null,
            }),
          )
          return
        }

        if (bytes.byteLength !== metadata.fileSize) {
          if (verifyGenerationRef.current !== generation || isCancelled) {
            return
          }

          setStatus(
            toScanStatus(store, lastEsi, {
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
            toScanStatus(store, lastEsi, {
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

        verifiedSessionRef.current = store.sessionId

        setStatus(
          toScanStatus(store, lastEsi, {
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
          toScanStatus(store, lastEsi, {
            checksumStatus: 'failed',
            transfer: null,
            errorMessage: VERIFY_ERROR_MESSAGE,
          }),
        )
      }
    }

    const scanFrame = (timestamp: number) => {
      if (isCancelled) {
        return
      }

      animationFrameId = window.requestAnimationFrame(scanFrame)

      if (timestamp - lastScanAt < SCAN_INTERVAL_MS) {
        return
      }

      lastScanAt = timestamp

      const { videoWidth, videoHeight, readyState } = video

      if (
        readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
        videoWidth <= 0 ||
        videoHeight <= 0
      ) {
        return
      }

      const longestEdge = Math.max(videoWidth, videoHeight)
      const scale =
        longestEdge > MAX_SCAN_EDGE ? MAX_SCAN_EDGE / longestEdge : 1
      const sampleWidth = Math.max(1, Math.round(videoWidth * scale))
      const sampleHeight = Math.max(1, Math.round(videoHeight * scale))

      if (canvas.width !== sampleWidth || canvas.height !== sampleHeight) {
        canvas.width = sampleWidth
        canvas.height = sampleHeight
      }

      context.drawImage(video, 0, 0, sampleWidth, sampleHeight)
      const imageData = context.getImageData(0, 0, sampleWidth, sampleHeight)
      const decodedBytes = decodeQrImageData(imageData)

      if (!decodedBytes) {
        return
      }

      const frame = unpackFrame(decodedBytes)

      if (!frame) {
        return
      }

      const previousStore = storeRef.current ?? createFountainStore()
      const nextStore = addFountainFrame(previousStore, frame)

      if (nextStore === previousStore) {
        return
      }

      storeRef.current = nextStore
      verifyGenerationRef.current += 1

      if (
        nextStore.sessionId !== null &&
        verifiedSessionRef.current === nextStore.sessionId
      ) {
        setStatus((current) =>
          toScanStatus(nextStore, frame.esi, {
            checksumStatus: current.checksumStatus,
            transfer: current.transfer,
            errorMessage: current.errorMessage,
          }),
        )
        return
      }

      const metadata =
        nextStore.metadataPayload !== null
          ? unpackMetadata(nextStore.metadataPayload)
          : null
      const k = nextStore.sourceBlockCount
      const canAttemptDecode =
        metadata !== null &&
        k !== null &&
        (k === 0 || nextStore.symbols.size >= k)

      if (nextStore.metadataPayload !== null && metadata === null) {
        setStatus(
          toScanStatus(nextStore, frame.esi, {
            checksumStatus: 'failed',
            transfer: null,
            errorMessage: METADATA_ERROR_MESSAGE,
          }),
        )
        return
      }

      if (canAttemptDecode && metadata) {
        setStatus(
          toScanStatus(nextStore, frame.esi, {
            checksumStatus: 'verifying',
            transfer: null,
            errorMessage: null,
          }),
        )
        void verifyCompleteTransfer(nextStore, frame.esi, metadata)
        return
      }

      setStatus(
        toScanStatus(nextStore, frame.esi, {
          checksumStatus: 'incomplete',
          transfer: null,
          errorMessage: null,
        }),
      )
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
