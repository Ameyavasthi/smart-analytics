import { useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Area, AreaChart,
} from 'recharts'
import { BarChart3, TrendingUp, PieChart as PieIcon, Grid, ChevronLeft, ChevronRight } from 'lucide-react'

// ── Color palette ────────────────────────────────────────────────────────────
const COLORS = ['#00b4d8', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#3b82f6', '#14b8a6']

const TOOLTIP_STYLE = {
  contentStyle: {
    background: '#0f1f3d',
    border: '1px solid #1e3a6e',
    borderRadius: '10px',
    color: '#e2e8f0',
    fontSize: '12px',
    fontFamily: '"DM Mono", monospace',
  },
  labelStyle: { color: '#94a3b8' },
  itemStyle: { color: '#e2e8f0' },
}

const AXIS_STYLE = {
  tick: { fill: '#475569', fontSize: 11, fontFamily: '"DM Mono", monospace' },
  axisLine: { stroke: '#162952' },
  tickLine: false,
}

// ── Individual chart renderers ────────────────────────────────────────────────

function HistogramChart({ chart }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={chart.data} margin={{ top: 6, right: 8, left: -10, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#162952" />
        <XAxis dataKey={chart.x_key} {...AXIS_STYLE} angle={-35} textAnchor="end" interval="preserveStartEnd" />
        <YAxis {...AXIS_STYLE} />
        <Tooltip {...TOOLTIP_STYLE} />
        <Bar dataKey={chart.y_key} fill="#00b4d8" radius={[3, 3, 0, 0]} opacity={0.85} />
      </BarChart>
    </ResponsiveContainer>
  )
}

function LineChartComp({ chart }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={chart.data} margin={{ top: 6, right: 8, left: -10, bottom: 4 }}>
        <defs>
          <linearGradient id={`grad_${chart.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#00b4d8" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#00b4d8" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#162952" />
        <XAxis dataKey={chart.x_key} {...AXIS_STYLE} />
        <YAxis {...AXIS_STYLE} />
        <Tooltip {...TOOLTIP_STYLE} />
        <Area
          type="monotone"
          dataKey={chart.y_key}
          stroke="#00b4d8"
          strokeWidth={2}
          fill={`url(#grad_${chart.id})`}
          dot={false}
          activeDot={{ r: 4, fill: '#00b4d8', stroke: '#0f1f3d', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

function BarChartComp({ chart }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={chart.data} layout="vertical" margin={{ top: 4, right: 20, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#162952" />
        <XAxis type="number" {...AXIS_STYLE} />
        <YAxis
          type="category"
          dataKey={chart.x_key}
          width={100}
          tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: '"DM Mono", monospace' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip {...TOOLTIP_STYLE} />
        <Bar dataKey={chart.y_key} radius={[0, 4, 4, 0]}>
          {chart.data.map((_, idx) => (
            <Cell key={idx} fill={COLORS[idx % COLORS.length]} opacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

function PieChartComp({ chart }) {
  const RADIAN = Math.PI / 180
  const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.05) return null
    const r = innerRadius + (outerRadius - innerRadius) * 0.6
    const x = cx + r * Math.cos(-midAngle * RADIAN)
    const y = cy + r * Math.sin(-midAngle * RADIAN)
    return (
      <text x={x} y={y} fill="#e2e8f0" textAnchor="middle" dominantBaseline="central" fontSize={10} fontFamily='"DM Mono", monospace'>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={chart.data}
          cx="50%"
          cy="50%"
          outerRadius={90}
          innerRadius={40}
          dataKey="value"
          nameKey="name"
          labelLine={false}
          label={renderLabel}
        >
          {chart.data.map((_, idx) => (
            <Cell key={idx} fill={COLORS[idx % COLORS.length]} stroke="#050d1f" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip {...TOOLTIP_STYLE} />
        <Legend
          formatter={(v) => <span style={{ color: '#94a3b8', fontSize: '11px', fontFamily: '"DM Mono", monospace' }}>{v}</span>}
          iconType="circle"
          iconSize={8}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

function CorrelationMatrix({ chart }) {
  const cols = chart.columns || []
  const valueMap = {}
  chart.data.forEach((d) => { valueMap[`${d.x}_${d.y}`] = d.value })

  const getColor = (v) => {
    if (v === null || v === undefined) return '#0f1f3d'
    const abs = Math.abs(v)
    if (v > 0) return `rgba(0, 180, 216, ${0.1 + abs * 0.7})`
    return `rgba(239, 68, 68, ${0.1 + abs * 0.7})`
  }

  const textColor = (v) => {
    if (v === null) return '#475569'
    return Math.abs(v) > 0.4 ? '#e2e8f0' : '#94a3b8'
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-center">
        <thead>
          <tr>
            <th className="w-20" />
            {cols.map((c) => (
              <th key={c} className="p-1">
                <span className="block max-w-[60px] truncate font-mono text-[9px] text-slate-500" title={c}>
                  {c}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cols.map((row) => (
            <tr key={row}>
              <td className="pr-2 text-right font-mono text-[9px] text-slate-500">{row.slice(0, 8)}</td>
              {cols.map((col) => {
                const v = valueMap[`${row}_${col}`]
                return (
                  <td
                    key={col}
                    className="h-8 w-8 rounded text-center text-[9px] font-medium transition-all hover:scale-110"
                    style={{ backgroundColor: getColor(v), color: textColor(v) }}
                    title={`${row} × ${col}: ${v}`}
                  >
                    {v != null ? v.toFixed(2) : ''}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex items-center justify-center gap-8 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded" style={{ background: 'rgba(239,68,68,0.8)' }} />
          <span>Negative</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded bg-navy-700" />
          <span>No correlation</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded" style={{ background: 'rgba(0,180,216,0.8)' }} />
          <span>Positive</span>
        </div>
      </div>
    </div>
  )
}

// ── Chart card wrapper ────────────────────────────────────────────────────────

const CHART_ICONS = { histogram: BarChart3, line: TrendingUp, bar: BarChart3, pie: PieIcon, correlation: Grid }

function ChartCard({ chart, idx }) {
  const Icon = CHART_ICONS[chart.type] || BarChart3

  const renderChart = () => {
    switch (chart.type) {
      case 'histogram': return <HistogramChart chart={chart} />
      case 'line': return <LineChartComp chart={chart} />
      case 'bar': return <BarChartComp chart={chart} />
      case 'pie': return <PieChartComp chart={chart} />
      case 'correlation': return <CorrelationMatrix chart={chart} />
      default: return <p className="text-sm text-slate-500">Unknown chart type</p>
    }
  }

  return (
    <div
      className="animate-slide-up rounded-xl border border-navy-600 bg-navy-800 p-5 transition-all duration-300 hover:border-navy-500"
      style={{ animationDelay: `${idx * 0.06}s`, animationFillMode: 'both' }}
    >
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-700 ring-1 ring-navy-600">
          <Icon size={13} className="text-cyan-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-semibold text-slate-200">{chart.title}</p>
          <p className="font-mono text-xs text-slate-600 capitalize">{chart.type} chart</p>
        </div>
        <span className="badge badge-cyan">{chart.column || 'multi'}</span>
      </div>
      {renderChart()}
    </div>
  )
}

// ── Main Charts component ─────────────────────────────────────────────────────

const PAGE_SIZE = 6

export default function Charts({ charts, loading }) {
  const [page, setPage] = useState(0)

  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-72 animate-pulse rounded-xl bg-navy-800" />
        ))}
      </div>
    )
  }

  if (!charts || charts.length === 0) return null

  const totalPages = Math.ceil(charts.length / PAGE_SIZE)
  const visible = charts.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 size={16} className="text-cyan-400" />
          <h2 className="section-title">Visualizations</h2>
          <span className="badge badge-cyan">{charts.length}</span>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="rounded-lg p-1.5 hover:bg-navy-700 disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="font-mono text-xs">{page + 1} / {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              className="rounded-lg p-1.5 hover:bg-navy-700 disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((chart, idx) => (
          <ChartCard key={chart.id} chart={chart} idx={idx} />
        ))}
      </div>
    </div>
  )
}
