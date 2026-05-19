import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { uploadCSV } from '../api/api'
import {
  CloudUpload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Table2,
  Columns,
  HardDrive,
} from 'lucide-react'

const MAX_SIZE_MB = 50

export default function Upload({ onUploadSuccess }) {
  const [status, setStatus] = useState('idle') // idle | uploading | success | error
  const [progress, setProgress] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [result, setResult] = useState(null)

  const processUpload = useCallback(
    async (file) => {
      setSelectedFile(file)
      setStatus('uploading')
      setProgress(0)
      setErrorMsg('')
      setResult(null)

      try {
        const res = await uploadCSV(file, (pct) => setProgress(pct))
        setResult(res.data)
        setStatus('success')
        setTimeout(() => onUploadSuccess(res.data), 800)
      } catch (err) {
        setStatus('error')
        setErrorMsg(err.message || 'Upload failed. Please try again.')
      }
    },
    [onUploadSuccess]
  )

  const onDrop = useCallback(
    (accepted, rejected) => {
      if (rejected.length > 0) {
        setStatus('error')
        setErrorMsg(
          rejected[0].errors?.[0]?.message || 'Invalid file. Please upload a CSV file under 50 MB.'
        )
        return
      }
      if (accepted.length > 0) processUpload(accepted[0])
    },
    [processUpload]
  )

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'], 'application/csv': ['.csv'], 'text/plain': ['.csv'] },
    maxFiles: 1,
    maxSize: MAX_SIZE_MB * 1024 * 1024,
  })

  const reset = () => {
    setStatus('idle')
    setProgress(0)
    setErrorMsg('')
    setSelectedFile(null)
    setResult(null)
  }

  const borderColor = isDragReject
    ? 'border-red-500'
    : isDragActive
    ? 'border-cyan-400 glow-border'
    : status === 'error'
    ? 'border-red-500/50'
    : status === 'success'
    ? 'border-emerald-500/50'
    : 'border-navy-600 hover:border-cyan-700'

  return (
    <section className="animate-fade-in mx-auto max-w-2xl px-4 py-12">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 ring-1 ring-cyan-500/30">
          <Table2 size={22} className="text-cyan-400" />
        </div>
        <h1 className="font-display text-2xl font-bold text-white">
          Upload Your Dataset
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Drop a CSV file and get instant KPIs, charts, and AI insights
        </p>
      </div>

      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed bg-navy-900 p-10 text-center
          transition-all duration-300 ${borderColor}`}
      >
        <input {...getInputProps()} />

        {/* Background grid pattern */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(rgba(0,180,216,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,180,216,0.06) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {status === 'idle' && (
          <div className="relative flex flex-col items-center gap-4">
            <div
              className={`rounded-2xl p-4 transition-all duration-300 ${
                isDragActive
                  ? 'bg-cyan-500/20 ring-2 ring-cyan-500/40'
                  : 'bg-navy-700/60'
              }`}
            >
              <CloudUpload
                size={36}
                className={`transition-colors ${isDragActive ? 'text-cyan-400' : 'text-slate-500'}`}
              />
            </div>
            {isDragActive ? (
              <p className="font-semibold text-cyan-300">Drop it here ✦</p>
            ) : (
              <>
                <div>
                  <p className="text-sm font-semibold text-slate-200">
                    Drag &amp; drop your CSV file
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    or{' '}
                    <span className="text-cyan-400 underline underline-offset-2">
                      browse files
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-600">
                  <span>CSV only</span>
                  <span className="h-1 w-1 rounded-full bg-slate-700" />
                  <span>Max {MAX_SIZE_MB} MB</span>
                  <span className="h-1 w-1 rounded-full bg-slate-700" />
                  <span>Any encoding</span>
                </div>
              </>
            )}
          </div>
        )}

        {status === 'uploading' && (
          <div className="relative flex flex-col items-center gap-5">
            <div className="relative">
              <div className="h-14 w-14 rounded-full border-2 border-navy-600">
                <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                  <circle
                    cx="28" cy="28" r="24"
                    fill="none" stroke="rgba(0,180,216,0.15)" strokeWidth="3"
                  />
                  <circle
                    cx="28" cy="28" r="24"
                    fill="none"
                    stroke="#00b4d8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 24}`}
                    strokeDashoffset={`${2 * Math.PI * 24 * (1 - progress / 100)}`}
                    style={{ transition: 'stroke-dashoffset 0.2s ease' }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-medium text-cyan-400">
                  {progress}%
                </span>
              </div>
            </div>
            <div>
              <p className="font-semibold text-slate-200">Uploading &amp; parsing…</p>
              <p className="mt-0.5 font-mono text-xs text-slate-500">{selectedFile?.name}</p>
            </div>
          </div>
        )}

        {status === 'success' && result && (
          <div className="relative flex flex-col items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 ring-2 ring-emerald-500/40">
              <CheckCircle2 size={28} className="text-emerald-400" />
            </div>
            <div>
              <p className="font-semibold text-emerald-300">Parsed successfully!</p>
              <p className="mt-0.5 font-mono text-xs text-slate-500">{result.filename}</p>
            </div>
            <div className="flex items-center gap-5 rounded-xl border border-navy-600 bg-navy-800 px-6 py-3">
              <Stat icon={<Table2 size={13} />} label="Rows" value={result.rows?.toLocaleString()} />
              <div className="h-6 w-px bg-navy-600" />
              <Stat icon={<Columns size={13} />} label="Columns" value={result.columns} />
              <div className="h-6 w-px bg-navy-600" />
              <Stat icon={<HardDrive size={13} />} label="Size" value={`${result.size_kb?.toFixed(1)} KB`} />
            </div>
          </div>
        )}
      </div>

      {/* Error state */}
      {status === 'error' && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-3">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-400" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-300">Upload Failed</p>
            <p className="mt-0.5 text-xs text-red-400/80">{errorMsg}</p>
          </div>
          <button onClick={reset} className="text-red-400 hover:text-red-300">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Sample datasets hint */}
      <div className="mt-6 text-center">
        <p className="text-xs text-slate-600">
          Try with any tabular CSV — sales data, financial records, survey results, sensor logs…
        </p>
      </div>
    </section>
  )
}

function Stat({ icon, label, value }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="flex items-center gap-1 text-slate-500">
        {icon}
        <span className="text-xs uppercase tracking-widest">{label}</span>
      </div>
      <span className="font-mono text-sm font-semibold text-slate-200">{value}</span>
    </div>
  )
}
