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

  for (let row = 0; row < matrix.size; row += 1) {
    const modules = matrix.modules[row]
    if (!modules) {
      continue
    }

    for (let col = 0; col < matrix.size; col += 1) {
      if (!modules[col]) {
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
 * for phone cameras instead of tearing between commits.
 */
export const QrStreamCanvas = ({
  matrices,
  gridSize,
  fps = DISPLAY_FPS,
  className,
  label = QR_LABEL,
  onFrameIndex,
}: QrStreamCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onFrameIndexRef = useRef(onFrameIndex)

  useEffect(() => {
    onFrameIndexRef.current = onFrameIndex
  }, [onFrameIndex])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || matrices.length === 0 || gridSize <= 0 || fps <= 0) {
      return
    }

    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    const pixelSize = gridSize * MODULE_PIXELS
    canvas.width = pixelSize
    canvas.height = pixelSize

    let frameIndex = 0
    let animationFrameId = 0
    let lastSwapAt = 0
    const intervalMs = 1000 / fps

    drawMatrix(context, matrices[0]!, gridSize)
    onFrameIndexRef.current?.(0)

    const tick = (timestamp: number) => {
      if (lastSwapAt === 0) {
        lastSwapAt = timestamp
      }

      if (timestamp - lastSwapAt >= intervalMs) {
        lastSwapAt = timestamp
        frameIndex = (frameIndex + 1) % matrices.length
        const matrix = matrices[frameIndex]
        if (matrix) {
          drawMatrix(context, matrix, gridSize)
          onFrameIndexRef.current?.(frameIndex)
        }
      }

      animationFrameId = window.requestAnimationFrame(tick)
    }

    animationFrameId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(animationFrameId)
    }
  }, [matrices, gridSize, fps])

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
