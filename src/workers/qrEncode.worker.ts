import {
  encodeLtSymbolFromFlat,
  flattenSourceBlocks,
} from '@/lib/fountain/ltEncode'
import { splitSourceBlocks } from '@/lib/fountain/sourceBlocks'
import { encodeQrBytes } from '@/lib/qr/encodeQr'
import type {
  QrEncodeWorkerRequest,
  QrEncodeWorkerResponse,
} from '@/lib/qr/qrEncodeWorkerProtocol'
import {
  CHUNK_SIZE,
  CHUNK_SIZE_MAX,
  CHUNK_SIZE_MIN,
  FOUNTAIN_OVERHEAD,
  META_ESI,
} from '@/lib/transfer/constants'
import { packFrame } from '@/lib/transfer/frameCodec'
import { hashFile } from '@/lib/transfer/hashFile'
import { packMetadata } from '@/lib/transfer/metadataCodec'

const ENCODE_ERROR_MESSAGE = 'Could not encode that file for transfer.'
const UNKNOWN_REQUEST_MESSAGE = 'Unsupported worker request.'
const INVALID_CHUNK_SIZE_MESSAGE = 'Chunk size is out of range.'
/** Yield to the event loop every N frames so the UI can start playback early. */
const YIELD_EVERY_FRAMES = 32

type WorkerScope = {
  postMessage: (
    message: QrEncodeWorkerResponse,
    transfer?: Transferable[],
  ) => void
  onmessage: ((event: MessageEvent<QrEncodeWorkerRequest>) => void) | null
}

const workerScope = self as unknown as WorkerScope

/**
 * Generates a random unsigned 32-bit session id for one transfer stream.
 */
const createSessionId = (): number =>
  crypto.getRandomValues(new Uint32Array(1))[0]!

/**
 * Posts a typed response back to the main thread, optionally transferring
 * ownership of ArrayBuffers listed in `transfer`.
 */
const postResponse = (
  message: QrEncodeWorkerResponse,
  transfer: Transferable[] = [],
): void => {
  workerScope.postMessage(message, transfer)
}

/**
 * How often to re-insert the metadata beacon among LT data frames.
 *
 * Metadata is required to finish a transfer (filename, size, SHA-256), so
 * beacon often enough that a phone is unlikely to miss it entirely.
 */
const metadataIntervalFor = (symbolCount: number): number =>
  Math.max(1, Math.floor(symbolCount / 24))

/**
 * Returns true when `chunkSize` is a supported LT block size.
 */
const isValidChunkSize = (chunkSize: number): boolean =>
  Number.isInteger(chunkSize) &&
  chunkSize >= CHUNK_SIZE_MIN &&
  chunkSize <= CHUNK_SIZE_MAX

/**
 * Pads a payload up to the LT block size so metadata frames match data-frame
 * density when possible. Long filenames may exceed `chunkSize`; those stay
 * unpadded rather than failing the encode.
 */
const padPayloadToChunkSize = (
  payload: Uint8Array,
  chunkSize: number,
): Uint8Array => {
  if (payload.byteLength >= chunkSize) {
    return payload
  }

  const padded = new Uint8Array(chunkSize)
  padded.set(payload)
  return padded
}

/**
 * Yields to the event loop so the main thread can paint/play while encoding.
 */
const yieldToEventLoop = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0)
  })

/**
 * Builds framed QR matrices for an LT fountain stream and streams each one
 * back as it is encoded.
 */
const encodeTransferStream = async (
  requestId: string,
  fileName: string,
  bytes: Uint8Array,
  chunkSize: number,
): Promise<void> => {
  const sha256 = await hashFile(bytes)
  const metadata = padPayloadToChunkSize(
    packMetadata({
      fileSize: bytes.byteLength,
      sha256,
      fileName,
    }),
    chunkSize,
  )
  const sourceBlocks = splitSourceBlocks(bytes, chunkSize)
  const sourceBlockCount = sourceBlocks.length
  const blocksFlat =
    sourceBlockCount === 0
      ? new Uint8Array(0)
      : flattenSourceBlocks(sourceBlocks, chunkSize)
  const symbolCount =
    sourceBlockCount === 0 ? 0 : Math.ceil(sourceBlockCount * FOUNTAIN_OVERHEAD)
  const metadataInterval = metadataIntervalFor(Math.max(symbolCount, 1))
  const metadataFrameCount =
    symbolCount === 0 ? 1 : 1 + Math.floor((symbolCount - 1) / metadataInterval)
  const totalFrames = metadataFrameCount + symbolCount
  const sessionId = createSessionId()

  postResponse({ type: 'meta', requestId, totalFrames })

  let streamIndex = 0

  const emitFrame = async (esi: number, payload: Uint8Array): Promise<void> => {
    const matrix = encodeQrBytes(
      packFrame({
        sessionId,
        sourceBlockCount,
        esi,
        payload,
      }),
    )

    postResponse(
      {
        type: 'frame',
        requestId,
        frameIndex: streamIndex,
        matrix,
      },
      [matrix.modules.buffer],
    )
    streamIndex += 1

    if (streamIndex % YIELD_EVERY_FRAMES === 0) {
      await yieldToEventLoop()
    }
  }

  await emitFrame(META_ESI, metadata)

  for (let esi = 0; esi < symbolCount; esi += 1) {
    if (esi > 0 && esi % metadataInterval === 0) {
      await emitFrame(META_ESI, metadata)
    }

    const symbol = encodeLtSymbolFromFlat(
      blocksFlat,
      chunkSize,
      sourceBlockCount,
      sessionId,
      esi,
    )
    await emitFrame(symbol.esi, symbol.payload)
  }

  postResponse({ type: 'done', requestId })
}

workerScope.onmessage = (event: MessageEvent<QrEncodeWorkerRequest>) => {
  const request = event.data

  if (request.type === 'ping') {
    postResponse({ type: 'ready' })
    return
  }

  if (request.type !== 'encode') {
    postResponse({
      type: 'error',
      requestId: 'unknown',
      message: UNKNOWN_REQUEST_MESSAGE,
    })
    return
  }

  const { requestId, fileName, bytes, chunkSize = CHUNK_SIZE } = request

  if (!isValidChunkSize(chunkSize)) {
    postResponse({
      type: 'error',
      requestId,
      message: INVALID_CHUNK_SIZE_MESSAGE,
    })
    return
  }

  void encodeTransferStream(
    requestId,
    fileName,
    new Uint8Array(bytes),
    chunkSize,
  ).catch((error: unknown) => {
    postResponse({
      type: 'error',
      requestId,
      message: error instanceof Error ? error.message : ENCODE_ERROR_MESSAGE,
    })
  })
}

postResponse({ type: 'ready' })
