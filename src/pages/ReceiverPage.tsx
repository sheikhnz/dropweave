import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { CameraPreview } from '@/components/receiver/CameraPreview'
import { Button } from '@/components/ui'
import { ICON_SIZES } from '@/lib/icons'

const PAGE_TITLE = 'Receive a file'
const PAGE_DESCRIPTION =
  'Point the camera at the sending screen. Decoding comes next.'
const BACK_HOME_LABEL = 'Back'

/**
 * Receiver entry point: open the camera and show a live preview.
 *
 * Stops short of QR decoding so the transfer pipeline can be layered on later.
 */
export const ReceiverPage = () => {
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

      <CameraPreview />
    </main>
  )
}
