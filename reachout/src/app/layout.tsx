import 'leaflet/dist/leaflet.css';
import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'
import { Toaster } from 'sonner'
import { AuthContextProvider } from '@/hooks/use-auth'

export const metadata: Metadata = {
  title: 'v0 App',
  description: 'Created with v0',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <AuthContextProvider>
          {children}
          <Toaster
            richColors
            position="top-right"
            expand
            closeButton
          />
        </AuthContextProvider>
      </body>
    </html>
  )
}
