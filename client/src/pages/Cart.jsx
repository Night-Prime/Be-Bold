import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  PackageCheck,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { resolveProductImage } from '../api/images';
import { useCart } from '../context/CartContext';

function formatCurrency(value) {
  return `₦${Number(value || 0).toLocaleString('en-NG')}`;
}

export default function Cart() {
  const { items, remove, updateQty } = useCart();
  const itemCount = items.reduce((sum, item) => sum + Number(item.qty || item.quantity || 1), 0);
  const total = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || item.quantity || 1),
    0,
  );

  return (
    <main className="min-h-screen bg-purple50 px-4 pb-20 pt-24 sm:px-6 sm:pt-28">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple800/60">Almost yours</p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-purple900 sm:text-4xl">Your cart</h1>
              {items.length > 0 && (
                <span className="rounded-full bg-purple100 px-3 py-1 text-xs font-bold text-purple800">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-purple800/65">
              A few lovely things, picked just for you.
            </p>
          </div>
          <Link to="/shop" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-purple800 transition hover:text-purple500">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Continue shopping
          </Link>
        </div>

        {!items.length ? (
          <section className="rounded-3xl border border-purple100 bg-[#FFFFFF] px-6 py-14 text-center sm:py-20">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple50 text-purple800">
              <ShoppingBag className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-purple800/55">A fresh start</p>
            <h2 className="mt-2 text-2xl font-bold text-purple900 sm:text-3xl">Your cart is waiting for something bold.</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-purple800/65">
              Explore the collection and add something you love. Your picks will be saved here.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-purple800 px-6 py-3 text-sm font-bold text-purple100 transition hover:bg-purple500"
            >
              Browse the shop <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
            <section aria-label="Items in your cart" className="space-y-3">
              {items.map((item) => {
                const quantity = Math.max(1, Number(item.qty || item.quantity || 1));
                const price = Number(item.price || 0);
                return (
                  <article
                    key={item.id}
                    className="flex gap-4 rounded-2xl border border-purple100 bg-[#FFFFFF] p-3 shadow-sm sm:gap-5 sm:p-5"
                  >
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-purple50 sm:h-28 sm:w-28">
                      {item.image && (
                        <img
                          src={resolveProductImage(item.image)}
                          alt={item.name}
                          className="h-full w-full object-cover"
                          onError={(event) => { event.currentTarget.style.display = 'none'; }}
                        />
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <h2 className="line-clamp-2 text-sm font-bold leading-5 text-purple900 sm:text-base">
                          {item.name}
                        </h2>
                        <p className="mt-1 text-xs text-purple800/60 sm:text-sm">
                          {formatCurrency(price)} <span className="px-1 text-purple800/35">/</span> each
                        </p>
                        <div className="mt-3 inline-flex h-9 items-center rounded-full border border-purple100">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, quantity - 1)}
                            disabled={quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-full text-purple800 transition hover:bg-purple50 disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-semibold text-purple900" aria-live="polite">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, quantity + 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-full text-purple800 transition hover:bg-purple50"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center">
                        <span className="text-sm font-bold text-purple900 sm:text-base">
                          {formatCurrency(price * quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(item.id)}
                          aria-label={`Remove ${item.name} from cart`}
                          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold text-[#9F3A3A] transition hover:bg-[#FFF0F0]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="sm:hidden">Remove</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="lg:sticky lg:top-28">
              <div className="overflow-hidden rounded-2xl border border-purple100 bg-[#FFFFFF] shadow-sm">
                <div className="border-b border-purple100 px-5 py-5 sm:px-6">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-purple800/55">Your order</p>
                  <h2 className="mt-1 text-xl font-bold text-purple900">Order summary</h2>
                </div>
                <div className="space-y-3 px-5 py-5 sm:px-6">
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-purple800/65">Subtotal · {itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
                    <span className="font-semibold text-purple900">{formatCurrency(total)}</span>
                  </div>
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-purple800/65">Delivery</span>
                    <span className="text-right text-xs text-purple800/55">Shown at checkout</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-purple50 px-3 py-3 text-xs leading-5 text-purple800/75">
                    <PackageCheck className="h-4 w-4 shrink-0 text-purple800" aria-hidden="true" />
                    Payment and delivery options are available at the next step.
                  </div>
                  <div className="flex justify-between gap-4 border-t border-purple100 pt-4">
                    <span className="text-sm font-bold text-purple900">Total</span>
                    <span className="text-lg font-bold text-purple900">{formatCurrency(total)}</span>
                  </div>
                  <Link
                    to="/checkout"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-purple800 px-5 py-3.5 text-sm font-bold text-purple100 transition hover:bg-purple500"
                  >
                    Continue to checkout <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <p className="text-center text-[11px] leading-5 text-purple800/50">
                    You can review your details before placing your order.
                  </p>
                </div>
              </div>
              <Link to="/shop" className="mt-4 flex items-center justify-center gap-2 py-2 text-xs font-semibold text-purple800/70 transition hover:text-purple800">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Keep exploring the collection
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
