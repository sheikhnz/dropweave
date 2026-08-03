import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, File as FileIcon } from 'lucide-react'
import { FileDropzone } from '@/components/sender/FileDropzone'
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

const PAGE_TITLE = 'Send a file'
const PAGE_DESCRIPTION =
  'Choose a file to load into memory. QR streaming comes next.'
const READ_ERROR_MESSAGE = 'Could not read that file. Try another one.'
const CLEAR_LABEL = 'Clear'
const BACK_HOME_LABEL = 'Back'
const FILENAME_LABEL = 'Filename'
const SIZE_LABEL = 'Size'
const TOTAL_BYTES_LABEL = 'Total bytes'

type SelectedFile = {
  name: string
  size: number
  bytes: Uint8Array
}

/**
 * Sender entry point: pick a local file, read it as binary, and preview metadata.
 *
 * Stops short of QR encoding so the transfer pipeline can be layered on later.
 */
export const SenderPage = () => {
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null)
  const [isReading, setIsReading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleFile = useCallback(async (file: File) => {
    setIsReading(true)
    setErrorMessage(null)

    try {
      const buffer = await file.arrayBuffer()
      const bytes = new Uint8Array(buffer)

      setSelectedFile({
        name: file.name,
        size: file.size,
        bytes,
      })
    } catch {
      setSelectedFile(null)
      setErrorMessage(READ_ERROR_MESSAGE)
    } finally {
      setIsReading(false)
    }
  }, [])

  const handleClear = useCallback(() => {
    setSelectedFile(null)
    setErrorMessage(null)
  }, [])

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

      {selectedFile ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileIcon
                aria-hidden="true"
                className="size-5 shrink-0 text-foreground-subtle"
              />
              <span className="truncate">{selectedFile.name}</span>
            </CardTitle>
            <CardDescription>File loaded into memory</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="flex flex-col gap-3 text-small">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-foreground-muted">{FILENAME_LABEL}</dt>
                <dd className="truncate text-right text-foreground">
                  {selectedFile.name}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-foreground-muted">{SIZE_LABEL}</dt>
                <dd className="text-foreground">
                  {formatBytes(selectedFile.size)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-foreground-muted">{TOTAL_BYTES_LABEL}</dt>
                <dd className="text-mono text-foreground">
                  {selectedFile.bytes.byteLength.toLocaleString()}
                </dd>
              </div>
            </dl>
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm" onClick={handleClear}>
              {CLEAR_LABEL}
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <FileDropzone disabled={isReading} onFile={handleFile} />
      )}

      {errorMessage && (
        <p className="text-small text-danger" role="alert">
          {errorMessage}
        </p>
      )}
    </main>
  )
}
