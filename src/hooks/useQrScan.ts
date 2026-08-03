import { useEffect, useRef, useState } from 'react'
import { decodeQrImageData } from '@/lib/qr/decodeQr'
import { unpackFrame } from '@/lib/transfer/frameCodec'

export type QrScanStatus = {
  lastFrameIndex: number | null
  lastTotalFrames: number | null
  uniqueCount: number
}

type UseQrScanOptions = {
  video: HTMLVideoElement | null
  enabled?: boolean
}

const INITIAL_STATUS: QrScanStatus = {
  lastFrameIndex: null,
  lastTotalFrames: null,
  uniqueCount: 0,
}

/**
 * Continuously samples a live camera video, decodes QR frames, and tracks
 * unique framed payloads by frame index.
 *
 * Duplicate frame indices are ignored. Resets seen indices when the video
 * element changes or scanning is disabled.
 */
export const useQrScan = ({
  video,
  enabled = true,
}: UseQrScanOptions): QrScanStatus => {
  const [status, setStatus] = useState<QrScanStatus>(INITIAL_STATUS)
  const seenIndicesRef = useRef<Set<number>>(new Set())

  useEffect(() => {
    seenIndicesRef.current = new Set()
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

          if (frame && !seenIndicesRef.current.has(frame.frameIndex)) {
            seenIndicesRef.current.add(frame.frameIndex)
            setStatus({
              lastFrameIndex: frame.frameIndex,
              lastTotalFrames: frame.totalFrames,
              uniqueCount: seenIndicesRef.current.size,
            })
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(scanFrame)
    }

    animationFrameId = window.requestAnimationFrame(scanFrame)

    return () => {
      isCancelled = true
      window.cancelAnimationFrame(animationFrameId)
    }
  }, [enabled, video])

  return status
}
