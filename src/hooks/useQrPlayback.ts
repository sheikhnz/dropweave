import { useEffect, useState } from 'react'
import { DISPLAY_FPS } from '@/lib/transfer/constants'

type UseQrPlaybackOptions = {
  frameCount: number
  fps?: number
  enabled: boolean
}

/**
 * Advances a looping 0-based frame index at a fixed display rate.
 *
 * Holds at frame 0 when playback is disabled or there are no frames. Resets
 * whenever the frame count changes so a new file starts from the beginning.
 */
export const useQrPlayback = ({
  frameCount,
  fps = DISPLAY_FPS,
  enabled,
}: UseQrPlaybackOptions): number => {
  const [frameIndex, setFrameIndex] = useState(0)

  useEffect(() => {
    setFrameIndex(0)
  }, [frameCount])

  useEffect(() => {
    if (!enabled || frameCount <= 0 || fps <= 0) {
      return
    }

    const intervalMs = 1000 / fps
    const timerId = window.setInterval(() => {
      setFrameIndex((current) => (current + 1) % frameCount)
    }, intervalMs)

    return () => {
      window.clearInterval(timerId)
    }
  }, [enabled, frameCount, fps])

  return frameIndex
}
