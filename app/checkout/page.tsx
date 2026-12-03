'use client';

import { useEffect, useState } from 'react';
import { formatPrice, readCart } from '../storefront';

export default function CheckoutPage() {
  const [lines, setLines] = useState<ReturnType<typeof readCart> | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('cart');
    setLines(id ? readCart(id) : []);
  }, []);

  const currency = lines?.[0]?.merchandise.price.currencyCode ?? 'INR';
  const total = lines?.reduce((sum, line) => sum + Number(line.merchandise.price.amount) * line.quantity, 0) ?? 0;

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 font-sans">
      <a href="/">ClothingBrand XR</a>
      <h1 className="mt-8 text-3xl font-semibold">Checkout</h1>
      {lines === null && <p>Loading your bag...</p>}
      {lines?.length === 0 && <p>Your bag is empty.</p>}
      {Boolean(lines?.length) && (
        <>
          <ul className="list-none space-y-4 p-0">
            {lines?.map(line => (
              <li key={line.id} className="flex justify-between gap-4 border-b border-neutral-200 pb-4">
                <div>
                  <strong>{line.merchandise.product.title}</strong>
                  <div>{line.merchandise.title} &middot; Qty {line.quantity}</div>
                </div>
                <span>{formatPrice(line.quantity * Number(line.merchandise.price.amount), currency)}</span>
              </li>
            ))}
          </ul>
          <p className="font-semibold">Subtotal {formatPrice(total, currency)}</p>
          <p>Online payment is currently unavailable.</p>
        </>
      )}
      <a href="/" className="mt-4 inline-block rounded bg-neutral-900 px-4 py-3 text-white">Return to showroom</a>
    </main>
  );
}
