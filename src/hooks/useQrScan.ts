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
import { unpackMetadata } from '@/lib/transfer/metadataCodec'

const FALLBACK_FILE_NAME = 'received.bin'

export type ChecksumStatus =
  'waiting' | 'incomplete' | 'verifying' | 'verified' | 'failed'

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
  hasMetadata: boolean
  /** Filename from the metadata beacon, when it has been scanned. */
  fileName: string | null
  /** Declared file size from the metadata beacon, when available. */
  fileSize: number | null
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
  hasMetadata: false,
  fileName: null,
  fileSize: null,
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

/** Longest edge for decode samples. */
const MAX_SCAN_EDGE = 720

/**
 * Batch rapid unique-packet arrivals before running an expensive decode/hash.
 */
const VERIFY_DEBOUNCE_MS = 40

/**
 * Reads displayable file identity from a metadata payload, if present and valid.
 */
const readMetadataIdentity = (
  store: FountainStore,
): { fileName: string | null; fileSize: number | null; hasMetadata: boolean } => {
  if (store.metadataPayload === null) {
    return { fileName: null, fileSize: null, hasMetadata: false }
  }

  const metadata = unpackMetadata(store.metadataPayload)

  if (!metadata) {
    return { fileName: null, fileSize: null, hasMetadata: true }
  }

  const trimmedName = metadata.fileName.trim()

  return {
    fileName: trimmedName.length > 0 ? trimmedName : FALLBACK_FILE_NAME,
    fileSize: metadata.fileSize,
    hasMetadata: true,
  }
}

/**
 * Builds the public scan status snapshot from the current fountain store.
 */
const toScanStatus = (
  store: FountainStore,
  lastEsi: number | null,
  extras: Pick<QrScanStatus, 'checksumStatus' | 'transfer' | 'errorMessage'>,
): QrScanStatus => {
  const identity = readMetadataIdentity(store)

  return {
    lastEsi,
    sourceBlockCount: store.sourceBlockCount,
    receivedCount: store.symbols.size + (store.metadataPayload !== null ? 1 : 0),
    uniqueSymbolCount: store.symbols.size,
    hasMetadata: identity.hasMetadata,
    fileName: identity.fileName,
    fileSize: identity.fileSize,
    ...extras,
  }
}

/**
 * Continuously samples a live camera video, collects LT fountain QR payloads,
 * reconstructs the file when enough unique symbols arrive, and verifies SHA-256.
 *
 * Decode runs on the main thread via Rust/WASM (`quircs`).
 */
export const useQrScan = ({
  video,
  enabled = true,
}: UseQrScanOptions): QrScanStatus => {
  const [status, setStatus] = useState<QrScanStatus>(INITIAL_STATUS)
  const storeRef = useRef<FountainStore | null>(null)
  const verifiedSessionRef = useRef<number | null>(null)

  useEffect(() => {
    storeRef.current = createFountainStore()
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
    let verifyTimerId = 0
    let isCancelled = false
    let verifyInFlight = false
    let verifyAgain = false

    const verifyCompleteTransfer = async (lastEsi: number) => {
      if (verifyInFlight) {
        verifyAgain = true
        return
      }

      verifyInFlight = true

      try {
        do {
          verifyAgain = false

          const store = storeRef.current
          if (!store || isCancelled) {
            return
          }

          if (
            store.sessionId !== null &&
            verifiedSessionRef.current === store.sessionId
          ) {
            return
          }

          const metadata =
            store.metadataPayload !== null
              ? unpackMetadata(store.metadataPayload)
              : null

          if (store.metadataPayload !== null && metadata === null) {
            setStatus(
              toScanStatus(store, lastEsi, {
                checksumStatus: 'failed',
                transfer: null,
                errorMessage: METADATA_ERROR_MESSAGE,
              }),
            )
            return
          }

          if (!metadata) {
            setStatus(
              toScanStatus(store, lastEsi, {
                checksumStatus: 'incomplete',
                transfer: null,
                errorMessage: null,
              }),
            )
            continue
          }

          const k = store.sourceBlockCount ?? 0
          if (k > 0 && store.symbols.size < k) {
            setStatus(
              toScanStatus(store, lastEsi, {
                checksumStatus: 'incomplete',
                transfer: null,
                errorMessage: null,
              }),
            )
            continue
          }

          setStatus(
            toScanStatus(store, lastEsi, {
              checksumStatus: 'verifying',
              transfer: null,
              errorMessage: null,
            }),
          )

          const sessionId = store.sessionId
          const bytes = tryReconstructFile(store, metadata.fileSize)

          if (!bytes) {
            if (isCancelled) {
              return
            }

            setStatus(
              toScanStatus(store, lastEsi, {
                checksumStatus: 'incomplete',
                transfer: null,
                errorMessage: null,
              }),
            )
            continue
          }

          if (bytes.byteLength !== metadata.fileSize) {
            if (isCancelled) {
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

          if (isCancelled) {
            return
          }

          if (storeRef.current?.sessionId !== sessionId) {
            continue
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

          verifiedSessionRef.current = sessionId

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
          return
        } while (verifyAgain && !isCancelled)
      } catch {
        if (isCancelled) {
          return
        }

        const store = storeRef.current
        if (!store) {
          return
        }

        setStatus(
          toScanStatus(store, lastEsi, {
            checksumStatus: 'failed',
            transfer: null,
            errorMessage: VERIFY_ERROR_MESSAGE,
          }),
        )
      } finally {
        verifyInFlight = false
      }
    }

    const scheduleVerify = (lastEsi: number) => {
      window.clearTimeout(verifyTimerId)
      verifyTimerId = window.setTimeout(() => {
        void verifyCompleteTransfer(lastEsi)
      }, VERIFY_DEBOUNCE_MS)
    }

    const handleDecodedBytes = (bytes: Uint8Array) => {
      const frame = unpackFrame(bytes)

      if (!frame) {
        return
      }

      const previousStore = storeRef.current ?? createFountainStore()
      const nextStore = addFountainFrame(previousStore, frame)

      if (nextStore === previousStore) {
        return
      }

      storeRef.current = nextStore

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

      const k = nextStore.sourceBlockCount
      const readyToDecode =
        k !== null && (k === 0 || nextStore.symbols.size >= k)

      setStatus(
        toScanStatus(nextStore, frame.esi, {
          checksumStatus: 'incomplete',
          transfer: null,
          errorMessage: null,
        }),
      )

      if (readyToDecode) {
        scheduleVerify(frame.esi)
      }
    }

    const scanFrame = () => {
      if (isCancelled) {
        return
      }

      animationFrameId = window.requestAnimationFrame(scanFrame)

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

      handleDecodedBytes(decodedBytes)
    }

    animationFrameId = window.requestAnimationFrame(scanFrame)

    return () => {
      isCancelled = true
      window.cancelAnimationFrame(animationFrameId)
      window.clearTimeout(verifyTimerId)
    }
  }, [enabled, video])

  return status
}
