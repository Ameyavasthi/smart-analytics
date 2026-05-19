import { useState } from 'react'
import Navbar from './components/Navbar'
import Upload from './components/Upload'
import Dashboard from './components/Dashboard'

export default function App() {
  const [uploadData, setUploadData] = useState(null)

  const handleUploadSuccess = (data) => {
    setUploadData(data)
  }

  const handleReset = () => {
    setUploadData(null)
  }

  return (
    <div className="relative min-h-screen bg-navy-950">
      {/* Radial glow background */}
      <div
        className="pointer-events-none fixed inset-0 opacity-50"
        style={{
          background:
            'radial-gradient(ellipse 80% 40% at 50% 0%, rgba(0,180,216,0.07) 0%, transparent 70%)',
        }}
      />

      {/* Grid pattern */}
      <div
        className="pointer-events-none fixed inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,180,216,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,180,216,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10">
        <Navbar
          hasData={!!uploadData}
          onReset={handleReset}
          filename={uploadData?.filename}
        />

        <main>
          {!uploadData ? (
            <Upload onUploadSuccess={handleUploadSuccess} />
          ) : (
            <Dashboard uploadData={uploadData} />
          )}
        </main>
      </div>
    </div>
  )
}
