import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { HomePage } from '@/pages/HomePage'
import { DesignSystemPage } from '@/pages/DesignSystemPage'
import { ReceiverPage } from '@/pages/ReceiverPage'
import { SenderPage } from '@/pages/SenderPage'
import { ToastProvider } from '@/providers/ToastProvider'
import { TooltipProvider } from '@/components/ui'

/**
 * Application shell and route table.
 *
 * `TooltipProvider` sits at the root so tooltips share a skip-delay window,
 * and `ToastProvider` so `useToast` is reachable from anywhere.
 */
export const App = () => {
  return (
    <BrowserRouter>
      <TooltipProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/send" element={<SenderPage />} />
            <Route path="/receive" element={<ReceiverPage />} />
            <Route path="/design" element={<DesignSystemPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </TooltipProvider>
    </BrowserRouter>
  )
}
