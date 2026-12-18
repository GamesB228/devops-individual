import { Injectable, computed, effect, signal } from '@angular/core';
import { CartItem, Product } from './models';

const CART_KEY = 'shop_cart';

function load(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) ?? '[]') as CartItem[];
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>(load());
  readonly count = computed(() => this.items().reduce((sum, i) => sum + i.quantity, 0));
  readonly total = computed(() =>
    this.items().reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0),
  );

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(this.items()));
      } catch {
        /* storage unavailable */
      }
    });
  }

  add(product: Product, quantity = 1): void {
    this.items.update((items) => {
      const existing = items.find((i) => i.product.id === product.id);
      if (existing) {
        const qty = Math.min(existing.quantity + quantity, product.stock);
        return items.map((i) => (i.product.id === product.id ? { ...i, quantity: qty } : i));
      }
      return [...items, { product, quantity: Math.min(quantity, product.stock) }];
    });
  }

  setQuantity(productId: number, quantity: number): void {
    this.items.update((items) =>
      items
        .map((i) =>
          i.product.id === productId
            ? { ...i, quantity: Math.max(0, Math.min(quantity, i.product.stock)) }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  }

  remove(productId: number): void {
    this.items.update((items) => items.filter((i) => i.product.id !== productId));
  }

  clear(): void {
    this.items.set([]);
  }
}
