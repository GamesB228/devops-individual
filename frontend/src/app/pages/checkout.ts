import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiService } from '../core/api.service';
import { CartService } from '../core/cart.service';
import { Order } from '../core/models';
import { UahPipe } from '../core/uah.pipe';

@Component({
  selector: 'app-checkout',
  imports: [FormsModule, RouterLink, UahPipe],
  template: `
    <h2>Оформлення замовлення</h2>
    @if (paid(); as o) {
      <div class="success" data-cy="order-success">
        <h3>Дякуємо! Замовлення #{{ o.id }} оплачено.</h3>
        <p>Ідентифікатор платежу: <b data-cy="payment-ref">{{ o.payment_ref }}</b></p>
        <a routerLink="/account">Мої замовлення</a>
      </div>
    } @else if (cart.items().length === 0) {
      <p>Кошик порожній. <a routerLink="/">До каталогу</a></p>
    } @else {
      <form class="form" (ngSubmit)="submit()" #f="ngForm">
        <label>ПІБ <input data-cy="full-name" name="full_name" [(ngModel)]="fullName" required /></label>
        <label>Телефон <input data-cy="phone" name="phone" [(ngModel)]="phone" required /></label>
        <label>Адреса доставки <input data-cy="address" name="address" [(ngModel)]="address" required /></label>
        <fieldset>
          <legend>Оплата карткою (тестовий шлюз)</legend>
          <label>Номер картки
            <input data-cy="card" name="card" [(ngModel)]="card" required placeholder="4242 4242 4242 4242" />
          </label>
          <small class="muted">Тестова успішна картка: 4242 4242 4242 4242</small>
        </fieldset>
        <p class="price">До сплати: {{ cart.total() | uah }}</p>
        @if (error()) { <p class="error" data-cy="checkout-error">{{ error() }}</p> }
        <button class="btn" type="submit" data-cy="pay" [disabled]="f.invalid || busy()">
          {{ busy() ? 'Обробка…' : 'Оплатити' }}
        </button>
      </form>
    }
  `,
})
export class CheckoutPage {
  private api = inject(ApiService);
  protected cart = inject(CartService);
  protected fullName = '';
  protected phone = '';
  protected address = '';
  protected card = '';
  protected busy = signal(false);
  protected error = signal('');
  protected paid = signal<Order | null>(null);
  private pendingOrder: Order | null = null;

  submit(): void {
    this.busy.set(true);
    this.error.set('');
    if (this.pendingOrder) {
      this.pay(this.pendingOrder);
      return;
    }
    const items = this.cart.items().map((i) => ({ product: i.product.id, quantity: i.quantity }));
    this.api
      .createOrder({ full_name: this.fullName, phone: this.phone, address: this.address, items })
      .subscribe({
        next: (order) => {
          this.pendingOrder = order;
          this.pay(order);
        },
        error: (e: HttpErrorResponse) => this.fail(e),
      });
  }

  private pay(order: Order): void {
    this.api.pay(order.id, this.card).subscribe({
      next: (paidOrder) => {
        this.busy.set(false);
        this.cart.clear();
        this.pendingOrder = null;
        this.paid.set(paidOrder);
      },
      error: (e: HttpErrorResponse) => this.fail(e),
    });
  }

  private fail(e: HttpErrorResponse): void {
    this.busy.set(false);
    const detail = e.error?.detail ?? e.error?.items ?? 'Помилка оформлення замовлення';
    this.error.set(Array.isArray(detail) ? detail.join(' ') : String(detail));
  }
}
