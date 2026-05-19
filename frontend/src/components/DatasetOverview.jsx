import { useState } from 'react'
import { Database, Eye, EyeOff, Hash, Tag, Calendar, ToggleLeft } from 'lucide-react'

const TYPE_ICON = {
  numeric: Hash,
  categorical: Tag,
  datetime: Calendar,
  boolean: ToggleLeft,
}

const TYPE_BADGE = {
  numeric: 'badge-cyan',
  categorical: 'badge-purple',
  datetime: 'badge-amber',
  boolean: 'badge-green',
}

export default function DatasetOverview({ info, loading }) {
  const [showSample, setShowSample] = useState(true)

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="h-6 w-40 animate-pulse rounded bg-navy-700" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-navy-800" />
          ))}
        </div>
      </div>
    )
  }

  if (!info) return null

  const missing = info.missing_values || {}
  const colTypes = info.column_types || {}
  const totalMissing = Object.values(missing).reduce((s, v) => s + v, 0)

  return (
    <div className="animate-fade-in space-y-5">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Database size={16} className="text-cyan-400" />
        <h2 className="section-title">Dataset Overview</h2>
      </div>

      {/* Summary badges */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: `${info.rows?.toLocaleString()} rows`, style: 'bg-navy-700 text-slate-300' },
          { label: `${info.columns} columns`, style: 'bg-navy-700 text-slate-300' },
          {
            label: totalMissing > 0 ? `${totalMissing} missing` : 'No missing values',
            style: totalMissing > 0 ? 'bg-amber-900/50 text-amber-300' : 'bg-emerald-900/50 text-emerald-300',
          },
          {
            label: `${info.duplicate_rows || 0} duplicates`,
            style: (info.duplicate_rows || 0) > 0 ? 'bg-red-900/50 text-red-300' : 'bg-navy-700 text-slate-300',
          },
          {
            label: `${info.memory_usage_kb?.toFixed(1)} KB in memory`,
            style: 'bg-navy-700 text-slate-400',
          },
        ].map((b, i) => (
          <span key={i} className={`inline-flex items-center rounded-lg px-3 py-1 text-xs font-medium ${b.style}`}>
            {b.label}
          </span>
        ))}
      </div>

      {/* Column types grid */}
      <div className="overflow-hidden rounded-xl border border-navy-600 bg-navy-800">
        <div className="border-b border-navy-600 px-4 py-3">
          <p className="label">Column Definitions</p>
        </div>
        <div className="grid divide-y divide-navy-700 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {Object.entries(colTypes).map(([col, type], i) => {
            const Icon = TYPE_ICON[type] || Tag
            const mv = missing[col] || 0
            return (
              <div
                key={col}
                className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-navy-700/30"
                style={{ gridColumn: i % 2 === 0 ? 1 : 2 }}
              >
                <Icon size={14} className="shrink-0 text-slate-500" />
                <span className="flex-1 truncate font-mono text-xs text-slate-300" title={col}>
                  {col}
                </span>
                <span className={`badge ${TYPE_BADGE[type] || 'badge-cyan'}`}>{type}</span>
                {mv > 0 && (
                  <span className="badge badge-amber ml-1">{mv} null</span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Sample data table */}
      {info.sample_data && info.sample_data.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-navy-600 bg-navy-800">
          <div className="flex items-center justify-between border-b border-navy-600 px-4 py-3">
            <p className="label">Sample Data (first 5 rows)</p>
            <button
              onClick={() => setShowSample((v) => !v)}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300"
            >
              {showSample ? <EyeOff size={13} /> : <Eye size={13} />}
              {showSample ? 'Hide' : 'Show'}
            </button>
          </div>

          {showSample && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-navy-900/60">
                    <th className="px-3 py-2 text-left font-mono text-xs text-slate-600">#</th>
                    {info.column_names?.map((col) => (
                      <th
                        key={col}
                        className="px-3 py-2 text-left font-mono text-xs font-medium uppercase tracking-wider text-slate-500"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {info.sample_data.map((row, i) => (
                    <tr key={i} className="border-t border-navy-700/50 hover:bg-navy-700/20">
                      <td className="px-3 py-2 font-mono text-xs text-slate-600">{i + 1}</td>
                      {info.column_names?.map((col) => (
                        <td key={col} className="max-w-[160px] truncate px-3 py-2 font-mono text-xs text-slate-300" title={String(row[col] ?? '')}>
                          {row[col] == null ? (
                            <span className="text-slate-600 italic">null</span>
                          ) : (
                            String(row[col])
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
