import {
  Rows,
  Columns,
  Hash,
  Tag,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  BarChart3,
} from 'lucide-react'

const CARD_CONFIGS = [
  {
    key: 'total_rows',
    label: 'Total Rows',
    icon: Rows,
    accent: 'cyan',
    format: (v) => v?.toLocaleString() ?? '—',
  },
  {
    key: 'total_columns',
    label: 'Total Columns',
    icon: Columns,
    accent: 'blue',
    format: (v) => v ?? '—',
  },
  {
    key: 'numeric_columns',
    label: 'Numeric Cols',
    icon: Hash,
    accent: 'purple',
    format: (v) => v ?? '—',
  },
  {
    key: 'categorical_columns',
    label: 'Categorical Cols',
    icon: Tag,
    accent: 'amber',
    format: (v) => v ?? '—',
  },
  {
    key: 'missing_values_total',
    label: 'Missing Values',
    icon: AlertTriangle,
    accent: (v) => (v > 0 ? 'red' : 'green'),
    format: (v) => v?.toLocaleString() ?? '—',
  },
  {
    key: 'completeness_pct',
    label: 'Completeness',
    icon: CheckCircle2,
    accent: (v) => (v >= 95 ? 'green' : v >= 80 ? 'amber' : 'red'),
    format: (v) => (v != null ? `${v}%` : '—'),
  },
  {
    key: 'duplicate_rows',
    label: 'Duplicates',
    icon: BarChart3,
    accent: (v) => (v > 0 ? 'amber' : 'green'),
    format: (v) => v?.toLocaleString() ?? '—',
  },
]

const ACCENT_STYLES = {
  cyan: {
    icon: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    ring: 'ring-cyan-500/20',
    glow: 'shadow-[0_0_20px_rgba(0,180,216,0.15)]',
    bar: 'bg-cyan-500',
  },
  blue: {
    icon: 'text-blue-400',
    bg: 'bg-blue-500/10',
    ring: 'ring-blue-500/20',
    glow: 'shadow-[0_0_20px_rgba(59,130,246,0.12)]',
    bar: 'bg-blue-500',
  },
  purple: {
    icon: 'text-purple-400',
    bg: 'bg-purple-500/10',
    ring: 'ring-purple-500/20',
    glow: 'shadow-[0_0_20px_rgba(139,92,246,0.12)]',
    bar: 'bg-purple-500',
  },
  amber: {
    icon: 'text-amber-400',
    bg: 'bg-amber-500/10',
    ring: 'ring-amber-500/20',
    glow: 'shadow-[0_0_20px_rgba(245,158,11,0.12)]',
    bar: 'bg-amber-500',
  },
  green: {
    icon: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    ring: 'ring-emerald-500/20',
    glow: 'shadow-[0_0_20px_rgba(16,185,129,0.12)]',
    bar: 'bg-emerald-500',
  },
  red: {
    icon: 'text-red-400',
    bg: 'bg-red-500/10',
    ring: 'ring-red-500/20',
    glow: 'shadow-[0_0_20px_rgba(239,68,68,0.12)]',
    bar: 'bg-red-500',
  },
}

function KPICard({ config, value, idx }) {
  const Icon = config.icon
  const accentKey = typeof config.accent === 'function' ? config.accent(value) : config.accent
  const styles = ACCENT_STYLES[accentKey] || ACCENT_STYLES.cyan
  const displayValue = config.format(value)

  return (
    <div
      className={`animate-slide-up relative overflow-hidden rounded-xl border border-navy-600 bg-navy-800
        p-5 transition-all duration-300 hover:-translate-y-0.5 ${styles.glow}`}
      style={{ animationDelay: `${idx * 0.05}s`, animationFillMode: 'both' }}
    >
      {/* Accent bar top */}
      <div className={`absolute inset-x-0 top-0 h-0.5 ${styles.bar} opacity-60`} />

      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="label mb-2">{config.label}</p>
          <p className="stat-value">{displayValue}</p>
        </div>
        <div className={`rounded-lg ${styles.bg} ring-1 ${styles.ring} p-2.5`}>
          <Icon size={18} className={styles.icon} />
        </div>
      </div>
    </div>
  )
}

export default function KPI({ kpis, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {CARD_CONFIGS.map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-navy-800" />
        ))}
      </div>
    )
  }

  if (!kpis) return null

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <TrendingUp size={16} className="text-cyan-400" />
        <h2 className="section-title">Key Metrics</h2>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {CARD_CONFIGS.map((config, idx) => (
          <KPICard key={config.key} config={config} value={kpis[config.key]} idx={idx} />
        ))}
      </div>

      {/* Column stats table */}
      {kpis.column_stats && Object.keys(kpis.column_stats).length > 0 && (
        <div className="mt-6 overflow-hidden rounded-xl border border-navy-600 bg-navy-800">
          <div className="border-b border-navy-600 px-4 py-3">
            <p className="label">Numeric Column Statistics</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-700 bg-navy-900/60">
                  {['Column', 'Mean', 'Median', 'Std Dev', 'Min', 'Max', 'Skewness'].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-2.5 text-left font-mono text-xs font-medium uppercase tracking-wider text-slate-500"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(kpis.column_stats).map(([col, stats], i) => (
                  <tr
                    key={col}
                    className="border-b border-navy-700/50 transition-colors hover:bg-navy-700/30"
                  >
                    <td className="px-4 py-2.5 font-mono text-xs font-medium text-cyan-300">
                      {col}
                    </td>
                    {['mean', 'median', 'std', 'min', 'max', 'skewness'].map((s) => (
                      <td key={s} className="px-4 py-2.5 font-mono text-xs text-slate-300">
                        {stats[s] != null ? Number(stats[s]).toLocaleString() : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
