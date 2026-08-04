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
  chunkSize: number
}

export type EncodeTransferStreamWorkerOptions = {
  onMeta?: (totalFrames: number) => void
  onFrame: (frameIndex: number, matrix: QrMatrix) => void
  signal?: AbortSignal
}

let sharedWorker: Worker | null = null
let sharedWorkerReady: Promise<Worker> | null = null

/**
 * Resolves once the encode worker has finished loading and can accept messages.
 * Listens for the startup `ready` signal and also pings in case that signal
 * was posted before the listener was attached.
 */
const waitForWorkerReady = (worker: Worker): Promise<Worker> =>
  new Promise((resolve, reject) => {
    const handleMessage = (
      event: MessageEvent<QrEncodeWorkerResponse>,
    ): void => {
      if (event.data.type !== 'ready') {
        return
      }

      cleanup()
      resolve(worker)
    }

    const handleError = (): void => {
      cleanup()
      resetWorker()
      reject(new Error(ENCODE_ERROR_MESSAGE))
    }

    const cleanup = (): void => {
      worker.removeEventListener('message', handleMessage)
      worker.removeEventListener('error', handleError)
    }

    worker.addEventListener('message', handleMessage)
    worker.addEventListener('error', handleError)
    worker.postMessage({ type: 'ping' } satisfies QrEncodeWorkerRequest)
  })

/**
 * Returns the shared encode worker after it is ready to handle encode requests.
 */
const getReadyWorker = (): Promise<Worker> => {
  if (!sharedWorker || !sharedWorkerReady) {
    sharedWorker = new QrEncodeWorker()
    sharedWorkerReady = waitForWorkerReady(sharedWorker)
  }

  return sharedWorkerReady
}

/**
 * Terminates the shared worker so the next encode starts from a clean slate.
 */
const resetWorker = (): void => {
  if (!sharedWorker) {
    sharedWorkerReady = null
    return
  }

  sharedWorker.terminate()
  sharedWorker = null
  sharedWorkerReady = null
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
export const encodeTransferStreamInWorker = async (
  payload: EncodeTransferStreamWorkerPayload,
  options: EncodeTransferStreamWorkerOptions,
): Promise<void> => {
  const { onMeta, onFrame, signal } = options

  if (signal?.aborted) {
    return Promise.reject(createAbortError())
  }

  const worker = await getReadyWorker()

  if (signal?.aborted) {
    return Promise.reject(createAbortError())
  }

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

    const handleMessage = (
      event: MessageEvent<QrEncodeWorkerResponse>,
    ): void => {
      const message = event.data

      if (message.type === 'ready') {
        return
      }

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
      chunkSize: payload.chunkSize,
    }

    worker.postMessage(request, [bytesBuffer])
  })
}
