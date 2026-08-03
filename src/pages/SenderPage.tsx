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
import { encodeQrBytes, textToBytes } from '@/lib/qr/encodeQr'
import type { QrMatrix } from '@/lib/qr/encodeQr'
import { chunkFile } from '@/lib/transfer/chunkFile'
import { CHUNK_SIZE, DISPLAY_FPS } from '@/lib/transfer/constants'
import { packFrame } from '@/lib/transfer/frameCodec'
import { hashFile } from '@/lib/transfer/hashFile'
import { packMetadata } from '@/lib/transfer/metadataCodec'

const PAGE_TITLE = 'Send a file'
const PAGE_DESCRIPTION =
  'Load binary data, split it into 512-byte chunks, and stream each chunk as a QR code.'
const READ_ERROR_MESSAGE = 'Could not read that file. Try another one.'
const ENCODE_ERROR_MESSAGE = 'Could not encode that file for transfer.'
const CLEAR_LABEL = 'Clear'
const BACK_HOME_LABEL = 'Back'
const FILENAME_LABEL = 'Filename'
const SIZE_LABEL = 'Size'
const TOTAL_BYTES_LABEL = 'Total bytes'
const CHUNK_SIZE_LABEL = 'Chunk size'
const TOTAL_FRAMES_LABEL = 'Total frames'
const CURRENT_FRAME_LABEL = 'Current frame'
const FRAME_RATE_LABEL = 'Frame rate'
const SAMPLE_LABEL = 'Try sample text'
const SAMPLE_TEXT = 'DropWeave'
const SAMPLE_NAME = 'sample.txt'
const QR_SECTION_TITLE = 'QR stream'
const QR_SECTION_DESCRIPTION =
  'Frame 0 carries filename and SHA-256; each following 512-byte chunk is one QR at 15 FPS.'
const QR_CANVAS_LABEL = 'Encoded QR code stream'

type SelectedPayload = {
  name: string
  size: number
  bytes: Uint8Array
}

type EncodedStream =
  | { matrices: QrMatrix[]; error: null }
  | { matrices: null; error: string }

/**
 * Builds the framed QR matrix stream: metadata as frame 0, then data chunks.
 */
/**
 * Generates a random unsigned 32-bit session id for one transfer stream.
 */
const createSessionId = (): number => crypto.getRandomValues(new Uint32Array(1))[0]!

const encodeTransferStream = async (
  payload: SelectedPayload,
): Promise<QrMatrix[]> => {
  const sha256 = await hashFile(payload.bytes)
  const metadata = packMetadata({
    fileSize: payload.bytes.byteLength,
    sha256,
    fileName: payload.name,
  })
  const dataChunks = chunkFile(payload.bytes)
  const totalFrames = dataChunks.length + 1
  const sessionId = createSessionId()

  const matrices: QrMatrix[] = [
    encodeQrBytes(
      packFrame({
        sessionId,
        frameIndex: 0,
        totalFrames,
        payload: metadata,
      }),
    ),
  ]

  for (let chunkIndex = 0; chunkIndex < dataChunks.length; chunkIndex += 1) {
    matrices.push(
      encodeQrBytes(
        packFrame({
          sessionId,
          frameIndex: chunkIndex + 1,
          totalFrames,
          payload: dataChunks[chunkIndex]!,
        }),
      ),
    )
  }

  return matrices
}

/**
 * Sender entry point: load binary bytes, attach integrity metadata, chunk the
 * file, encode each frame as a QR, and play the resulting stream on screen.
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

    let isCancelled = false

    const encode = async () => {
      try {
        const matrices = await encodeTransferStream(payload)

        if (!isCancelled) {
          setEncodedStream({ matrices, error: null })
        }
      } catch (error) {
        if (!isCancelled) {
          setEncodedStream({
            matrices: null,
            error:
              error instanceof Error ? error.message : ENCODE_ERROR_MESSAGE,
          })
        }
      }
    }

    void encode()

    return () => {
      isCancelled = true
    }
  }, [payload])

  const matrices = encodedStream?.matrices ?? []
  const frameIndex = useQrPlayback({
    frameCount: matrices.length,
    fps: DISPLAY_FPS,
    enabled: matrices.length > 0,
  })
  const currentMatrix = matrices[frameIndex] ?? null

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
  const totalFrames = matrices.length
  const displayFrameNumber = totalFrames > 0 ? frameIndex + 1 : 0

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
                  <dt className="text-foreground-muted">{CHUNK_SIZE_LABEL}</dt>
                  <dd className="text-mono text-foreground">
                    {CHUNK_SIZE.toLocaleString()} B
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-foreground-muted">{TOTAL_FRAMES_LABEL}</dt>
                  <dd className="text-mono text-foreground">
                    {totalFrames > 0 ? totalFrames.toLocaleString() : '—'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-foreground-muted">{FRAME_RATE_LABEL}</dt>
                  <dd className="text-mono text-foreground">
                    {DISPLAY_FPS} FPS
                  </dd>
                </div>
                {totalFrames > 0 && (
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
