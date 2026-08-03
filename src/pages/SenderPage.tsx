import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, File as FileIcon, QrCode } from 'lucide-react'
import { FileDropzone } from '@/components/sender/FileDropzone'
import { QrCanvas } from '@/components/sender/QrCanvas'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui'
import { useQrPlayback } from '@/hooks/useQrPlayback'
import { formatBytes } from '@/lib/formatBytes'
import { ICON_SIZES } from '@/lib/icons'
import { encodeTransferStreamInWorker } from '@/lib/qr/encodeTransferStreamWorker'
import { textToBytes } from '@/lib/qr/encodeQr'
import type { QrMatrix } from '@/lib/qr/encodeQr'
import { CHUNK_SIZE, DISPLAY_FPS } from '@/lib/transfer/constants'

const PAGE_TITLE = 'Send a file'
const PAGE_DESCRIPTION =
  'Load binary data, encode it with LT fountain codes, and stream QR packets.'
const READ_ERROR_MESSAGE = 'Could not read that file. Try another one.'
const ENCODE_ERROR_MESSAGE = 'Could not encode that file for transfer.'
const CLEAR_LABEL = 'Clear'
const BACK_HOME_LABEL = 'Back'
const FILENAME_LABEL = 'Filename'
const SIZE_LABEL = 'Size'
const TOTAL_BYTES_LABEL = 'Total bytes'
const BLOCK_SIZE_LABEL = 'Block size'
const TOTAL_FRAMES_LABEL = 'Total frames'
const CURRENT_FRAME_LABEL = 'Current frame'
const FRAME_RATE_LABEL = 'Frame rate'
const SAMPLE_LABEL = 'Try sample text'
const SAMPLE_TEXT = 'DropWeave'
const SAMPLE_NAME = 'sample.txt'
const QR_SECTION_TITLE = 'QR stream'
const QR_SECTION_DESCRIPTION =
  'Metadata beacons carry filename and SHA-256; LT fountain packets reconstruct the file from any sufficient set at 15 FPS.'
const QR_CANVAS_LABEL = 'Encoded QR code stream'
const ABORT_ERROR_NAME = 'AbortError'

type SelectedPayload = {
  name: string
  size: number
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

  useEffect(() => {
    if (!payload) {
      setEncodedStream(null)
      return
    }

    const abortController = new AbortController()

    setEncodedStream(EMPTY_ENCODED_STREAM)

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
            onFrame: (frameIndex, matrix) => {
              setEncodedStream((current) => {
                const nextMatrices = [...(current?.matrices ?? [])]
                nextMatrices[frameIndex] = matrix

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

  const frameIndex = useQrPlayback({
    frameCount: playbackReady ? matrices.length : 0,
    fps: DISPLAY_FPS,
    enabled: playbackReady,
  })
  const currentMatrix = playbackReady ? (matrices[frameIndex] ?? null) : null

  const handleFile = useCallback(async (file: File) => {
    setIsReading(true)
    setErrorMessage(null)
    setEncodedStream(null)

    try {
      const buffer = await file.arrayBuffer()
      const bytes = new Uint8Array(buffer)

      setPayload({
        name: file.name,
        size: file.size,
        bytes,
      })
    } catch {
      setPayload(null)
      setErrorMessage(READ_ERROR_MESSAGE)
    } finally {
      setIsReading(false)
    }
  }, [])

  const handleSample = useCallback(() => {
    const bytes = textToBytes(SAMPLE_TEXT)

    setErrorMessage(null)
    setEncodedStream(null)
    setPayload({
      name: SAMPLE_NAME,
      size: bytes.byteLength,
      bytes,
    })
  }, [])

  const handleClear = useCallback(() => {
    setPayload(null)
    setEncodedStream(null)
    setErrorMessage(null)
  }, [])

  const encodeError = encodedStream?.error ?? null
  const totalFrames = expectedTotalFrames ?? 0
  const displayFrameNumber =
    playbackReady && totalFrames > 0 ? frameIndex + 1 : 0

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-6 px-6 py-10">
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

      {payload ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileIcon
                  aria-hidden="true"
                  className="size-5 shrink-0 text-foreground-subtle"
                />
                <span className="truncate">{payload.name}</span>
              </CardTitle>
              <CardDescription>Binary payload loaded</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-3 text-small">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-foreground-muted">{FILENAME_LABEL}</dt>
                  <dd className="truncate text-right text-foreground">
                    {payload.name}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-foreground-muted">{SIZE_LABEL}</dt>
                  <dd className="text-foreground">
                    {formatBytes(payload.size)}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-foreground-muted">{TOTAL_BYTES_LABEL}</dt>
                  <dd className="text-mono text-foreground">
                    {payload.bytes.byteLength.toLocaleString()}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-foreground-muted">{BLOCK_SIZE_LABEL}</dt>
                  <dd className="text-mono text-foreground">
                    {CHUNK_SIZE.toLocaleString()} B
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-foreground-muted">{TOTAL_FRAMES_LABEL}</dt>
                  <dd className="text-mono text-foreground">
                    {expectedTotalFrames !== null
                      ? expectedTotalFrames.toLocaleString()
                      : '—'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-foreground-muted">{FRAME_RATE_LABEL}</dt>
                  <dd className="text-mono text-foreground">
                    {DISPLAY_FPS} FPS
                  </dd>
                </div>
                {playbackReady && (
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-foreground-muted">
                      {CURRENT_FRAME_LABEL}
                    </dt>
                    <dd className="text-mono text-foreground">
                      Frame {displayFrameNumber} / {totalFrames}
                    </dd>
                  </div>
                )}
              </dl>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" size="sm" onClick={handleClear}>
                {CLEAR_LABEL}
              </Button>
            </CardFooter>
          </Card>

          {currentMatrix && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode
                    aria-hidden="true"
                    className="size-5 shrink-0 text-foreground-subtle"
                  />
                  {QR_SECTION_TITLE}
                </CardTitle>
                <CardDescription>{QR_SECTION_DESCRIPTION}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <QrCanvas matrix={currentMatrix} label={QR_CANVAS_LABEL} />
                <p
                  className="text-center text-mono text-foreground"
                  aria-live="polite"
                >
                  Frame {displayFrameNumber} / {totalFrames}
                </p>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <div className="flex flex-col gap-3">
          <FileDropzone disabled={isReading} onFile={handleFile} />
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={QrCode}
            onClick={handleSample}
            className="w-fit"
          >
            {SAMPLE_LABEL}
          </Button>
        </div>
      )}

      {(errorMessage || encodeError) && (
        <p className="text-small text-danger" role="alert">
          {errorMessage ?? encodeError}
        </p>
      )}
    </main>
  )
}
