import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../../../components/Card'
import { EmptyState } from '../../../components/EmptyState'
import { ErrorMessage } from '../../../components/ErrorMessage'
import { LoadingState } from '../../../components/LoadingState'
import { formatPrice } from '../../catalog/components/formatPrice'
import { useAdminOrders } from '../../orders/hooks/useAdminOrders'
import { summarizeSales, type DayMetric, type ProductMetric, type StatusMetric } from '../salesMetrics'

const chartHeight = 280

function moneyTick(value: number): string {
  return formatPrice(value)
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="flex flex-col gap-1 px-4 py-4">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="text-2xl font-semibold tracking-tight text-ink">{value}</p>
    </Card>
  )
}

function RevenueChart({ days }: { days: DayMetric[] }) {
  if (days.length === 0) {
    return <EmptyState>Las órdenes canceladas no suman ingresos.</EmptyState>
  }

  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer height={chartHeight} width="100%">
        <BarChart data={days}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: 'var(--muted)', fontSize: 12 }} />
          <YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} tickFormatter={moneyTick} width={96} />
          <Tooltip formatter={(value) => formatPrice(Number(value))} />
          <Bar dataKey="total" fill="var(--accent)" name="Ingresos" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function ProductChart({ products }: { products: ProductMetric[] }) {
  if (products.length === 0) {
    return <EmptyState>Todavía no hay productos vendidos.</EmptyState>
  }

  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer height={chartHeight} width="100%">
        <BarChart data={products} layout="vertical" margin={{ left: 8 }}>
          <CartesianGrid stroke="var(--line)" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
          <YAxis
            type="category"
            dataKey="name"
            width={120}
            tick={{ fill: 'var(--muted)', fontSize: 12 }}
          />
          <Tooltip />
          <Bar dataKey="quantity" fill="var(--accent)" name="Unidades" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function StatusChart({ rows }: { rows: StatusMetric[] }) {
  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer height={chartHeight} width="100%">
        <BarChart data={rows}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: 'var(--muted)', fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} width={40} />
          <Tooltip />
          <Bar dataKey="count" fill="var(--muted)" name="Pedidos" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function AdminDashboardPage() {
  const { orders, loading, error } = useAdminOrders('todas')
  const summary = summarizeSales(orders)

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Métricas</h1>
        <p className="mt-2 text-base text-muted">
          Los ingresos suman pedidos pendientes, en preparación y completados. Una orden cancelada no entra.
        </p>
      </div>
      {loading ? <LoadingState>Cargando métricas…</LoadingState> : null}
      {error ? <ErrorMessage>{error}</ErrorMessage> : null}
      {!loading && !error && orders.length === 0 ? (
        <EmptyState>Todavía no hay ventas para mostrar.</EmptyState>
      ) : null}
      {!loading && !error && orders.length > 0 ? (
        <>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="Resumen de ventas">
            <MetricCard label="Ingresos" value={formatPrice(summary.revenue)} />
            <MetricCard label="Pedidos" value={String(summary.orderCount)} />
            <MetricCard label="Ticket promedio" value={formatPrice(summary.averageTicket)} />
            <MetricCard label="Canceladas" value={String(summary.cancelledCount)} />
          </section>
          <Card className="flex flex-col gap-3 px-4 py-4">
            <h2 className="text-lg font-semibold">Ingresos por día</h2>
            <RevenueChart days={summary.byDay} />
          </Card>
          <Card className="flex flex-col gap-3 px-4 py-4">
            <h2 className="text-lg font-semibold">Productos más vendidos</h2>
            <ProductChart products={summary.topProducts} />
            {summary.topProducts.length > 0 ? (
              <ul className="flex flex-col gap-1 text-sm text-muted">
                {summary.topProducts.map((product) => (
                  <li key={product.productId}>
                    {product.name}: {product.quantity} u. · {formatPrice(product.revenue)}
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>
          <Card className="flex flex-col gap-3 px-4 py-4">
            <h2 className="text-lg font-semibold">Pedidos por estado</h2>
            <StatusChart rows={summary.byStatus} />
          </Card>
        </>
      ) : null}
    </main>
  )
}
