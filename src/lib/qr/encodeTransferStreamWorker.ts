import QrEncodeWorker from '@/workers/qrEncode.worker.ts?worker'
import type { QrMatrix } from '@/lib/qr/encodeQr'
import type {
  QrEncodeWorkerRequest,
  QrEncodeWorkerResponse,
} from '@/lib/qr/qrEncodeWorkerProtocol'

const ABORT_ERROR_NAME = 'AbortError'
const ABORT_ERROR_MESSAGE = 'QR encode request was aborted.'
const ENCODE_ERROR_MESSAGE = 'Could not encode that file for transfer.'

export type EncodeTransferStreamWorkerPayload = {
  name: string
  bytes: Uint8Array
}

export type EncodeTransferStreamWorkerOptions = {
  onMeta?: (totalFrames: number) => void
  onFrame: (frameIndex: number, matrix: QrMatrix) => void
  signal?: AbortSignal
}

let sharedWorker: Worker | null = null

/**
 * Returns the shared encode worker, creating it on first use.
 */
const getWorker = (): Worker => {
  if (!sharedWorker) {
    sharedWorker = new QrEncodeWorker()
  }

  return sharedWorker
}

/**
 * Terminates the shared worker so the next encode starts from a clean slate.
 */
const resetWorker = (): void => {
  if (!sharedWorker) {
    return
  }

  sharedWorker.terminate()
  sharedWorker = null
}

/**
 * Builds a DOM-compatible abort error for cancelled encode requests.
 */
const createAbortError = (): Error => {
  if (typeof DOMException !== 'undefined') {
    return new DOMException(ABORT_ERROR_MESSAGE, ABORT_ERROR_NAME)
  }

  const error = new Error(ABORT_ERROR_MESSAGE)
  error.name = ABORT_ERROR_NAME
  return error
}

/**
 * Copies payload bytes into a fresh buffer so the main-thread view stays intact.
 */
const copyPayloadBytes = (bytes: Uint8Array): ArrayBuffer => {
  const copy = bytes.slice()
  return copy.buffer
}

/**
 * Encodes a transfer stream in a Web Worker, delivering each QR matrix as it
 * is produced so the UI can stay responsive while frames accumulate.
 */
export const encodeTransferStreamInWorker = (
  payload: EncodeTransferStreamWorkerPayload,
  options: EncodeTransferStreamWorkerOptions,
): Promise<void> => {
  const { onMeta, onFrame, signal } = options

  if (signal?.aborted) {
    return Promise.reject(createAbortError())
  }

  const worker = getWorker()
  const requestId = crypto.randomUUID()
  const bytesBuffer = copyPayloadBytes(payload.bytes)

  return new Promise((resolve, reject) => {
    let settled = false

    const settle = (callback: () => void): void => {
      if (settled) {
        return
      }

      settled = true
      worker.removeEventListener('message', handleMessage)
      worker.removeEventListener('error', handleWorkerError)
      signal?.removeEventListener('abort', handleAbort)
      callback()
    }

    const handleAbort = (): void => {
      resetWorker()
      settle(() => {
        reject(createAbortError())
      })
    }

    const handleWorkerError = (): void => {
      resetWorker()
      settle(() => {
        reject(new Error(ENCODE_ERROR_MESSAGE))
      })
    }

    const handleMessage = (event: MessageEvent<QrEncodeWorkerResponse>): void => {
      const message = event.data

      if (message.requestId !== requestId) {
        return
      }

      switch (message.type) {
        case 'meta':
          onMeta?.(message.totalFrames)
          return
        case 'frame':
          onFrame(message.frameIndex, message.matrix)
          return
        case 'done':
          settle(() => {
            resolve()
          })
          return
        case 'error':
          settle(() => {
            reject(new Error(message.message || ENCODE_ERROR_MESSAGE))
          })
          return
        default:
          return
      }
    }

    worker.addEventListener('message', handleMessage)
    worker.addEventListener('error', handleWorkerError)
    signal?.addEventListener('abort', handleAbort, { once: true })

    const request: QrEncodeWorkerRequest = {
      type: 'encode',
      requestId,
      fileName: payload.name,
      bytes: bytesBuffer,
    }

    worker.postMessage(request, [bytesBuffer])
  })
}
