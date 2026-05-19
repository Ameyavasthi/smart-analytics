import { useEffect, useState, useCallback } from 'react'
import { getDatasetInfo, getKPIs, getCharts, getInsights, getReportUrl } from '../api/api'
import KPI from './KPI'
import Charts from './Charts'
import Insights from './Insights'
import DatasetOverview from './DatasetOverview'
import {
  Download,
  RefreshCw,
  AlertCircle,
  FileText,
  BarChart3,
  Sparkles,
  Database,
  Loader2,
  CheckCircle2,
} from 'lucide-react'

const TABS = [
  { id: 'overview', label: 'Overview', icon: Database },
  { id: 'kpis', label: 'KPIs', icon: BarChart3 },
  { id: 'charts', label: 'Charts', icon: BarChart3 },
  { id: 'insights', label: 'Insights', icon: Sparkles },
]

function LoadStep({ label, done, active }) {
  return (
    <div className={`flex items-center gap-2 text-xs transition-all ${done ? 'text-emerald-400' : active ? 'text-cyan-400' : 'text-slate-600'}`}>
      {done ? (
        <CheckCircle2 size={13} />
      ) : active ? (
        <Loader2 size={13} className="animate-spin" />
      ) : (
        <div className="h-3 w-3 rounded-full border border-current opacity-30" />
      )}
      {label}
    </div>
  )
}

export default function Dashboard({ uploadData }) {
  const { session_id: sessionId, filename, rows, columns, size_kb } = uploadData

  const [tab, setTab] = useState('overview')
  const [datasetInfo, setDatasetInfo] = useState(null)
  const [kpis, setKpis] = useState(null)
  const [charts, setCharts] = useState(null)
  const [insights, setInsights] = useState(null)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState({ info: true, kpis: true, charts: true, insights: true })
  const [downloading, setDownloading] = useState(false)

  const fetchAll = useCallback(async () => {
    setLoading({ info: true, kpis: true, charts: true, insights: true })
    setErrors({})

    const run = async (key, fn, setter) => {
      try {
        const res = await fn(sessionId)
        setter(res.data)
        setLoading((l) => ({ ...l, [key]: false }))
      } catch (err) {
        setErrors((e) => ({ ...e, [key]: err.message }))
        setLoading((l) => ({ ...l, [key]: false }))
      }
    }

    await Promise.all([
      run('info', getDatasetInfo, setDatasetInfo),
      run('kpis', getKPIs, setKpis),
      run('charts', (id) => getCharts(id), (d) => setCharts(d?.charts || [])),
      run('insights', (id) => getInsights(id), (d) => setInsights(d?.insights || [])),
    ])
  }, [sessionId])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const url = getReportUrl(sessionId)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics_report_${filename?.replace('.csv', '') || 'data'}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch {
      // silently fail
    } finally {
      setTimeout(() => setDownloading(false), 1500)
    }
  }

  const isLoading = Object.values(loading).some(Boolean)

  return (
    <div className="animate-fade-in min-h-screen">
      {/* Dashboard header bar */}
      <div className="border-b border-navy-700 bg-navy-900/60 backdrop-blur-sm">
        <div className="mx-auto max-w-screen-2xl px-4 py-4 md:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            {/* File info */}
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 ring-1 ring-cyan-500/30">
                <FileText size={18} className="text-cyan-400" />
              </div>
              <div>
                <h1 className="font-display text-base font-bold text-white">{filename}</h1>
                <div className="mt-0.5 flex items-center gap-3 text-xs text-slate-500">
                  <span>{rows?.toLocaleString()} rows</span>
                  <span className="text-slate-700">·</span>
                  <span>{columns} columns</span>
                  <span className="text-slate-700">·</span>
                  <span>{size_kb?.toFixed(1)} KB</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* Load progress */}
              {isLoading && (
                <div className="hidden items-center gap-3 rounded-lg border border-navy-600 bg-navy-800 px-4 py-2 sm:flex">
                  <LoadStep label="Info" done={!loading.info} active={loading.info} />
                  <LoadStep label="KPIs" done={!loading.kpis} active={loading.kpis} />
                  <LoadStep label="Charts" done={!loading.charts} active={loading.charts} />
                  <LoadStep label="Insights" done={!loading.insights} active={loading.insights} />
                </div>
              )}

              <button
                onClick={fetchAll}
                disabled={isLoading}
                className="btn-ghost"
                title="Refresh analysis"
              >
                <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                onClick={handleDownload}
                disabled={isLoading || downloading}
                className="btn-primary"
              >
                {downloading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Download size={14} />
                )}
                <span>Download PDF</span>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-4 flex gap-1 border-t border-navy-700/50 pt-3">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                  tab === id
                    ? 'bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-700/50'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="mx-auto max-w-screen-2xl px-4 py-6 md:px-6">
        {/* Error banner */}
        {Object.keys(errors).length > 0 && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-800/50 bg-red-950/30 px-4 py-3">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-400" />
            <div>
              <p className="text-sm font-medium text-red-300">Some data failed to load</p>
              <p className="mt-0.5 text-xs text-red-400/70">
                {Object.values(errors).join(' · ')}
              </p>
            </div>
          </div>
        )}

        {/* Tab panels */}
        <div className="space-y-8">
          {tab === 'overview' && (
            <DatasetOverview info={datasetInfo} loading={loading.info} />
          )}
          {tab === 'kpis' && (
            <KPI kpis={kpis} loading={loading.kpis} />
          )}
          {tab === 'charts' && (
            <Charts charts={charts} loading={loading.charts} />
          )}
          {tab === 'insights' && (
            <Insights insights={insights} loading={loading.insights} />
          )}

          {/* Show all sections on overview tab except dataset overview */}
          {tab === 'overview' && (
            <>
              <div className="divider" />
              <KPI kpis={kpis} loading={loading.kpis} />
              <div className="divider" />
              <Insights insights={insights} loading={loading.insights} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
