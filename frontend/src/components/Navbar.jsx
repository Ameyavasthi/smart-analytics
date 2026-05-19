import { Activity, Database, FileText, Github, Zap } from 'lucide-react'

export default function Navbar({ hasData, onReset, filename }) {
  return (
    <header className="sticky top-0 z-50 border-b border-navy-700 bg-navy-900/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4 md:px-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 shadow-glow">
            <Activity size={16} className="text-white" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-base font-bold text-white">DataLens</span>
            <span className="hidden text-xs font-medium text-slate-500 sm:inline">Analytics</span>
          </div>
        </div>

        {/* Center: Active file indicator */}
        {hasData && filename && (
          <div className="hidden items-center gap-2 rounded-full border border-cyan-800/50 bg-cyan-950/40 px-3 py-1 md:flex">
            <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
            <span className="font-mono text-xs text-cyan-300">{filename}</span>
          </div>
        )}

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {hasData && (
            <button
              onClick={onReset}
              className="btn-ghost text-xs"
              title="Upload new file"
            >
              <Database size={13} />
              <span className="hidden sm:inline">New Dataset</span>
            </button>
          )}
          <div className="flex items-center gap-1.5 rounded-lg border border-navy-600 bg-navy-800 px-3 py-1.5">
            <Zap size={12} className="text-cyan-400" />
            <span className="font-mono text-xs text-slate-400">v1.0</span>
          </div>
        </div>
      </div>
    </header>
  )
}
