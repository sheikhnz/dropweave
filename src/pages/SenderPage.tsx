import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { FileDropzone } from '@/components/sender/FileDropzone'
import { QrStreamCanvas } from '@/components/sender/QrStreamCanvas'
import { Button } from '@/components/ui'
import { formatBytes } from '@/lib/formatBytes'
import { ICON_SIZES } from '@/lib/icons'
import { encodeTransferStreamInWorker } from '@/lib/qr/encodeTransferStreamWorker'
import type { QrMatrix } from '@/lib/qr/encodeQr'
import {
  DISPLAY_FPS,
  DISPLAY_FPS_SLOW,
  MAX_TRANSFER_BYTES,
} from '@/lib/transfer/constants'

const PAGE_TITLE = 'Send a file'
const PAGE_DESCRIPTION =
  'Load binary data, encode it with LT fountain codes, and stream QR packets.'
const READ_ERROR_MESSAGE = 'Could not read that file. Try another one.'
const ENCODE_ERROR_MESSAGE = 'Could not encode that file for transfer.'
const FILE_TOO_LARGE_MESSAGE = `Files larger than ${formatBytes(MAX_TRANSFER_BYTES)} are too big for reliable optical transfer. Try a smaller image or compress it first.`
const ENCODING_LABEL = 'Encoding…'
const CLEAR_LABEL = 'Clear'
const BACK_HOME_LABEL = 'Back'
const QR_CANVAS_LABEL = 'Encoded QR code stream'
const SPEED_FAST_LABEL = 'Fast'
const SPEED_SLOW_LABEL = 'Slow'
const ABORT_ERROR_NAME = 'AbortError'

type SendSpeed = 'fast' | 'slow'

type SelectedPayload = {
  name: string
  bytes: Uint8Array
}

type EncodedStream = {
  matrices: QrMatrix[]
  totalFrames: number | null
  isComplete: boolean
  error: string | null
}

const EMPTY_ENCODED_STREAM: EncodedStream = {
  matrices: [],
  totalFrames: null,
  isComplete: false,
  error: null,
}

/**
 * Returns true when an encode request was cancelled on purpose.
 */
const isAbortError = (error: unknown): boolean =>
  error instanceof Error && error.name === ABORT_ERROR_NAME

/**
 * Sender entry point: load binary bytes, encode each framed QR off the main
 * thread, accumulate matrices as the worker produces them, and play the stream
 * once encoding finishes.
 */
export const SenderPage = () => {
  const [payload, setPayload] = useState<SelectedPayload | null>(null)
  const [isReading, setIsReading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [encodedStream, setEncodedStream] = useState<EncodedStream | null>(null)
  const [frameIndex, setFrameIndex] = useState(0)
  const [sendSpeed, setSendSpeed] = useState<SendSpeed>('slow')
  const displayFps = sendSpeed === 'fast' ? DISPLAY_FPS : DISPLAY_FPS_SLOW

  useEffect(() => {
    if (!payload) {
      setEncodedStream(null)
      return
    }

    const abortController = new AbortController()

    setEncodedStream(EMPTY_ENCODED_STREAM)
    setFrameIndex(0)

    const encode = async () => {
      try {
        await encodeTransferStreamInWorker(
          { name: payload.name, bytes: payload.bytes },
          {
            signal: abortController.signal,
            onMeta: (totalFrames) => {
              setEncodedStream((current) => ({
                matrices: current?.matrices ?? [],
                totalFrames,
                isComplete: false,
                error: null,
              }))
            },
            onFrame: (nextFrameIndex, matrix) => {
              setEncodedStream((current) => {
                const nextMatrices = [...(current?.matrices ?? [])]
                nextMatrices[nextFrameIndex] = matrix

                return {
                  matrices: nextMatrices,
                  totalFrames: current?.totalFrames ?? null,
                  isComplete: false,
                  error: null,
                }
              })
            },
          },
        )

        if (!abortController.signal.aborted) {
          setEncodedStream((current) => ({
            matrices: current?.matrices ?? [],
            totalFrames: current?.totalFrames ?? current?.matrices.length ?? 0,
            isComplete: true,
            error: null,
          }))
        }
      } catch (error) {
        if (abortController.signal.aborted || isAbortError(error)) {
          return
        }

        setEncodedStream({
          matrices: [],
          totalFrames: null,
          isComplete: false,
          error:
            error instanceof Error ? error.message : ENCODE_ERROR_MESSAGE,
        })
      }
    }

    void encode()

    return () => {
      abortController.abort()
    }
  }, [payload])

  const matrices = encodedStream?.matrices ?? []
  const expectedTotalFrames = encodedStream?.totalFrames ?? null
  const isEncodeComplete = encodedStream?.isComplete === true
  const playbackReady =
    isEncodeComplete &&
    expectedTotalFrames !== null &&
    matrices.length === expectedTotalFrames &&
    matrices.every((matrix) => matrix != null)

  const readyMatrices = useMemo(
    () => (playbackReady ? matrices : []),
    [playbackReady, matrices],
  )

  const qrGridSize = useMemo(
    () =>
      readyMatrices.reduce(
        (largest, matrix) => Math.max(largest, matrix.size),
        0,
      ),
    [readyMatrices],
  )

  const handleFile = useCallback(async (file: File) => {
    setIsReading(true)
    setErrorMessage(null)
    setEncodedStream(null)
    setPayload(null)

    if (file.size > MAX_TRANSFER_BYTES) {
      setErrorMessage(FILE_TOO_LARGE_MESSAGE)
      setIsReading(false)
      return
    }

    try {
      const buffer = await file.arrayBuffer()
      const bytes = new Uint8Array(buffer)

      setPayload({
        name: file.name,
        bytes,
      })
    } catch {
      setPayload(null)
      setErrorMessage(READ_ERROR_MESSAGE)
    } finally {
      setIsReading(false)
    }
  }, [])

  const handleClear = useCallback(() => {
    setPayload(null)
    setEncodedStream(null)
    setErrorMessage(null)
    setFrameIndex(0)
  }, [])

  const handleFrameIndex = useCallback((nextIndex: number) => {
    setFrameIndex(nextIndex)
  }, [])

  const encodeError = encodedStream?.error ?? null
  const totalFrames = expectedTotalFrames ?? 0
  const displayFrameNumber =
    playbackReady && totalFrames > 0 ? frameIndex + 1 : 0

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-6 px-4 py-8 sm:px-6">
      {!payload && (
        <div className="flex flex-col gap-3">
          <Button asChild variant="ghost" size="sm" className="w-fit">
            <Link to="/">
              <ArrowLeft
                size={ICON_SIZES.sm}
                aria-hidden="true"
                className="shrink-0"
              />
              {BACK_HOME_LABEL}
            </Link>
          </Button>

          <div className="flex flex-col gap-1">
            <h1 className="text-title text-foreground">{PAGE_TITLE}</h1>
            <p className="text-small text-foreground-muted">{PAGE_DESCRIPTION}</p>
          </div>
        </div>
      )}

      {payload ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <div className="flex w-full items-center justify-between gap-3">
            <Button asChild variant="ghost" size="sm" className="w-fit">
              <Link to="/">
                <ArrowLeft
                  size={ICON_SIZES.sm}
                  aria-hidden="true"
                  className="shrink-0"
                />
                {BACK_HOME_LABEL}
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleClear}>
              {CLEAR_LABEL}
            </Button>
          </div>

          {playbackReady ? (
            <>
              <QrStreamCanvas
                matrices={readyMatrices}
                gridSize={qrGridSize}
                fps={displayFps}
                label={QR_CANVAS_LABEL}
                onFrameIndex={handleFrameIndex}
              />
              <div className="flex items-center gap-2">
                <Button
                  variant={sendSpeed === 'fast' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setSendSpeed('fast')}
                >
                  {SPEED_FAST_LABEL}
                </Button>
                <Button
                  variant={sendSpeed === 'slow' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setSendSpeed('slow')}
                >
                  {SPEED_SLOW_LABEL}
                </Button>
              </div>
              <p
                className="text-center text-mono text-foreground-muted"
                aria-live="polite"
              >
                Frame {displayFrameNumber} / {totalFrames} · {displayFps} FPS
              </p>
              <p className="max-w-full truncate text-center text-small text-foreground-muted">
                {payload.name}
              </p>
            </>
          ) : (
            !encodeError && (
              <p className="text-small text-foreground-muted" aria-live="polite">
                {ENCODING_LABEL}
              </p>
            )
          )}
        </div>
      ) : (
        <FileDropzone disabled={isReading} onFile={handleFile} />
      )}

      {(errorMessage || encodeError) && (
        <p className="text-small text-danger" role="alert">
          {errorMessage ?? encodeError}
        </p>
      )}
    </main>
  )
}
