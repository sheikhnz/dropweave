import type { QrMatrix } from '@/lib/qr/encodeQr'

export type QrEncodeWorkerPingRequest = {
  type: 'ping'
}

export type QrEncodeWorkerEncodeRequest = {
  type: 'encode'
  requestId: string
  fileName: string
  bytes: ArrayBuffer
  chunkSize: number
}

export type QrEncodeWorkerRequest =
  | QrEncodeWorkerPingRequest
  | QrEncodeWorkerEncodeRequest

export type QrEncodeWorkerReadyMessage = {
  type: 'ready'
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
  | QrEncodeWorkerReadyMessage
  | QrEncodeWorkerMetaMessage
  | QrEncodeWorkerFrameMessage
  | QrEncodeWorkerDoneMessage
  | QrEncodeWorkerErrorMessage
