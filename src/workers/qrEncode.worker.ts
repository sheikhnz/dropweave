import { encodeQrBytes } from '@/lib/qr/encodeQr'
import type {
  QrEncodeWorkerRequest,
  QrEncodeWorkerResponse,
} from '@/lib/qr/qrEncodeWorkerProtocol'
import { chunkFile } from '@/lib/transfer/chunkFile'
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
 * Builds framed QR matrices and streams each one back as it is encoded.
 */
const encodeTransferStream = async (
  requestId: string,
  fileName: string,
  bytes: Uint8Array,
): Promise<void> => {
  const sha256 = await hashFile(bytes)
  const metadata = packMetadata({
    fileSize: bytes.byteLength,
    sha256,
    fileName,
  })
  const dataChunks = chunkFile(bytes)
  const totalFrames = dataChunks.length + 1
  const sessionId = createSessionId()

  postResponse({ type: 'meta', requestId, totalFrames })

  postResponse({
    type: 'frame',
    requestId,
    frameIndex: 0,
    matrix: encodeQrBytes(
      packFrame({
        sessionId,
        frameIndex: 0,
        totalFrames,
        payload: metadata,
      }),
    ),
  })

  for (let chunkIndex = 0; chunkIndex < dataChunks.length; chunkIndex += 1) {
    const frameIndex = chunkIndex + 1

    postResponse({
      type: 'frame',
      requestId,
      frameIndex,
      matrix: encodeQrBytes(
        packFrame({
          sessionId,
          frameIndex,
          totalFrames,
          payload: dataChunks[chunkIndex]!,
        }),
      ),
    })
  }

  postResponse({ type: 'done', requestId })
}

workerScope.onmessage = (event: MessageEvent<QrEncodeWorkerRequest>) => {
  const request = event.data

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
