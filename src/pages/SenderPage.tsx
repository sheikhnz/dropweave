import { useCallback, useMemo, useState } from 'react'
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
import { formatBytes } from '@/lib/formatBytes'
import { ICON_SIZES } from '@/lib/icons'
import { encodeQrBytes, textToBytes } from '@/lib/qr/encodeQr'

const PAGE_TITLE = 'Send a file'
const PAGE_DESCRIPTION =
  'Load binary data, encode it as a QR code, and display it on screen.'
const READ_ERROR_MESSAGE = 'Could not read that file. Try another one.'
const CLEAR_LABEL = 'Clear'
const BACK_HOME_LABEL = 'Back'
const FILENAME_LABEL = 'Filename'
const SIZE_LABEL = 'Size'
const TOTAL_BYTES_LABEL = 'Total bytes'
const QR_VERSION_LABEL = 'QR version'
const SAMPLE_LABEL = 'Try sample text'
const SAMPLE_TEXT = 'DropWeave'
const SAMPLE_NAME = 'sample.txt'
const QR_SECTION_TITLE = 'QR preview'
const QR_SECTION_DESCRIPTION =
  'Encoded from a Uint8Array in byte mode and rendered on canvas.'
const QR_CANVAS_LABEL = 'Encoded QR code'

type SelectedPayload = {
  name: string
  size: number
  bytes: Uint8Array
}

/**
 * Sender entry point: load binary bytes, encode them as a QR, and preview it.
 *
 * Starts with a small UTF-8 sample so the binary path can be verified before
 * larger file streams are layered on.
 */
export const SenderPage = () => {
  const [payload, setPayload] = useState<SelectedPayload | null>(null)
  const [isReading, setIsReading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const qrMatrix = useMemo(() => {
    if (!payload) {
      return null
    }

    try {
      return encodeQrBytes(payload.bytes)
    } catch (error) {
      return {
        error:
          error instanceof Error ? error.message : READ_ERROR_MESSAGE,
      }
    }
  }, [payload])

  const handleFile = useCallback(async (file: File) => {
    setIsReading(true)
    setErrorMessage(null)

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
    setPayload({
      name: SAMPLE_NAME,
      size: bytes.byteLength,
      bytes,
    })
  }, [])

  const handleClear = useCallback(() => {
    setPayload(null)
    setErrorMessage(null)
  }, [])

  const encodeError =
    qrMatrix && 'error' in qrMatrix ? qrMatrix.error : null
  const matrix =
    qrMatrix && !('error' in qrMatrix) ? qrMatrix : null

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
                {matrix && (
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-foreground-muted">
                      {QR_VERSION_LABEL}
                    </dt>
                    <dd className="text-mono text-foreground">
                      {matrix.version}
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

          {matrix && (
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
              <CardContent>
                <QrCanvas matrix={matrix} label={QR_CANVAS_LABEL} />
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
