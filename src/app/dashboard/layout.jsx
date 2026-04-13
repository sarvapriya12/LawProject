import Navbar from '@/components/layout/Navbar'
import Sidebar from '@/components/layout/Sidebar'

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen" style={{ background: '#e8eaef', fontFamily: 'Inter, sans-serif' }}>
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 max-w-5xl">
          {children}
        </main>
      </div>
    </div>
  )
}
