import { Link } from 'react-router'
import { Download, FileUp, QrCode } from 'lucide-react'
import { Badge, Button } from '@/components/ui'

const SEND_CTA_LABEL = 'Send a file'
const RECEIVE_CTA_LABEL = 'Receive a file'

/**
 * Root page shell. Application feature UI will live here and in sibling pages.
 */
export const HomePage = () => {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <Badge tone="neutral" icon={QrCode}>
        Optical file transfer
      </Badge>

      <div className="flex flex-col gap-3">
        <h1 className="text-display text-foreground">DropWeave</h1>
        <p className="max-w-md text-body text-foreground-muted">
          Send files between any two devices with a screen and a camera, using
          nothing but light.
        </p>
      </div>

      <div className="flex w-full max-w-xs flex-col gap-3">
        <Button asChild variant="primary" fullWidth leadingIcon={FileUp}>
          <Link to="/send">{SEND_CTA_LABEL}</Link>
        </Button>
        <Button asChild variant="secondary" fullWidth leadingIcon={Download}>
          <Link to="/receive">{RECEIVE_CTA_LABEL}</Link>
        </Button>
      </div>
    </main>
  )
}
