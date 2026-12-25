import { NutiProvider } from '@nuti/shared/react'
import { RouterProvider } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import { ToastProvider } from './contexts/ToastContext.jsx'
import { router } from './routes/router.jsx'
import { nuti } from './services/nuti.js'

export default function App() {
  return (
    <ThemeProvider>
      <NutiProvider client={nuti}>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </NutiProvider>
    </ThemeProvider>
  )
}
