import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { UahPipe } from '../core/uah.pipe';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, UahPipe],
  template: `
    <h2>Кошик</h2>
    @if (cart.items().length === 0) {
      <p data-cy="cart-empty">Кошик порожній. <a routerLink="/">Перейти до каталогу</a></p>
    } @else {
      <table class="table" data-cy="cart-table">
        <tr><th>Товар</th><th>Ціна</th><th>Кількість</th><th>Сума</th><th></th></tr>
        @for (i of cart.items(); track i.product.id) {
          <tr data-cy="cart-row">
            <td>{{ i.product.name }}</td>
            <td>{{ i.product.price | uah }}</td>
            <td>
              <input type="number" min="1" [max]="i.product.stock" data-cy="qty" [value]="i.quantity"
                     (change)="cart.setQuantity(i.product.id, +$any($event.target).value)" />
            </td>
            <td>{{ +i.product.price * i.quantity | uah }}</td>
            <td><button class="btn btn-light" data-cy="remove" (click)="cart.remove(i.product.id)">✕</button></td>
          </tr>
        }
      </table>
      <p class="price" data-cy="cart-total">Разом: {{ cart.total() | uah }}</p>
      <a class="btn" routerLink="/checkout" data-cy="to-checkout">Оформити замовлення</a>
    }
  `,
})
export class CartPage {
  protected cart = inject(CartService);
}
