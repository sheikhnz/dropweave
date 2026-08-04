import { useEffect, useRef } from 'react'
import type { QrMatrix } from '@/lib/qr/encodeQr'
import { cn } from '@/lib/cn'
import { DISPLAY_FPS } from '@/lib/transfer/constants'

const MODULE_PIXELS = 10
const DARK_COLOR = '#000000'
const LIGHT_COLOR = '#ffffff'
const QR_LABEL = 'QR code stream'

type QrStreamCanvasProps = {
  matrices: readonly QrMatrix[]
  /** Dense prefix length that is safe to index while encoding is still running. */
  readyCount: number
  gridSize: number
  fps?: number
  className?: string
  label?: string
  onFrameIndex?: (frameIndex: number) => void
}

/**
 * Draws a matrix into a canvas, centered inside a fixed module grid.
 */
const drawMatrix = (
  context: CanvasRenderingContext2D,
  matrix: QrMatrix,
  gridSize: number,
): void => {
  const pixelSize = gridSize * MODULE_PIXELS
  context.fillStyle = LIGHT_COLOR
  context.fillRect(0, 0, pixelSize, pixelSize)
  context.fillStyle = DARK_COLOR

  const offsetModules = Math.floor((gridSize - matrix.size) / 2)
  const { size, modules } = matrix

  for (let row = 0; row < size; row += 1) {
    const rowOffset = row * size

    for (let col = 0; col < size; col += 1) {
      if (modules[rowOffset + col] !== 1) {
        continue
      }

      context.fillRect(
        (col + offsetModules) * MODULE_PIXELS,
        (row + offsetModules) * MODULE_PIXELS,
        MODULE_PIXELS,
        MODULE_PIXELS,
      )
    }
  }
}

/**
 * Plays an encoded QR stream by painting directly to a canvas.
 *
 * Avoids React re-renders on every frame so the optical signal stays stable
 * for phone cameras instead of tearing between commits. Supports a growing
 * `readyCount` so playback can start before the full fountain pool exists.
 */
export const QrStreamCanvas = ({
  matrices,
  readyCount,
  gridSize,
  fps = DISPLAY_FPS,
  className,
  label = QR_LABEL,
  onFrameIndex,
}: QrStreamCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onFrameIndexRef = useRef(onFrameIndex)
  const frameIndexRef = useRef(0)
  const readyCountRef = useRef(readyCount)
  const matricesRef = useRef(matrices)

  useEffect(() => {
    onFrameIndexRef.current = onFrameIndex
  }, [onFrameIndex])

  useEffect(() => {
    readyCountRef.current = readyCount
    matricesRef.current = matrices
  }, [matrices, readyCount])

  const hasFrames = readyCount > 0

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !hasFrames || gridSize <= 0 || fps <= 0) {
      frameIndexRef.current = 0
      return
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    const pixelSize = gridSize * MODULE_PIXELS
    canvas.width = pixelSize
    canvas.height = pixelSize

    if (frameIndexRef.current >= readyCountRef.current) {
      frameIndexRef.current = 0
    }

    let animationFrameId = 0
    let lastSwapAt = 0
    const intervalMs = 1000 / fps

    const firstMatrix = matricesRef.current[frameIndexRef.current]
    if (firstMatrix) {
      drawMatrix(context, firstMatrix, gridSize)
      onFrameIndexRef.current?.(frameIndexRef.current)
    }

    const tick = (timestamp: number) => {
      if (lastSwapAt === 0) {
        lastSwapAt = timestamp
      }

      const liveReadyCount = readyCountRef.current
      const liveMatrices = matricesRef.current

      if (liveReadyCount > 0 && timestamp - lastSwapAt >= intervalMs) {
        lastSwapAt = timestamp

        if (liveReadyCount > 1) {
          frameIndexRef.current =
            (frameIndexRef.current + 1) % liveReadyCount
        } else {
          frameIndexRef.current = 0
        }

        const matrix = liveMatrices[frameIndexRef.current]
        if (matrix) {
          drawMatrix(context, matrix, gridSize)
          onFrameIndexRef.current?.(frameIndexRef.current)
        }
      }

      animationFrameId = window.requestAnimationFrame(tick)
    }

    animationFrameId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(animationFrameId)
    }
  }, [gridSize, fps, hasFrames])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={cn(
        'mx-auto aspect-square w-full max-w-lg bg-white [image-rendering:pixelated]',
        className,
      )}
    />
  )
}
