import type { QrMatrix } from '@/lib/qr/encodeQr'

export type QrEncodeWorkerRequest = {
  type: 'encode'
  requestId: string
  fileName: string
  bytes: ArrayBuffer
}

export type QrEncodeWorkerMetaMessage = {
  type: 'meta'
  requestId: string
  totalFrames: number
}

export type QrEncodeWorkerFrameMessage = {
  type: 'frame'
  requestId: string
  frameIndex: number
  matrix: QrMatrix
}

export type QrEncodeWorkerDoneMessage = {
  type: 'done'
  requestId: string
}

export type QrEncodeWorkerErrorMessage = {
  type: 'error'
  requestId: string
  message: string
}

export type QrEncodeWorkerResponse =
  | QrEncodeWorkerMetaMessage
  | QrEncodeWorkerFrameMessage
  | QrEncodeWorkerDoneMessage
  | QrEncodeWorkerErrorMessage
