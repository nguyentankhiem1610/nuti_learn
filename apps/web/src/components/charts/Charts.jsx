import { formatNumber } from '@nuti/shared'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const axis = { stroke: 'var(--nuti-line)', tick: { fill: 'var(--nuti-muted)', fontSize: 13 }, tickLine: false }

function ChartTooltip({ active, payload, unit }) {
  if (!active || !payload?.length) return null
  const { label, date, value, minutes } = payload[0].payload
  return (
    <div className="rounded-control border border-line bg-surface px-3 py-2 text-sm shadow-raised">
      <div className="text-muted">{date ?? label}</div>
      <div className="font-semibold text-ink">{formatNumber(value ?? minutes)} {unit}</div>
    </div>
  )
}

/** Bảng dữ liệu tương đương biểu đồ, dành cho trình đọc màn hình. */
const DataTable = ({ data, dataKey, unit, title }) => (
  <div className="sr-only"><table>
    <caption>{title}</caption>
    <tbody>{data.map((item) => <tr key={item.date ?? item.label}><th scope="row">{item.date ?? item.label}</th><td>{item[dataKey]} {unit}</td></tr>)}</tbody>
  </table></div>
)

export function ColumnChart({ data, dataKey = 'value', unit, title, goal, goalLabel, height = 240, interval = 0 }) {
  return (
    <>
      <div style={{ height }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 4, left: -18, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--nuti-line)" />
            <XAxis dataKey="label" interval={interval} {...axis} />
            <YAxis allowDecimals={false} {...axis} axisLine={false} domain={[0, (max) => Math.max(max, goal ?? 0)]} />
            <Tooltip cursor={{ fill: 'var(--nuti-sunken)' }} content={<ChartTooltip unit={unit} />} />
            <Bar dataKey={dataKey} fill="var(--nuti-primary)" radius={[4, 4, 0, 0]} maxBarSize={24} animationDuration={300} />
            {goal && (
              <ReferenceLine y={goal} stroke="var(--nuti-muted)" strokeWidth={1.5} strokeDasharray="6 4"
                label={{ value: goalLabel, position: 'insideTopRight', dy: -20, fill: 'var(--nuti-muted)', fontSize: 13 }} />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable {...{ data, dataKey, unit, title }} />
    </>
  )
}

export function TrendChart({ data, unit, title, height = 260 }) {
  return (
    <>
      <div style={{ height }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 12, left: -8, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--nuti-line)" />
            <XAxis dataKey="label" minTickGap={24} {...axis} />
            <YAxis {...axis} axisLine={false} tickFormatter={formatNumber} width={64} />
            <Tooltip cursor={{ stroke: 'var(--nuti-line-strong)' }} content={<ChartTooltip unit={unit} />} />
            <Area dataKey="value" stroke="var(--nuti-primary)" strokeWidth={2} fill="var(--nuti-primary)" fillOpacity={0.1} activeDot={{ r: 5, stroke: 'var(--nuti-surface)', strokeWidth: 2 }} animationDuration={300} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <DataTable data={data} dataKey="value" unit={unit} title={title} />
    </>
  )
}

export function BarList({ data, unit = '', max }) {
  const top = max ?? Math.max(...data.map((item) => item.value), 1)
  return (
    <dl className="space-y-4">
      {data.map((item) => (
        <div key={item.label} title={`${item.label}: ${formatNumber(item.value)}${unit}`}>
          <div className="mb-1.5 flex justify-between text-sm"><dt className="text-body">{item.label}</dt><dd className="tabular font-semibold text-ink">{formatNumber(item.value)}{unit}</dd></div>
          <div className="h-2.5 rounded-r bg-sunken"><div className="h-full rounded-r bg-primary" style={{ width: `${(item.value / top) * 100}%` }} /></div>
        </div>
      ))}
    </dl>
  )
}
