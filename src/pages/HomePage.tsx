import { QrCode } from 'lucide-react'
import { Badge } from '@/components/ui'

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
    </main>
  )
}
