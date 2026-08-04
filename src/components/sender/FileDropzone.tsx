import { useCallback, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, KeyboardEvent } from 'react'
import { FileUp } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui'
import { cn } from '@/lib/cn'

const DROPZONE_TITLE = 'Choose a file'
const DROPZONE_DESCRIPTION =
  'Drag and drop a file here, or browse to begin an optical transfer.'
const CHOOSE_FILE_LABEL = 'Choose file'
const DROPZONE_HINT = 'Drop a file to load it'

type FileDropzoneProps = {
  disabled?: boolean
  onFile: (file: File) => void
}

/**
 * Drop target and click-to-browse control for selecting a single local file.
 *
 * Owns drag-state highlighting and the hidden file input. The parent receives
 * the raw `File` and is responsible for reading it into binary form.
 */
export const FileDropzone = ({
  disabled = false,
  onFile,
}: FileDropzoneProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const openFilePicker = useCallback(() => {
    if (disabled) {
      return
    }

    inputRef.current?.click()
  }, [disabled])

  const acceptFile = useCallback(
    (file: File | undefined) => {
      if (disabled || !file) {
        return
      }

      onFile(file)
    },
    [disabled, onFile],
  )

  const handleDragEnter = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      event.stopPropagation()

      if (disabled) {
        return
      }

      setIsDragging(true)
    },
    [disabled],
  )

  const handleDragOver = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      event.stopPropagation()

      if (disabled) {
        return
      }

      setIsDragging(true)
    },
    [disabled],
  )

  const handleDragLeave = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()

    const nextTarget = event.relatedTarget
    if (
      nextTarget instanceof Node &&
      event.currentTarget.contains(nextTarget)
    ) {
      return
    }

    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      event.stopPropagation()
      setIsDragging(false)

      const file = event.dataTransfer.files.item(0) ?? undefined
      acceptFile(file)
    },
    [acceptFile],
  )

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.item(0) ?? undefined
      acceptFile(file)
      event.target.value = ''
    },
    [acceptFile],
  )

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        openFilePicker()
      }
    },
    [openFilePicker],
  )

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label={DROPZONE_TITLE}
      onClick={openFilePicker}
      onKeyDown={handleKeyDown}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'rounded-md border border-dashed border-border bg-surface transition-colors duration-fast ease-standard focus-ring',
        isDragging && 'border-border-strong bg-surface-hover',
        disabled && 'pointer-events-none opacity-60',
      )}
    >
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        tabIndex={-1}
        disabled={disabled}
        onChange={handleInputChange}
      />

      <EmptyState
        icon={FileUp}
        title={isDragging ? DROPZONE_HINT : DROPZONE_TITLE}
        description={DROPZONE_DESCRIPTION}
        action={
          <Button
            variant="primary"
            size="sm"
            leadingIcon={FileUp}
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation()
              openFilePicker()
            }}
          >
            {CHOOSE_FILE_LABEL}
          </Button>
        }
      />
    </div>
  )
}
