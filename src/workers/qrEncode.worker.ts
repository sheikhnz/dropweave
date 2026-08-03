import { encodeLtSymbol } from '@/lib/fountain/ltEncode'
import { splitSourceBlocks } from '@/lib/fountain/sourceBlocks'
import { encodeQrBytes } from '@/lib/qr/encodeQr'
import type {
  QrEncodeWorkerRequest,
  QrEncodeWorkerResponse,
} from '@/lib/qr/qrEncodeWorkerProtocol'
import {
  CHUNK_SIZE,
  FOUNTAIN_OVERHEAD,
  META_ESI,
} from '@/lib/transfer/constants'
import { packFrame } from '@/lib/transfer/frameCodec'
import { hashFile } from '@/lib/transfer/hashFile'
import { packMetadata } from '@/lib/transfer/metadataCodec'

const ENCODE_ERROR_MESSAGE = 'Could not encode that file for transfer.'
const UNKNOWN_REQUEST_MESSAGE = 'Unsupported worker request.'

type WorkerScope = {
  postMessage: (message: QrEncodeWorkerResponse) => void
  onmessage: ((event: MessageEvent<QrEncodeWorkerRequest>) => void) | null
}

const workerScope = self as unknown as WorkerScope

/**
 * Generates a random unsigned 32-bit session id for one transfer stream.
 */
const createSessionId = (): number =>
  crypto.getRandomValues(new Uint32Array(1))[0]!

/**
 * Posts a typed response back to the main thread.
 */
const postResponse = (message: QrEncodeWorkerResponse): void => {
  workerScope.postMessage(message)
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
 * Pads a payload to the LT block size so every QR uses the same version and
 * on-screen scale (avoids metadata frames visually zooming in/out).
 */
const padPayloadToChunkSize = (payload: Uint8Array): Uint8Array => {
  if (payload.byteLength === CHUNK_SIZE) {
    return payload
  }

  if (payload.byteLength > CHUNK_SIZE) {
    throw new Error(ENCODE_ERROR_MESSAGE)
  }

  const padded = new Uint8Array(CHUNK_SIZE)
  padded.set(payload)
  return padded
}

/**
 * Builds framed QR matrices for an LT fountain stream and streams each one
 * back as it is encoded.
 */
const encodeTransferStream = async (
  requestId: string,
  fileName: string,
  bytes: Uint8Array,
): Promise<void> => {
  const sha256 = await hashFile(bytes)
  const metadata = padPayloadToChunkSize(
    packMetadata({
      fileSize: bytes.byteLength,
      sha256,
      fileName,
    }),
  )
  const sourceBlocks = splitSourceBlocks(bytes)
  const sourceBlockCount = sourceBlocks.length
  const symbolCount =
    sourceBlockCount === 0
      ? 0
      : Math.ceil(sourceBlockCount * FOUNTAIN_OVERHEAD)
  const metadataInterval = metadataIntervalFor(Math.max(symbolCount, 1))
  const metadataFrameCount =
    symbolCount === 0 ? 1 : 1 + Math.floor((symbolCount - 1) / metadataInterval)
  const totalFrames = metadataFrameCount + symbolCount
  const sessionId = createSessionId()

  postResponse({ type: 'meta', requestId, totalFrames })

  let streamIndex = 0

  const emitFrame = (esi: number, payload: Uint8Array): void => {
    postResponse({
      type: 'frame',
      requestId,
      frameIndex: streamIndex,
      matrix: encodeQrBytes(
        packFrame({
          sessionId,
          sourceBlockCount,
          esi,
          payload,
        }),
      ),
    })
    streamIndex += 1
  }

  emitFrame(META_ESI, metadata)

  for (let esi = 0; esi < symbolCount; esi += 1) {
    if (esi > 0 && esi % metadataInterval === 0) {
      emitFrame(META_ESI, metadata)
    }

    const symbol = encodeLtSymbol(sourceBlocks, sessionId, esi)
    emitFrame(symbol.esi, symbol.payload)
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

  const { requestId, fileName, bytes } = request

  void encodeTransferStream(requestId, fileName, new Uint8Array(bytes)).catch(
    (error: unknown) => {
      postResponse({
        type: 'error',
        requestId,
        message:
          error instanceof Error ? error.message : ENCODE_ERROR_MESSAGE,
      })
    },
  )
}

postResponse({ type: 'ready' })
