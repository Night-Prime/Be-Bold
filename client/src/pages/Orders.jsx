import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  Package,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import { ordersApi } from '../api/client';
import { Spinner } from '../components/shared/Loader';
import { useAuth } from '../context/AuthContext';

const statusStyles = {
  pending: { label: 'Pending', color: '#9A6700', background: '#FFF8E6' },
  paid: { label: 'Paid', color: '#287A50', background: '#EAF7EF' },
  shipped: { label: 'Shipped', color: '#416A9C', background: '#EDF4FC' },
  delivered: { label: 'Delivered', color: '#5D3C64', background: '#F3E8FF' },
  cancelled: { label: 'Cancelled', color: '#B54747', background: '#FFF0F0' },
};

const deliverySteps = [
  { label: 'Placed', icon: ShoppingBag },
  { label: 'Confirmed', icon: CheckCircle2 },
  { label: 'Shipped', icon: Truck },
  { label: 'Delivered', icon: Package },
];

const filters = [
  { id: 'all', label: 'All orders' },
  { id: 'in-progress', label: 'In progress' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

function getOrderStep(status) {
  return ({ pending: 0, paid: 1, shipped: 2, delivered: 3 })[status] ?? -1;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatCurrency(value) {
  const amount = Number(value);
  return `₦${(Number.isFinite(amount) ? amount : 0).toLocaleString('en-NG')}`;
}

function OrderCard({ order }) {
  const status = statusStyles[order.status] || {
    label: order.status || 'Processing',
    color: '#5D3C64',
    background: '#F3E8FF',
  };
  const currentStep = getOrderStep(order.status);
  const isCancelled = order.status === 'cancelled';
  const paymentStatus = order.payment_status
    || (['paid', 'shipped', 'delivered'].includes(order.status) ? 'paid' : 'pending');

  return (
    <article className="overflow-hidden rounded-2xl border border-purple100 bg-[#FFFFFF] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex flex-col gap-4 border-b border-purple100/80 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple50 text-purple800">
            <Package className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple800/60">Order reference</p>
            <h2 className="mt-1 font-mono text-sm font-bold text-purple900 sm:text-base">
              #{String(order.id || '').slice(0, 8).toUpperCase()}
            </h2>
            <p className="mt-1 text-xs text-purple800/60">Placed {formatDate(order.created_at)}</p>
          </div>
        </div>
        <span
          className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold capitalize"
          style={{ color: status.color, backgroundColor: status.background }}
        >
          {isCancelled ? <XCircle className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
          {status.label}
        </span>
      </div>

      <div className="px-5 py-5 sm:px-7">
        {isCancelled ? (
          <div className="flex items-center gap-3 rounded-xl bg-[#FFF0F0] px-4 py-3 text-sm text-[#9F3A3A]">
            <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <p>This order was cancelled. Get in touch if you need help.</p>
          </div>
        ) : (
          <div className="relative grid grid-cols-4">
            <div className="absolute left-[12.5%] right-[12.5%] top-4 h-px bg-purple100" aria-hidden="true" />
            <div
              className="absolute left-[12.5%] top-4 h-px bg-purple400 transition-all"
              style={{ width: `${Math.max(0, currentStep) * 25}%` }}
              aria-hidden="true"
            />
            {deliverySteps.map(({ label, icon: Icon }, index) => {
              const isComplete = index <= currentStep;
              return (
                <div key={label} className="relative flex flex-col items-center gap-2 text-center">
                  <span
                    className={`z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                      isComplete
                        ? 'border-purple800 bg-purple800 text-purple100'
                        : 'border-purple100 bg-[#FFFFFF] text-purple800/40'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className={`text-[10px] font-semibold sm:text-xs ${isComplete ? 'text-purple900' : 'text-purple800/40'}`}>
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 border-t border-purple100/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-purple800/65">
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            <span className="capitalize">{String(paymentStatus).replaceAll('_', ' ')}</span>
            {order.payment_method && <span className="text-purple800/35">· {order.payment_method}</span>}
          </div>
          <div className="flex items-center justify-between gap-6 sm:justify-end">
            <span className="text-xs font-medium uppercase tracking-wide text-purple800/55">Order total</span>
            <span className="text-lg font-bold text-purple900">{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Orders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (!token) {
      setLoading(false);
      setOrders([]);
      return () => { cancelled = true; };
    }

    setLoading(true);
    setError('');
    ordersApi.my()
      .then((data) => {
        if (!cancelled) setOrders(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setError('We couldn’t load your orders. Please try again.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [token, refreshKey]);

  const filteredOrders = useMemo(() => {
    if (activeFilter === 'in-progress') {
      return orders.filter((order) => ['pending', 'paid', 'shipped'].includes(order.status));
    }
    if (activeFilter === 'delivered' || activeFilter === 'cancelled') {
      return orders.filter((order) => order.status === activeFilter);
    }
    return orders;
  }, [activeFilter, orders]);

  const inProgressCount = orders.filter((order) => ['pending', 'paid', 'shipped'].includes(order.status)).length;
  const deliveredCount = orders.filter((order) => order.status === 'delivered').length;
  const totalSpent = orders
    .filter((order) => ['paid', 'shipped', 'delivered'].includes(order.status))
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  return (
    <main className="min-h-screen bg-purple50 px-4 pb-20 pt-24 sm:px-6 sm:pt-28">
      <div className="mx-auto max-w-7xl">
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-purple900 via-purple800 to-purple500 px-6 py-8 text-purple100 sm:px-10 sm:py-11 lg:px-14">
          <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border border-purple100/10" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-2 -top-14 h-52 w-52 rounded-full border border-purple100/10" aria-hidden="true" />
          <div className="relative z-10 max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-purple100/75">Your Be Bold account</p>
            <h1 className="text-3xl font-bold tracking-tight text-purple100 sm:text-4xl lg:text-5xl">Orders, at a glance.</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-purple100/80 sm:text-base">
              Keep up with every purchase, from the moment it’s confirmed to the day it arrives.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-purple100 px-5 py-3 text-sm font-bold text-purple900 transition hover:bg-purple100"
            >
              Explore the shop <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <Package className="absolute bottom-8 right-14 hidden h-28 w-28 text-purple100/10 sm:block lg:right-24 lg:h-36 lg:w-36" aria-hidden="true" />
        </section>

        {token && (
          <section className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4" aria-label="Order summary">
            {[
              { label: 'Total orders', value: orders.length, icon: ShoppingBag },
              { label: 'In progress', value: inProgressCount, icon: Clock3 },
              { label: 'Total spent', value: formatCurrency(totalSpent), icon: CreditCard },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-4 rounded-2xl border border-purple100 bg-[#FFFFFF] p-4 shadow-sm sm:p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple50 text-purple800">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-medium text-purple800/60">{label}</p>
                  <p className="mt-0.5 text-xl font-bold text-purple900">{value}</p>
                </div>
              </div>
            ))}
          </section>
        )}

        <section className="mt-8 sm:mt-10">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple800/60">The details</p>
              <h2 className="mt-1 text-2xl font-bold text-purple900 sm:text-3xl">Your order history</h2>
            </div>
            {token && orders.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Filter orders">
                {filters.map((filter) => {
                  const selected = activeFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setActiveFilter(filter.id)}
                      aria-pressed={selected}
                      className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                        selected
                          ? 'border-purple800 bg-purple800 text-purple100'
                          : 'border-purple100 bg-[#FFFFFF] text-purple800 hover:border-purple400'
                      }`}
                    >
                      {filter.label}
                      {filter.id === 'in-progress' && <span className="ml-1.5 opacity-70">{inProgressCount}</span>}
                      {filter.id === 'delivered' && <span className="ml-1.5 opacity-70">{deliveredCount}</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {loading ? (
            <div className="rounded-2xl border border-purple100 bg-[#FFFFFF]">
              <Spinner label="Loading your orders…" />
            </div>
          ) : !token ? (
            <div className="rounded-2xl border border-purple100 bg-[#FFFFFF] px-6 py-12 text-center sm:py-16">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple50 text-purple800">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-purple900">Sign in to see your orders</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-purple800/65">
                Your order history and delivery updates will be waiting for you when you sign in.
              </p>
              <Link to="/login" className="mt-5 inline-flex rounded-full bg-purple800 px-6 py-3 text-sm font-bold text-purple100 transition hover:bg-purple500">
                Sign in
              </Link>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-purple100 bg-[#FFFFFF] px-6 py-12 text-center">
              <p className="text-sm text-purple800">{error}</p>
              <button
                type="button"
                onClick={() => setRefreshKey((value) => value + 1)}
                className="mt-4 rounded-full border border-purple800 px-5 py-2.5 text-sm font-bold text-purple800 transition hover:bg-purple50"
              >
                Try again
              </button>
            </div>
          ) : filteredOrders.length > 0 ? (
            <div className="space-y-4">
              {filteredOrders.map((order) => <OrderCard key={order.id} order={order} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-purple100 bg-[#FFFFFF] px-6 py-12 text-center sm:py-16">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple50 text-purple800">
                <Package className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-purple900">
                {orders.length ? 'No orders in this view' : 'Your next favorite is out there'}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-purple800/65">
                {orders.length
                  ? 'Try another filter to see more of your order history.'
                  : 'When you place an order, you’ll find its progress and details right here.'}
              </p>
              {!orders.length && (
                <Link to="/shop" className="mt-5 inline-flex items-center gap-2 rounded-full bg-purple800 px-6 py-3 text-sm font-bold text-purple100 transition hover:bg-purple500">
                  Start exploring <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
