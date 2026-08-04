import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { FileDropzone } from '@/components/sender/FileDropzone'
import { QrStreamCanvas } from '@/components/sender/QrStreamCanvas'
import { Button, Label, Slider } from '@/components/ui'
import { formatBytes } from '@/lib/formatBytes'
import { ICON_SIZES } from '@/lib/icons'
import { encodeTransferStreamInWorker } from '@/lib/qr/encodeTransferStreamWorker'
import type { QrMatrix } from '@/lib/qr/encodeQr'
import {
  CHUNK_SIZE,
  CHUNK_SIZE_MAX,
  CHUNK_SIZE_MIN,
  CHUNK_SIZE_STEP,
  DISPLAY_FPS,
  DISPLAY_FPS_MAX,
  DISPLAY_FPS_MIN,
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
const SPEED_LABEL = 'Speed'
const CHUNK_SIZE_LABEL = 'Chunk size'
const ABORT_ERROR_NAME = 'AbortError'
const CHUNK_ENCODE_DEBOUNCE_MS = 250

type SelectedPayload = {
  name: string
  bytes: Uint8Array
}

type EncodedStream = {
  matrices: QrMatrix[]
  totalFrames: number
}

type EncodeStatus = {
  isEncoding: boolean
  error: string | null
}

/**
 * Returns true when an encode request was cancelled on purpose.
 */
const isAbortError = (error: unknown): boolean =>
  error instanceof Error && error.name === ABORT_ERROR_NAME

type TransferSliderProps = {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  valueLabel: string
  disabled?: boolean
  onValueChange: (value: number) => void
}

/**
 * Compact labeled slider for transfer tuning (FPS / chunk size).
 */
const TransferSlider = ({
  id,
  label,
  value,
  min,
  max,
  step,
  valueLabel,
  disabled = false,
  onValueChange,
}: TransferSliderProps) => {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        <span className="text-mono text-foreground-muted">{valueLabel}</span>
      </div>
      <Slider
        id={id}
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onValueChange={onValueChange}
      />
    </div>
  )
}

/**
 * Sender entry point: load binary bytes, encode each framed QR off the main
 * thread, keep the last ready stream on screen while a chunk-size change
 * re-encodes, and play once frames are ready.
 */
export const SenderPage = () => {
  const speedInputId = useId()
  const chunkSizeInputId = useId()
  const [payload, setPayload] = useState<SelectedPayload | null>(null)
  const [isReading, setIsReading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [encodedStream, setEncodedStream] = useState<EncodedStream | null>(null)
  const [encodeStatus, setEncodeStatus] = useState<EncodeStatus>({
    isEncoding: false,
    error: null,
  })
  const [frameIndex, setFrameIndex] = useState(0)
  const [displayFps, setDisplayFps] = useState(DISPLAY_FPS)
  const [chunkSize, setChunkSize] = useState(CHUNK_SIZE)
  const [encodeChunkSize, setEncodeChunkSize] = useState(CHUNK_SIZE)

  useEffect(() => {
    if (chunkSize === encodeChunkSize) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setEncodeChunkSize(chunkSize)
    }, CHUNK_ENCODE_DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [chunkSize, encodeChunkSize])

  useEffect(() => {
    if (!payload) {
      setEncodedStream(null)
      setEncodeStatus({ isEncoding: false, error: null })
      return
    }

    const abortController = new AbortController()
    let nextMatrices: QrMatrix[] = []
    let nextTotalFrames: number | null = null

    setEncodeStatus({ isEncoding: true, error: null })
    setFrameIndex(0)

    const encode = async () => {
      try {
        await encodeTransferStreamInWorker(
          {
            name: payload.name,
            bytes: payload.bytes,
            chunkSize: encodeChunkSize,
          },
          {
            signal: abortController.signal,
            onMeta: (totalFrames) => {
              nextTotalFrames = totalFrames
              nextMatrices = new Array(totalFrames)
            },
            onFrame: (nextFrameIndex, matrix) => {
              nextMatrices[nextFrameIndex] = matrix
            },
          },
        )

        if (abortController.signal.aborted) {
          return
        }

        const totalFrames = nextTotalFrames ?? nextMatrices.length
        const matrices = nextMatrices.slice(0, totalFrames)

        if (
          matrices.length !== totalFrames ||
          matrices.some((matrix) => matrix == null)
        ) {
          setEncodeStatus({
            isEncoding: false,
            error: ENCODE_ERROR_MESSAGE,
          })
          return
        }

        setEncodedStream({ matrices, totalFrames })
        setEncodeStatus({ isEncoding: false, error: null })
      } catch (error) {
        if (abortController.signal.aborted || isAbortError(error)) {
          return
        }

        setEncodeStatus({
          isEncoding: false,
          error: error instanceof Error ? error.message : ENCODE_ERROR_MESSAGE,
        })
      }
    }

    void encode()

    return () => {
      abortController.abort()
    }
  }, [payload, encodeChunkSize])

  const playbackReady = encodedStream !== null
  const readyMatrices = encodedStream?.matrices ?? []
  const totalFrames = encodedStream?.totalFrames ?? 0

  const qrGridSize = useMemo(
    () =>
      (encodedStream?.matrices ?? []).reduce(
        (largest, matrix) => Math.max(largest, matrix.size),
        0,
      ),
    [encodedStream],
  )

  const handleFile = useCallback(async (file: File) => {
    setIsReading(true)
    setErrorMessage(null)
    setEncodedStream(null)
    setEncodeStatus({ isEncoding: false, error: null })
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
    setEncodeStatus({ isEncoding: false, error: null })
    setErrorMessage(null)
    setFrameIndex(0)
  }, [])

  const handleFrameIndex = useCallback((nextIndex: number) => {
    setFrameIndex(nextIndex)
  }, [])

  const handleDisplayFps = useCallback((value: number) => {
    setDisplayFps(value)
  }, [])

  const handleChunkSize = useCallback((value: number) => {
    setChunkSize(value)
  }, [])

  const encodeError = encodeStatus.error
  const displayFrameNumber =
    playbackReady && totalFrames > 0 ? frameIndex + 1 : 0
  const showInitialEncoding = Boolean(payload) && !playbackReady && !encodeError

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
            <p className="text-small text-foreground-muted">
              {PAGE_DESCRIPTION}
            </p>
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
              <TransferSlider
                id={speedInputId}
                label={SPEED_LABEL}
                value={displayFps}
                min={DISPLAY_FPS_MIN}
                max={DISPLAY_FPS_MAX}
                step={1}
                valueLabel={`${displayFps} FPS`}
                onValueChange={handleDisplayFps}
              />
              <TransferSlider
                id={chunkSizeInputId}
                label={CHUNK_SIZE_LABEL}
                value={chunkSize}
                min={CHUNK_SIZE_MIN}
                max={CHUNK_SIZE_MAX}
                step={CHUNK_SIZE_STEP}
                valueLabel={
                  encodeStatus.isEncoding
                    ? `${chunkSize} B · ${ENCODING_LABEL}`
                    : `${chunkSize} B`
                }
                onValueChange={handleChunkSize}
              />
              <p
                className="text-center text-mono text-foreground-muted"
                aria-live="polite"
              >
                Frame {displayFrameNumber} / {totalFrames}
              </p>
              <p className="max-w-full truncate text-center text-small text-foreground-muted">
                {payload.name}
              </p>
            </>
          ) : (
            !encodeError &&
            showInitialEncoding && (
              <p
                className="text-small text-foreground-muted"
                aria-live="polite"
              >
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
