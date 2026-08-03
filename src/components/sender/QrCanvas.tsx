import { useEffect, useRef } from 'react'
import type { QrMatrix } from '@/lib/qr/encodeQr'
import { cn } from '@/lib/cn'

const MODULE_PIXELS = 10
const DARK_COLOR = '#000000'
const LIGHT_COLOR = '#ffffff'
const QR_LABEL = 'QR code'

type QrCanvasProps = {
  matrix: QrMatrix
  /**
   * Fixed module grid used for every frame in a stream. Smaller matrices are
   * centered with white padding so metadata/data frames do not change scale.
   */
  gridSize?: number
  className?: string
  label?: string
}

/**
 * Draws a QR matrix onto a crisp, high-contrast canvas for on-screen display.
 *
 * Always renders black modules on a white field so camera scanners get a
 * reliable optical signal regardless of the app theme. Corners stay sharp —
 * rounding would clip the quiet zone and hurt scan reliability.
 */
export const QrCanvas = ({
  matrix,
  gridSize,
  className,
  label = QR_LABEL,
}: QrCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const resolvedGridSize = Math.max(gridSize ?? matrix.size, matrix.size)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const pixelSize = resolvedGridSize * MODULE_PIXELS
    canvas.width = pixelSize
    canvas.height = pixelSize

    const context = canvas.getContext('2d')
    if (!context) {
      return
    }

    context.fillStyle = LIGHT_COLOR
    context.fillRect(0, 0, pixelSize, pixelSize)
    context.fillStyle = DARK_COLOR

    const offsetModules = Math.floor((resolvedGridSize - matrix.size) / 2)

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
  }, [matrix, resolvedGridSize])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={cn(
        'mx-auto aspect-square w-full max-w-md bg-white',
        className,
      )}
    />
  )
}
