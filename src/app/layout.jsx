import '@/styles/globals.css'
import { AuthProvider } from '@/context/AuthContext'
import FloatingChat from '@/components/ai/FloatingChat'

export const metadata = {
  title: 'UniLaw — Legal Solutions Simplified',
  description: 'Bridging the gap between legal expertise and those who need it most.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body style={{ fontFamily: 'Inter, sans-serif' }}>
        <AuthProvider>
          {children}
          <FloatingChat />
        </AuthProvider>
      </body>
    </html>
  )
}
