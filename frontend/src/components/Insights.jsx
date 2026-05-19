import { Sparkles, TrendingUp, TrendingDown, AlertTriangle, Info, CheckCircle2, Zap } from 'lucide-react'

const TYPE_CONFIG = {
  success: {
    bg: 'bg-emerald-950/40',
    border: 'border-emerald-800/50',
    bar: 'bg-emerald-500',
    badge: 'badge-green',
    label: 'Good',
    titleColor: 'text-emerald-300',
  },
  positive: {
    bg: 'bg-emerald-950/40',
    border: 'border-emerald-800/50',
    bar: 'bg-emerald-500',
    badge: 'badge-green',
    label: 'Positive',
    titleColor: 'text-emerald-300',
  },
  warning: {
    bg: 'bg-amber-950/40',
    border: 'border-amber-800/50',
    bar: 'bg-amber-500',
    badge: 'badge-amber',
    label: 'Warning',
    titleColor: 'text-amber-300',
  },
  danger: {
    bg: 'bg-red-950/40',
    border: 'border-red-800/50',
    bar: 'bg-red-500',
    badge: 'badge-red',
    label: 'Alert',
    titleColor: 'text-red-300',
  },
  negative: {
    bg: 'bg-red-950/40',
    border: 'border-red-800/50',
    bar: 'bg-red-500',
    badge: 'badge-red',
    label: 'Negative',
    titleColor: 'text-red-300',
  },
  info: {
    bg: 'bg-blue-950/30',
    border: 'border-blue-800/50',
    bar: 'bg-blue-500',
    badge: 'badge-cyan',
    label: 'Info',
    titleColor: 'text-blue-300',
  },
}

function InsightCard({ insight, idx }) {
  const config = TYPE_CONFIG[insight.type] || TYPE_CONFIG.info

  return (
    <div
      className={`animate-slide-up relative flex gap-4 overflow-hidden rounded-xl border ${config.border} ${config.bg} p-4 transition-all duration-200 hover:brightness-110`}
      style={{ animationDelay: `${idx * 0.07}s`, animationFillMode: 'both' }}
    >
      {/* Left accent bar */}
      <div className={`absolute inset-y-0 left-0 w-1 rounded-l-xl ${config.bar}`} />

      {/* Icon */}
      <div className="ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-lg">
        {insight.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="mb-1 flex items-center gap-2">
          <p className={`text-sm font-semibold ${config.titleColor}`}>{insight.title}</p>
          <span className={`badge ${config.badge} text-[10px]`}>{config.label}</span>
        </div>
        <p className="text-sm leading-relaxed text-slate-400">{insight.text}</p>
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="flex gap-4 rounded-xl border border-navy-600 bg-navy-800 p-4">
      <div className="h-9 w-9 animate-pulse rounded-lg bg-navy-700" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-1/3 animate-pulse rounded bg-navy-700" />
        <div className="h-3 w-full animate-pulse rounded bg-navy-700" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-navy-700" />
      </div>
    </div>
  )
}

export default function Insights({ insights, loading }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  if (!insights || insights.length === 0) return null

  const counts = insights.reduce(
    (acc, ins) => {
      const t = ins.type
      if (t === 'success' || t === 'positive') acc.positive++
      else if (t === 'warning') acc.warnings++
      else if (t === 'danger' || t === 'negative') acc.alerts++
      else acc.info++
      return acc
    },
    { positive: 0, warnings: 0, alerts: 0, info: 0 }
  )

  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-cyan-400" />
          <h2 className="section-title">AI Insights</h2>
          <span className="badge badge-cyan">{insights.length}</span>
        </div>
        <div className="ml-auto flex items-center gap-2 text-xs">
          {counts.positive > 0 && (
            <div className="flex items-center gap-1 text-emerald-400">
              <TrendingUp size={12} />
              <span>{counts.positive} positive</span>
            </div>
          )}
          {counts.warnings > 0 && (
            <div className="flex items-center gap-1 text-amber-400">
              <AlertTriangle size={12} />
              <span>{counts.warnings} warnings</span>
            </div>
          )}
          {counts.alerts > 0 && (
            <div className="flex items-center gap-1 text-red-400">
              <TrendingDown size={12} />
              <span>{counts.alerts} alerts</span>
            </div>
          )}
          {counts.info > 0 && (
            <div className="flex items-center gap-1 text-blue-400">
              <Info size={12} />
              <span>{counts.info} info</span>
            </div>
          )}
        </div>
      </div>

      {/* Insight cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        {insights.map((ins, idx) => (
          <InsightCard key={idx} insight={ins} idx={idx} />
        ))}
      </div>

      {/* Footer note */}
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-navy-700 bg-navy-900/40 px-4 py-2.5">
        <Zap size={12} className="shrink-0 text-cyan-500" />
        <p className="text-xs text-slate-500">
          Insights are generated using statistical rule-based analysis on the uploaded dataset.
        </p>
      </div>
    </div>
  )
}
